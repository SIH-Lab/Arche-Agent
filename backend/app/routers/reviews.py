from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.decider_adapter import DeciderProviderError
from app.ai.orchestrator import LeadOrchestrator
from app.ai.research_adapter import ResearchRuntimeUnavailableError
from app.auth import get_current_user
from app.database import get_db
from app.models import (
    CompanyResearch,
    DecisionChallenge,
    EvidenceRecord,
    FounderReview,
    ICPProfile,
    QualificationResult,
    User,
)
from app.routers.leads import get_owned_lead
from app.schemas import (
    DecisionChallengeOut,
    FounderReviewCreate,
    FounderReviewOut,
    QualificationResultOut,
)
from app.services.audit import record_audit_log
from app.services.document_processor import sanitize_and_detect_injections

router = APIRouter(prefix="/api/reviews", tags=["Founder Review & Challenge"])


@router.post("/leads/{lead_id}")
def submit_founder_review(
    lead_id: int,
    payload: FounderReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    prev_status = lead.founder_review_status
    founder_identity = f"{current_user.full_name} <{current_user.email}>"

    current_qual = (
        db.query(QualificationResult)
        .filter(QualificationResult.lead_id == lead.id, QualificationResult.is_current == True)  # noqa: E712
        .order_by(QualificationResult.version.desc())
        .first()
    )

    edited_fields: dict = {}
    challenge_out: DecisionChallenge | None = None
    revised_qual: QualificationResult | None = None

    if payload.action == "Approve":
        # CRITICAL: Approving a lead NEVER alters lead.evidence_verification_status!
        lead.founder_review_status = "Approved"
        lead.workflow_stage = "Reviewed"
    elif payload.action == "Reject":
        lead.founder_review_status = "Rejected"
        lead.workflow_stage = "Reviewed"
    elif payload.action == "Request Research":
        lead.founder_review_status = "Needs Research"
    elif payload.action == "Edit":
        if payload.edited_company_name:
            lead.company_name = payload.edited_company_name.strip()
            edited_fields["company_name"] = lead.company_name
        if payload.edited_industry is not None:
            lead.industry = payload.edited_industry.strip()
            edited_fields["industry"] = lead.industry
        if payload.edited_location is not None:
            lead.location = payload.edited_location.strip()
            edited_fields["location"] = lead.location
        if payload.edited_company_size is not None:
            lead.company_size = payload.edited_company_size.strip()
            edited_fields["company_size"] = lead.company_size
        if payload.edited_raw_source_text is not None:
            clean_txt, _ = sanitize_and_detect_injections(payload.edited_raw_source_text)
            lead.raw_source_text = clean_txt
            edited_fields["raw_source_text_updated"] = True
    elif payload.action in ("Challenge", "Re-evaluate"):
        icp = None
        if lead.icp_profile_id:
            icp = db.query(ICPProfile).filter(ICPProfile.id == lead.icp_profile_id, ICPProfile.user_id == current_user.id).first()
        if not icp:
            icp = db.query(ICPProfile).filter(ICPProfile.user_id == current_user.id).order_by(ICPProfile.created_at.desc()).first()
        if not icp:
            raise HTTPException(status_code=400, detail="No ICP profile found to re-evaluate lead.")

        orchestrator = LeadOrchestrator(db)
        try:
            if payload.action == "Challenge":
                reason = (payload.founder_comments or "").strip() or "Founder challenged the qualification recommendation."
                challenge_out, revised_qual = orchestrator.challenge_and_reassess(
                    lead=lead,
                    icp=icp,
                    user=current_user,
                    challenge_reason=reason,
                    allow_local_fallback=payload.allow_local_fallback,
                )
            else:
                research = (
                    db.query(CompanyResearch)
                    .filter(CompanyResearch.lead_id == lead.id)
                    .order_by(CompanyResearch.researched_at.desc())
                    .first()
                )
                if not research:
                    res = orchestrator.run_lead_pipeline(
                        lead=lead,
                        icp=icp,
                        user=current_user,
                        allow_local_fallback=payload.allow_local_fallback,
                    )
                    revised_qual = res["qualification"]
                else:
                    ev_rows = db.query(EvidenceRecord).filter(EvidenceRecord.lead_id == lead.id).all()
                    revised_qual = orchestrator.run_qualification_stage(
                        lead=lead,
                        icp=icp,
                        research=research,
                        ev_rows=ev_rows,
                        allow_local_fallback=payload.allow_local_fallback,
                    )
        except (ResearchRuntimeUnavailableError, DeciderProviderError) as exc:
            raise HTTPException(status_code=503, detail=str(exc))
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc))

    review = FounderReview(
        lead_id=lead.id,
        user_id=current_user.id,
        founder_identity=founder_identity,
        qualification_result_id=(revised_qual.id if revised_qual else (current_qual.id if current_qual else None)),
        action=payload.action,
        founder_comments=payload.founder_comments,
        edited_fields=edited_fields or None,
        previous_review_status=prev_status,
        new_review_status=lead.founder_review_status,
        evidence_status_snapshot=lead.evidence_verification_status,
        review_duration_minutes=payload.review_duration_minutes,
    )
    db.add(review)
    db.commit()
    db.refresh(review)

    record_audit_log(
        db,
        current_user.id,
        current_user.email,
        f"FOUNDER_REVIEW_{payload.action.upper().replace(' ', '_')}",
        "lead",
        lead.id,
        {
            "previous_status": prev_status,
            "new_status": lead.founder_review_status,
            "evidence_status_preserved": lead.evidence_verification_status,
        },
    )

    return {
        "review": FounderReviewOut.model_validate(review),
        "lead_founder_review_status": lead.founder_review_status,
        "lead_evidence_verification_status": lead.evidence_verification_status,
        "challenge": DecisionChallengeOut.model_validate(challenge_out) if challenge_out else None,
        "revised_qualification": QualificationResultOut.model_validate(revised_qual) if revised_qual else None,
    }


@router.get("/leads/{lead_id}")
def list_lead_reviews(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_lead(db, lead_id, current_user)
    reviews = (
        db.query(FounderReview)
        .filter(FounderReview.lead_id == lead_id)
        .order_by(FounderReview.created_at.desc())
        .all()
    )
    challenges = (
        db.query(DecisionChallenge)
        .filter(DecisionChallenge.lead_id == lead_id)
        .order_by(DecisionChallenge.created_at.desc())
        .all()
    )
    return {
        "reviews": [FounderReviewOut.model_validate(r) for r in reviews],
        "challenges": [DecisionChallengeOut.model_validate(c) for c in challenges],
    }
