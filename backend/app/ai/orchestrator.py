import time
import uuid
from datetime import datetime, timezone
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.ai.decider_adapter import DeciderProviderError, PPLXDeciderAdapter
from app.ai.prompts import COMPANY_RESEARCH_SYSTEM_PROMPT, OUTREACH_DRAFT_SYSTEM_PROMPT
from app.ai.research_adapter import ResearchLLMAdapter
from app.models import (
    CompanyResearch,
    DecisionChallenge,
    EvidenceRecord,
    ICPProfile,
    Lead,
    OutreachDraft,
    QualificationCriterionScore,
    QualificationResult,
    User,
    WorkflowRun,
)
from app.schemas import AICompanyResearchOutput, AIOutreachOutput
from app.services.audit import record_audit_log
from app.services.evidence_verifier import verify_claims_against_sources
from app.services.scoring_engine import calculate_deterministic_lead_score


def _serialize_icp(icp: ICPProfile) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    icp_dict = {
        "name": icp.name,
        "product_name": icp.product_name,
        "product_description": icp.product_description,
        "target_industry": icp.target_industry,
        "geography": icp.geography,
        "min_company_size": icp.min_company_size,
        "max_company_size": icp.max_company_size,
        "target_customer_type": icp.target_customer_type,
        "relevant_business_problem": icp.relevant_business_problem,
        "preferred_characteristics": icp.preferred_characteristics or [],
        "exclusion_criteria": icp.exclusion_criteria or [],
        "target_decision_maker_roles": icp.target_decision_maker_roles or [],
        "target_buying_signals": icp.target_buying_signals or [],
        "qualification_requirements": icp.qualification_requirements or [],
    }
    criteria_list = [
        {
            "criterion_key": c.criterion_key,
            "label": c.label,
            "description": c.description,
            "weight": c.weight,
        }
        for c in icp.criteria
    ]
    return icp_dict, criteria_list


def _serialize_research(research: CompanyResearch) -> dict[str, Any]:
    return {
        "company_name": research.company_name,
        "official_website": research.official_website,
        "industry": research.industry,
        "location": research.location,
        "company_size": research.company_size,
        "products_services": research.products_services or [],
        "target_customers": research.target_customers,
        "business_model": research.business_model,
        "relevant_business_problems": research.relevant_business_problems or [],
        "potential_use_case": research.potential_use_case,
        "buying_signals": research.buying_signals or [],
        "decision_maker_roles": research.decision_maker_roles or [],
        "source_urls": research.source_urls or [],
        "research_summary": research.research_summary,
        "missing_fields": research.missing_fields or [],
    }


class LeadOrchestrator:
    """
    Modular Multi-Agent Lead Intelligence Orchestrator with stage checkpoints & resumable retry:
      Stage 1: Company Research & Extraction (Local Research LLM)
      Stage 2: Deterministic Evidence Verification (Verbatim source text matcher)
      Stage 3: Qualification Evaluation (OpenRouter PPLX-Decider Flash v1.3 or explicit local fallback)
      Stage 4: Deterministic Python Lead Scoring Engine
      Stage 5: Outreach Drafting (Gated behind Founder Approval; auto-send permanently disabled)
    """

    def __init__(self, db: Session):
        self.db = db
        self.research_adapter = ResearchLLMAdapter()
        self.decider_adapter = PPLXDeciderAdapter()

    def _get_or_create_workflow(
        self,
        user_id: int,
        lead: Lead,
        icp_id: Optional[int],
        resume_workflow_uid: Optional[str] = None,
    ) -> WorkflowRun:
        if resume_workflow_uid:
            existing = (
                self.db.query(WorkflowRun)
                .filter(
                    WorkflowRun.workflow_uid == resume_workflow_uid,
                    WorkflowRun.user_id == user_id,
                    WorkflowRun.lead_id == lead.id,
                )
                .first()
            )
            if existing:
                existing.status = "Running"
                existing.retry_count = (existing.retry_count or 0) + 1
                existing.error_message = None
                self.db.commit()
                self.db.refresh(existing)
                return existing

        wf = WorkflowRun(
            workflow_uid=f"wf-{uuid.uuid4().hex[:10]}",
            user_id=user_id,
            lead_id=lead.id,
            icp_profile_id=icp_id,
            current_stage="Initialized",
            stages_completed=[],
            stage_checkpoints={},
            status="Running",
        )
        self.db.add(wf)
        self.db.commit()
        self.db.refresh(wf)
        return wf

    def _checkpoint_stage(
        self,
        wf: WorkflowRun,
        stage_name: str,
        checkpoint_data: dict[str, Any],
    ) -> None:
        completed = list(wf.stages_completed or [])
        if stage_name not in completed:
            completed.append(stage_name)
        checkpoints = dict(wf.stage_checkpoints or {})
        checkpoints[stage_name] = checkpoint_data
        wf.stages_completed = completed
        wf.stage_checkpoints = checkpoints
        wf.current_stage = stage_name
        self.db.commit()

    def run_company_research_stage(
        self,
        lead: Lead,
        icp: ICPProfile,
        user: User,
    ) -> tuple[CompanyResearch, list[EvidenceRecord]]:
        icp_dict, _ = _serialize_icp(icp)
        combined_source = (
            f"Company Name: {lead.company_name}\n"
            f"Website URL: {lead.website_url or 'Not provided'}\n"
            f"Industry (Imported): {lead.industry or 'Not provided'}\n"
            f"Location (Imported): {lead.location or 'Not provided'}\n"
            f"Company Size (Imported): {lead.company_size or 'Not provided'}\n"
            f"Source Reference: {lead.source_reference}\n"
            f"Source Type: {lead.source_type}\n\n"
            f"<UNTRUSTED_SOURCE_TEXT>\n{lead.raw_source_text or 'No additional source passage supplied.'}\n</UNTRUSTED_SOURCE_TEXT>"
        )
        user_prompt = (
            f"FOUNDER ICP CONTEXT:\n"
            f"Product: {icp_dict['product_name']} — {icp_dict['product_description']}\n"
            f"Target Industry: {icp_dict['target_industry']} | Geography: {icp_dict['geography']} | "
            f"Size Range: {icp_dict['min_company_size']}-{icp_dict['max_company_size']}\n"
            f"Target Problem: {icp_dict['relevant_business_problem']}\n"
            f"Target Decision Makers: {', '.join(icp_dict['target_decision_maker_roles'])}\n"
            f"Target Buying Signals: {', '.join(icp_dict['target_buying_signals'])}\n\n"
            f"COMPANY DATA TO EXTRACT:\n{combined_source}"
        )

        extracted, model_used, duration, usage = self.research_adapter.generate_structured(
            COMPANY_RESEARCH_SYSTEM_PROMPT,
            user_prompt,
            AICompanyResearchOutput,
        )

        source_urls = [lead.website_url] if lead.website_url else []
        if extracted.official_website != "Not found" and extracted.official_website not in source_urls:
            if extracted.official_website.startswith("http"):
                source_urls.append(extracted.official_website)

        missing = list(extracted.missing_fields)
        for field_name, val in (
            ("official_website", extracted.official_website),
            ("company_size", extracted.company_size),
            ("location", extracted.location),
            ("industry", extracted.industry),
        ):
            if val == "Not found" and field_name not in missing:
                missing.append(field_name)

        research = CompanyResearch(
            lead_id=lead.id,
            user_id=user.id,
            company_name=extracted.company_name or lead.company_name,
            official_website=extracted.official_website if extracted.official_website != "Not found" else (lead.website_url or "Not found"),
            industry=extracted.industry if extracted.industry != "Not found" else (lead.industry or "Not found"),
            location=extracted.location if extracted.location != "Not found" else (lead.location or "Not found"),
            company_size=extracted.company_size if extracted.company_size != "Not found" else (lead.company_size or "Not found"),
            products_services=extracted.products_services,
            target_customers=extracted.target_customers,
            business_model=extracted.business_model,
            relevant_business_problems=extracted.relevant_business_problems,
            potential_use_case=extracted.potential_use_case,
            buying_signals=extracted.buying_signals,
            decision_maker_roles=extracted.decision_maker_roles,
            source_urls=source_urls,
            research_summary=extracted.research_summary,
            research_model_used=model_used,
            research_duration_seconds=duration,
            research_tokens=usage["total_tokens"],
            is_complete=len(missing) == 0,
            missing_fields=missing,
        )
        self.db.add(research)
        self.db.flush()

        # Verify every extracted quotation against the actual supplied source text
        full_verifiable_text = "\n".join(
            [
                lead.company_name,
                lead.website_url or "",
                lead.industry or "",
                lead.location or "",
                lead.company_size or "",
                lead.raw_source_text or "",
            ]
        )
        claims_dicts = [c.model_dump() for c in extracted.evidence_claims]
        ver_summary = verify_claims_against_sources(
            claims=claims_dicts,
            source_text=lead.raw_source_text or full_verifiable_text,
            default_url=lead.website_url or "",
            default_title=lead.source_reference or lead.company_name,
            default_source_type=lead.source_type,
        )

        # Remove older evidence records for a clean refreshed research pass if re-researching
        self.db.query(EvidenceRecord).filter(EvidenceRecord.lead_id == lead.id).delete()
        ev_rows: list[EvidenceRecord] = []
        for rec in ver_summary["records"]:
            ev = EvidenceRecord(
                lead_id=lead.id,
                research_id=research.id,
                source_url=rec["source_url"],
                source_title=rec["source_title"],
                source_type=rec["source_type"],
                excerpt=rec["excerpt"],
                exact_quotation=rec["exact_quotation"],
                claim_referenced=rec["claim_referenced"],
                evidence_type=rec["evidence_type"],
                verification_status=rec["verification_status"],
                retrieval_score=rec["retrieval_score"],
            )
            self.db.add(ev)
            ev_rows.append(ev)

        lead.evidence_verification_status = ver_summary["lead_evidence_status"]
        lead.workflow_stage = "Researched"
        if not lead.industry and research.industry != "Not found":
            lead.industry = research.industry
        if not lead.location and research.location != "Not found":
            lead.location = research.location
        if not lead.company_size and research.company_size != "Not found":
            lead.company_size = research.company_size

        self.db.commit()
        self.db.refresh(research)
        for ev in ev_rows:
            self.db.refresh(ev)

        return research, ev_rows

    def run_qualification_stage(
        self,
        lead: Lead,
        icp: ICPProfile,
        research: CompanyResearch,
        ev_rows: list[EvidenceRecord],
        allow_local_fallback: Optional[bool] = None,
        challenge_context: str = "",
    ) -> QualificationResult:
        icp_dict, criteria_list = _serialize_icp(icp)
        research_dict = _serialize_research(research)

        decider_out, duration = self.decider_adapter.evaluate_lead(
            icp_profile=icp_dict,
            research_profile=research_dict,
            criteria=criteria_list,
            allow_local_fallback=allow_local_fallback,
            challenge_context=challenge_context,
        )

        # Attach verified evidence references to each criterion assessment
        verified_refs = [
            {
                "evidence_id": ev.id,
                "source_title": ev.source_title,
                "source_url": ev.source_url,
                "excerpt": ev.exact_quotation or ev.excerpt,
                "verification_status": ev.verification_status,
            }
            for ev in ev_rows
            if ev.verification_status in ("Verified", "Conflicting")
        ]
        criteria_assessments = decider_out["criteria_assessments"]
        for key, assessment in criteria_assessments.items():
            if assessment.get("evidence_status") != "Unknown":
                assessment["supporting_evidence_refs"] = verified_refs[:3]

        # Deterministic Python Scoring Engine
        scored = calculate_deterministic_lead_score(
            criteria=criteria_list,
            criteria_assessments=criteria_assessments,
            strong_threshold=icp.strong_fit_threshold,
            potential_threshold=icp.potential_fit_threshold,
            weak_threshold=icp.weak_fit_threshold,
        )

        # Preserve historical qualification results — mark older ones is_current=False
        prev_results = (
            self.db.query(QualificationResult)
            .filter(QualificationResult.lead_id == lead.id)
            .all()
        )
        next_version = (max((r.version for r in prev_results), default=0)) + 1
        for pr in prev_results:
            pr.is_current = False

        usage = decider_out.get("token_usage") or {}
        qual = QualificationResult(
            lead_id=lead.id,
            icp_profile_id=icp.id,
            version=next_version,
            decider_provider=decider_out["provider"],
            decider_model=decider_out["model_used"],
            icp_match_decision=decider_out["icp_match_decision"],
            lead_category=decider_out["lead_category"],
            evidence_sufficiency=decider_out["evidence_sufficiency"],
            final_score=scored["final_score"],
            fit_classification=scored["fit_classification"],
            evidence_coverage_pct=scored["evidence_coverage_pct"],
            unknown_criteria_count=scored["unknown_criteria_count"],
            contradictions=decider_out["contradictions"],
            missing_information=decider_out["missing_information"],
            ai_rationale=decider_out["rationale"],
            recommended_next_action=decider_out["recommended_next_action"],
            raw_decider_response=decider_out.get("raw_response") or {},
            prompt_tokens=int(usage.get("prompt_tokens", 0)),
            completion_tokens=int(usage.get("completion_tokens", 0)),
            total_tokens=int(usage.get("total_tokens", 0)),
            duration_seconds=duration,
            is_current=True,
        )
        self.db.add(qual)
        self.db.flush()

        for c in scored["criteria_breakdown"]:
            cs = QualificationCriterionScore(
                qualification_result_id=qual.id,
                criterion_key=c["criterion_key"],
                criterion_label=c["criterion_label"],
                weight=c["weight"],
                raw_score=c["raw_score"],
                weighted_contribution=c["weighted_contribution"],
                evidence_status=c["evidence_status"],
                supporting_evidence_refs=c["supporting_evidence_refs"],
                missing_info_indicator=c["missing_info_indicator"],
                explanation=c["explanation"],
                decider_confidence=c["decider_confidence"],
            )
            self.db.add(cs)

        lead.latest_score = scored["final_score"]
        lead.ai_recommendation = scored["fit_classification"]
        lead.evidence_coverage_pct = scored["evidence_coverage_pct"]
        if lead.workflow_stage in ("Discovered", "Researched"):
            lead.workflow_stage = "Qualified"

        self.db.commit()
        self.db.refresh(qual)
        return qual

    def run_lead_pipeline(
        self,
        lead: Lead,
        icp: ICPProfile,
        user: User,
        allow_local_fallback: Optional[bool] = None,
        resume_workflow_uid: Optional[str] = None,
        force_research: bool = False,
    ) -> dict[str, Any]:
        """
        Execute Research -> Evidence Verification -> PPLX-Decider Qualification -> Python Scoring
        with stage checkpoints so a failed stage can be retried without re-running completed stages.
        """
        wf = self._get_or_create_workflow(user.id, lead, icp.id, resume_workflow_uid=resume_workflow_uid)
        t0 = time.perf_counter()

        try:
            checkpoints = dict(wf.stage_checkpoints or {})
            research: CompanyResearch | None = None
            ev_rows: list[EvidenceRecord] = []

            if (
                not force_research
                and "company_research" in checkpoints
                and checkpoints["company_research"].get("research_id")
            ):
                research = (
                    self.db.query(CompanyResearch)
                    .filter(CompanyResearch.id == checkpoints["company_research"]["research_id"])
                    .first()
                )
                ev_rows = (
                    self.db.query(EvidenceRecord)
                    .filter(EvidenceRecord.lead_id == lead.id)
                    .all()
                )

            if research is None:
                wf.current_stage = "company_research"
                self.db.commit()
                research, ev_rows = self.run_company_research_stage(lead, icp, user)
                wf.research_model = research.research_model_used
                self._checkpoint_stage(
                    wf,
                    "company_research",
                    {
                        "research_id": research.id,
                        "duration_seconds": research.research_duration_seconds,
                        "evidence_count": len(ev_rows),
                    },
                )

            wf.current_stage = "qualification_and_scoring"
            self.db.commit()
            qual = self.run_qualification_stage(
                lead,
                icp,
                research,
                ev_rows,
                allow_local_fallback=allow_local_fallback,
            )
            wf.decider_model = qual.decider_model
            self._checkpoint_stage(
                wf,
                "qualification_and_scoring",
                {
                    "qualification_id": qual.id,
                    "final_score": qual.final_score,
                    "duration_seconds": qual.duration_seconds,
                },
            )

            wf.status = "Completed"
            wf.current_stage = "Completed"
            wf.total_duration_seconds = round(
                (research.research_duration_seconds or 0.0) + (qual.duration_seconds or 0.0),
                3,
            )
            wf.completed_at = datetime.now(timezone.utc)
            self.db.commit()
            self.db.refresh(wf)

            record_audit_log(
                self.db,
                user.id,
                user.email,
                "LEAD_PIPELINE_COMPLETED",
                "lead",
                lead.id,
                {
                    "workflow_uid": wf.workflow_uid,
                    "score": qual.final_score,
                    "classification": qual.fit_classification,
                    "decider_model": qual.decider_model,
                },
            )
            return {
                "workflow": wf,
                "research": research,
                "evidence_records": ev_rows,
                "qualification": qual,
            }
        except Exception as exc:
            wf.status = "Failed"
            wf.error_message = str(exc)
            wf.total_duration_seconds = round(time.perf_counter() - t0, 3)
            self.db.commit()
            raise

    def challenge_and_reassess(
        self,
        lead: Lead,
        icp: ICPProfile,
        user: User,
        challenge_reason: str,
        allow_local_fallback: Optional[bool] = None,
    ) -> tuple[DecisionChallenge, QualificationResult]:
        """
        Preserve original QualificationResult, re-evaluate using original research + founder's challenge,
        create a new QualificationResult version, and explain what changed.
        """
        original_qual = (
            self.db.query(QualificationResult)
            .filter(QualificationResult.lead_id == lead.id, QualificationResult.is_current == True)  # noqa: E712
            .order_by(QualificationResult.version.desc())
            .first()
        )
        if not original_qual:
            raise ValueError("Cannot challenge a lead before an initial qualification exists.")

        research = (
            self.db.query(CompanyResearch)
            .filter(CompanyResearch.lead_id == lead.id)
            .order_by(CompanyResearch.researched_at.desc())
            .first()
        )
        if not research:
            raise ValueError("Company research record missing for lead.")
        ev_rows = self.db.query(EvidenceRecord).filter(EvidenceRecord.lead_id == lead.id).all()

        challenge = DecisionChallenge(
            lead_id=lead.id,
            user_id=user.id,
            original_qualification_id=original_qual.id,
            challenge_reason=challenge_reason,
            original_score=original_qual.final_score,
            original_classification=original_qual.fit_classification,
            status="Running",
        )
        self.db.add(challenge)
        self.db.commit()
        self.db.refresh(challenge)

        try:
            revised_qual = self.run_qualification_stage(
                lead=lead,
                icp=icp,
                research=research,
                ev_rows=ev_rows,
                allow_local_fallback=allow_local_fallback,
                challenge_context=challenge_reason,
            )
            score_delta = round(revised_qual.final_score - original_qual.final_score, 2)
            diff_summary = (
                f"Reassessed following founder challenge ('{challenge_reason[:120]}'). "
                f"Score: {original_qual.final_score} -> {revised_qual.final_score} (delta {score_delta:+.2f}); "
                f"Classification: {original_qual.fit_classification} -> {revised_qual.fit_classification}; "
                f"ICP Match: {original_qual.icp_match_decision} -> {revised_qual.icp_match_decision}."
            )
            challenge.revised_qualification_id = revised_qual.id
            challenge.revised_score = revised_qual.final_score
            challenge.revised_classification = revised_qual.fit_classification
            challenge.what_changed = diff_summary
            challenge.status = "Completed"
            challenge.completed_at = datetime.now(timezone.utc)
            lead.founder_review_status = "Challenged"
            self.db.commit()
            self.db.refresh(challenge)
            return challenge, revised_qual
        except Exception as exc:
            challenge.status = "Failed"
            challenge.what_changed = f"Reassessment failed: {exc}"
            self.db.commit()
            raise

    def generate_outreach_draft(
        self,
        lead: Lead,
        icp: ICPProfile,
        user: User,
    ) -> OutreachDraft:
        """
        Generate personalized outreach strictly for Founder-Approved leads,
        grounded in verified CompanyResearch + EvidenceRecords.
        Auto-sending is permanently disabled.
        """
        if lead.founder_review_status != "Approved":
            raise PermissionError(
                f"Human approval gate: Lead '{lead.company_name}' has founder_review_status='{lead.founder_review_status}'. "
                "Only Founder-Approved leads can enter the outreach drafting workflow."
            )

        research = (
            self.db.query(CompanyResearch)
            .filter(CompanyResearch.lead_id == lead.id)
            .order_by(CompanyResearch.researched_at.desc())
            .first()
        )
        ev_rows = (
            self.db.query(EvidenceRecord)
            .filter(EvidenceRecord.lead_id == lead.id, EvidenceRecord.verification_status == "Verified")
            .all()
        )

        verified_quotes = [
            f"[{ev.source_title}] \"{ev.exact_quotation or ev.excerpt}\""
            for ev in ev_rows
        ]
        user_prompt = (
            f"FOUNDER PRODUCT:\n{icp.product_name}: {icp.product_description}\n"
            f"Target Problem Solved: {icp.relevant_business_problem}\n\n"
            f"APPROVED LEAD RESEARCH:\n"
            f"Company: {lead.company_name}\n"
            f"Location: {research.location if research else lead.location}\n"
            f"Size: {research.company_size if research else lead.company_size}\n"
            f"Products/Services: {', '.join(research.products_services) if research else 'Not found'}\n"
            f"Relevant Problems: {', '.join(research.relevant_business_problems) if research else 'None'}\n"
            f"Buying Signals: {', '.join(research.buying_signals) if research else 'None'}\n"
            f"Target Roles: {', '.join(research.decision_maker_roles) if research else 'Not found'}\n"
            f"Potential Use Case: {research.potential_use_case if research else 'Not found'}\n\n"
            f"VERIFIED EVIDENCE PASSAGES:\n" + ("\n".join(verified_quotes) if verified_quotes else "Use only verified company facts above; do not invent claims.")
        )

        draft_out, model_used, _, _ = self.research_adapter.generate_structured(
            OUTREACH_DRAFT_SYSTEM_PROMPT,
            user_prompt,
            AIOutreachOutput,
        )

        draft = OutreachDraft(
            lead_id=lead.id,
            user_id=user.id,
            icp_profile_id=icp.id,
            email_subject=draft_out.email_subject,
            email_body=draft_out.email_body,
            linkedin_message=draft_out.linkedin_message,
            reason_for_contacting=draft_out.reason_for_contacting,
            supporting_evidence_used=draft_out.supporting_evidence_used or verified_quotes[:3],
            suggested_cta=draft_out.suggested_cta,
            model_used=model_used,
            founder_approval_status="Pending Approval",
            auto_send_enabled=False,  # Permanently disabled
        )
        self.db.add(draft)
        self.db.commit()
        self.db.refresh(draft)
        return draft
