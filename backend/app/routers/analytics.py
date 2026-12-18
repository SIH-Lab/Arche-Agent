import statistics
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    AuditLog,
    CompanyResearch,
    DecisionChallenge,
    EvidenceRecord,
    FounderReview,
    ICPProfile,
    Lead,
    OutreachDraft,
    QualificationResult,
    TimeMeasurement,
    User,
    WorkflowRun,
)
from app.services.time_tracker import summarize_time_measurements

router = APIRouter(prefix="/api/analytics", tags=["Analytics"])


@router.get("/dashboard")
def get_dashboard_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icps = db.query(ICPProfile).filter(ICPProfile.user_id == current_user.id).all()
    leads = db.query(Lead).filter(Lead.user_id == current_user.id).all()
    research_rows = db.query(CompanyResearch).filter(CompanyResearch.user_id == current_user.id).all()
    lead_ids = [l.id for l in leads]
    quals = (
        db.query(QualificationResult)
        .filter(QualificationResult.lead_id.in_(lead_ids), QualificationResult.is_current == True)  # noqa: E712
        .all()
        if lead_ids
        else []
    )
    ev_rows = (
        db.query(EvidenceRecord).filter(EvidenceRecord.lead_id.in_(lead_ids)).all()
        if lead_ids
        else []
    )
    reviews = db.query(FounderReview).filter(FounderReview.user_id == current_user.id).all()
    challenges = db.query(DecisionChallenge).filter(DecisionChallenge.user_id == current_user.id).all()
    drafts = db.query(OutreachDraft).filter(OutreachDraft.user_id == current_user.id).all()
    wfs = db.query(WorkflowRun).filter(WorkflowRun.user_id == current_user.id).all()
    tms = db.query(TimeMeasurement).filter(TimeMeasurement.user_id == current_user.id).all()

    researched_count = len({r.lead_id for r in research_rows})
    qualified_count = len({q.lead_id for q in quals})
    approved_count = sum(1 for l in leads if l.founder_review_status == "Approved")
    rejected_count = sum(1 for l in leads if l.founder_review_status == "Rejected")
    pending_reviews = sum(
        1 for l in leads if l.founder_review_status in ("Pending", "Challenged", "Needs Research")
    )

    verified_quotes = sum(1 for e in ev_rows if e.verification_status == "Verified")
    unsupported_quotes = sum(1 for e in ev_rows if e.verification_status == "Unsupported")
    conflicting_quotes = sum(1 for e in ev_rows if e.verification_status == "Conflicting")

    avg_evidence_coverage = (
        round(sum(q.evidence_coverage_pct for q in quals) / len(quals), 1)
        if quals
        else 0.0
    )

    dist = {"Strong fit": 0, "Potential fit": 0, "Weak fit": 0, "Poor fit": 0}
    for q in quals:
        if q.fit_classification in dist:
            dist[q.fit_classification] += 1

    # Founder override rate: reviews where founder rejected/challenged/edited a Strong/Potential AI recommendation or approved Weak/Poor
    override_actions = sum(
        1 for r in reviews if r.action in ("Reject", "Challenge", "Edit")
    )
    override_rate = round((override_actions / len(reviews)) * 100.0, 1) if reviews else 0.0

    research_latencies = [r.research_duration_seconds for r in research_rows if r.research_duration_seconds > 0]
    qual_latencies = [q.duration_seconds for q in quals if q.duration_seconds > 0]

    time_summary = summarize_time_measurements(tms)

    return {
        "counts": {
            "icp_profiles": len(icps),
            "total_leads_discovered": len(leads),
            "leads_researched": researched_count,
            "qualified_leads": qualified_count,
            "strong_or_potential_fit": dist["Strong fit"] + dist["Potential fit"],
            "founder_approved_leads": approved_count,
            "rejected_leads": rejected_count,
            "pending_reviews": pending_reviews,
            "outreach_drafts": len(drafts),
            "approved_outreach_drafts": sum(1 for d in drafts if d.founder_approval_status == "Approved"),
            "challenges_recorded": len(challenges),
            "workflow_runs": len(wfs),
        },
        "evidence_metrics": {
            "average_evidence_coverage_pct": avg_evidence_coverage,
            "verified_quotations": verified_quotes,
            "unsupported_quotations": unsupported_quotes,
            "conflicting_quotations": conflicting_quotes,
        },
        "qualification_distribution": [
            {"classification": k, "count": v} for k, v in dist.items()
        ],
        "conversion_funnel": [
            {"stage": "Discovered", "count": len(leads)},
            {"stage": "Researched", "count": researched_count},
            {"stage": "Qualified", "count": qualified_count},
            {"stage": "Founder Approved", "count": approved_count},
            {"stage": "Outreach Drafted", "count": len({d.lead_id for d in drafts})},
        ],
        "latency_metrics": {
            "avg_research_seconds": round(statistics.mean(research_latencies), 2) if research_latencies else 0.0,
            "median_research_seconds": round(statistics.median(research_latencies), 2) if research_latencies else 0.0,
            "avg_qualification_seconds": round(statistics.mean(qual_latencies), 2) if qual_latencies else 0.0,
            "median_qualification_seconds": round(statistics.median(qual_latencies), 2) if qual_latencies else 0.0,
        },
        "founder_override_rate_pct": override_rate,
        "time_saved": time_summary,
    }


@router.get("/audit-logs")
def list_audit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(AuditLog)
        .filter(AuditLog.user_id == current_user.id)
        .order_by(AuditLog.created_at.desc())
        .limit(100)
        .all()
    )
    return [
        {
            "id": r.id,
            "actor": r.actor,
            "action_type": r.action_type,
            "entity_type": r.entity_type,
            "entity_id": r.entity_id,
            "details": r.details,
            "created_at": r.created_at,
        }
        for r in rows
    ]
