import csv
import io
from typing import Optional
from fastapi import APIRouter, Depends
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import Lead, OutreachDraft, User
from app.services.pdf_report import generate_lead_shortlist_pdf

router = APIRouter(prefix="/api/reports", tags=["Reports & Export"])


@router.get("/approved-leads/pdf")
def download_approved_leads_pdf(
    icp_profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    pdf_bytes = generate_lead_shortlist_pdf(db, current_user.id, icp_id=icp_profile_id)
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": 'attachment; filename="arche_lead_intelligence_approved_report.pdf"'},
    )


@router.get("/approved-leads/csv")
def export_approved_leads_csv(
    icp_profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Lead).filter(Lead.user_id == current_user.id, Lead.founder_review_status == "Approved")
    if icp_profile_id is not None:
        q = q.filter(Lead.icp_profile_id == icp_profile_id)
    leads = q.order_by(Lead.latest_score.desc().nullslast()).all()

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(
        [
            "Lead ID",
            "Company Name",
            "Website",
            "Industry",
            "Location",
            "Company Size",
            "Latest Score",
            "AI Recommendation",
            "Evidence Status",
            "Evidence Coverage %",
            "Founder Review Status",
            "Outreach Draft Subject",
            "Outreach Approval",
            "Is Synthetic",
        ]
    )
    for l in leads:
        draft = (
            db.query(OutreachDraft)
            .filter(OutreachDraft.lead_id == l.id)
            .order_by(OutreachDraft.created_at.desc())
            .first()
        )
        writer.writerow(
            [
                l.id,
                l.company_name,
                l.website_url,
                l.industry,
                l.location,
                l.company_size,
                l.latest_score if l.latest_score is not None else "",
                l.ai_recommendation,
                l.evidence_verification_status,
                l.evidence_coverage_pct,
                l.founder_review_status,
                draft.email_subject if draft else "",
                draft.founder_approval_status if draft else "None",
                l.is_synthetic,
            ]
        )

    return Response(
        content=buf.getvalue().encode("utf-8"),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="arche_approved_leads.csv"'},
    )
