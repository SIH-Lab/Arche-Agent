import io
from datetime import datetime, timezone
from fpdf import FPDF
from fpdf.enums import XPos, YPos
from sqlalchemy.orm import Session

from app.models import (
    EvidenceRecord,
    FounderReview,
    ICPProfile,
    Lead,
    OutreachDraft,
    QualificationResult,
    TimeMeasurement,
)
from app.services.time_tracker import summarize_time_measurements


def _clean_text(text: str) -> str:
    replacements = {
        "\u20b9": "INR ",
        "\u2014": "-",
        "\u2013": "-",
        "\u2018": "'",
        "\u2019": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2022": "*",
        "\u00d7": "x",
    }
    for k, v in replacements.items():
        text = text.replace(k, v)
    return text.encode("latin-1", errors="replace").decode("latin-1")


def _write_block(pdf: FPDF, text: str, h: float = 5):
    pdf.set_x(pdf.l_margin)
    pdf.multi_cell(pdf.epw, h, _clean_text(text))


def _write_heading(pdf: FPDF, text: str, size: int = 13, h: float = 8):
    pdf.set_x(pdf.l_margin)
    pdf.set_font("Helvetica", "B", size)
    pdf.cell(pdf.epw, h, _clean_text(text), new_x=XPos.LMARGIN, new_y=YPos.NEXT)


def generate_lead_shortlist_pdf(db: Session, user_id: int, icp_id: int | None = None) -> bytes:
    pdf = FPDF()
    pdf.set_auto_page_break(auto=True, margin=15)
    pdf.add_page()

    _write_heading(pdf, "Arche Lead Intelligence - Approved Lead & Evidence Report", size=17, h=10)
    pdf.set_font("Helvetica", "I", 10)
    _write_block(
        pdf,
        f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')} | Founder-Approved Shortlist",
        h=6,
    )
    pdf.ln(3)

    if icp_id:
        icp = db.query(ICPProfile).filter(ICPProfile.id == icp_id, ICPProfile.user_id == user_id).first()
        if icp:
            _write_heading(pdf, f"1. ICP Profile: {icp.name}")
            pdf.set_font("Helvetica", "", 9)
            _write_block(
                pdf,
                f"Product: {icp.product_name} | Industry: {icp.target_industry} | Geography: {icp.geography} | "
                f"Size: {icp.min_company_size}-{icp.max_company_size}\nProblem: {icp.relevant_business_problem}",
            )
            pdf.ln(2)

    q = db.query(Lead).filter(Lead.user_id == user_id)
    if icp_id:
        q = q.filter(Lead.icp_profile_id == icp_id)
    leads = q.order_by(Lead.latest_score.desc().nullslast(), Lead.id.asc()).all()

    approved_leads = [l for l in leads if l.founder_review_status == "Approved"]
    _write_heading(pdf, f"2. Founder-Approved Leads ({len(approved_leads)} of {len(leads)} total)")
    pdf.set_font("Helvetica", "", 9)
    for lead in approved_leads:
        qual = (
            db.query(QualificationResult)
            .filter(QualificationResult.lead_id == lead.id, QualificationResult.is_current == True)  # noqa: E712
            .first()
        )
        ev_rows = (
            db.query(EvidenceRecord)
            .filter(EvidenceRecord.lead_id == lead.id, EvidenceRecord.verification_status == "Verified")
            .all()
        )
        draft = (
            db.query(OutreachDraft)
            .filter(OutreachDraft.lead_id == lead.id)
            .order_by(OutreachDraft.created_at.desc())
            .first()
        )
        score_str = f"{lead.latest_score}/100 ({lead.ai_recommendation})" if lead.latest_score is not None else "Unscored"
        syn_tag = " [SYNTHETIC DEMO]" if lead.is_synthetic else ""
        _write_block(
            pdf,
            f"* {lead.company_name}{syn_tag} | Score: {score_str} | Evidence Coverage: {lead.evidence_coverage_pct}% | "
            f"Evidence Status: {lead.evidence_verification_status} | Website: {lead.website_url or 'Not found'}",
        )
        if qual:
            _write_block(pdf, f"  Decider ({qual.decider_model}): {qual.ai_rationale}")
        for ev in ev_rows[:2]:
            _write_block(pdf, f"  Verified Quote [{ev.source_title}]: \"{ev.exact_quotation[:180]}\"")
        if draft:
            _write_block(
                pdf,
                f"  Outreach Draft ({draft.founder_approval_status}, auto-send={draft.auto_send_enabled}): Subject: {draft.email_subject}",
            )
        pdf.ln(1)

    reviews = db.query(FounderReview).filter(FounderReview.user_id == user_id).order_by(FounderReview.created_at.desc()).limit(25).all()
    _write_heading(pdf, f"3. Founder Review & Audit History ({len(reviews)})")
    pdf.set_font("Helvetica", "", 9)
    for r in reviews:
        _write_block(
            pdf,
            f"- Lead #{r.lead_id} | Action: {r.action} ({r.previous_review_status} -> {r.new_review_status}) | "
            f"Evidence: {r.evidence_status_snapshot} | Comments: {r.founder_comments}",
        )
    pdf.ln(2)

    tms = db.query(TimeMeasurement).filter(TimeMeasurement.user_id == user_id).all()
    ts = summarize_time_measurements(tms)
    _write_heading(pdf, "4. Time-Saved Summary")
    pdf.set_font("Helvetica", "", 9)
    _write_block(
        pdf,
        f"Entries: {ts['total_entries']} (Measured: {ts['measured_count']}, User-reported: {ts['user_reported_count']}, Estimated: {ts['estimated_count']})\n"
        f"Manual: {ts['total_manual_minutes']}m | Elapsed: {ts['total_elapsed_minutes']}m | Saved: {ts['total_time_saved_minutes']}m ({ts['average_saving_percentage']}%)",
    )

    pdf_bytes = pdf.output()
    if isinstance(pdf_bytes, (bytes, bytearray)):
        return bytes(pdf_bytes)
    buf = io.BytesIO()
    buf.write(pdf_bytes.encode("latin-1"))
    return buf.getvalue()
