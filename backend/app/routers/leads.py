from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    CompanyResearch,
    DecisionChallenge,
    EvidenceRecord,
    FounderReview,
    ICPProfile,
    Lead,
    OutreachDraft,
    QualificationResult,
    User,
    WorkflowRun,
)
from app.schemas import (
    CompanyResearchOut,
    DecisionChallengeOut,
    EvidenceRecordOut,
    FounderReviewOut,
    LeadCreateManual,
    LeadImportURLRequest,
    LeadOut,
    LeadUpdate,
    OutreachDraftOut,
    QualificationResultOut,
    WorkflowRunOut,
)
from app.services.audit import record_audit_log
from app.services.document_processor import sanitize_and_detect_injections
from app.services.lead_ingestion import (
    fetch_permitted_public_url,
    is_duplicate_lead,
    normalize_domain,
    parse_leads_csv,
)

router = APIRouter(prefix="/api/leads", tags=["Lead Discovery"])


SYNTHETIC_DEMO_LEADS = [
    {
        "company_name": "Sahyadri Global University [Synthetic]",
        "website_url": "https://sahyadri-uni-demo.example.edu.in",
        "industry": "Higher Education / Private University",
        "location": "Pune, Maharashtra, India",
        "company_size": "14,500 students",
        "source_type": "synthetic_demo",
        "source_reference": "Synthetic Higher-Ed Directory Dataset (Demo)",
        "is_synthetic": True,
        "raw_source_text": (
            "[SYNTHETIC DEMO RECORD] Sahyadri Global University is a private multidisciplinary university in Pune, India "
            "serving 14,500 full-time students across Engineering, Management, and Law. The Office of Admissions manages "
            "over 42,000 annual applicant inquiries through a centralized online admissions portal and a 25-person admissions "
            "counseling team led by the Director of Admissions and CIO. In 2026, the university announced two new online degree "
            "programs and noted delays in responding to prospective student queries during peak admission cycles."
        ),
    },
    {
        "company_name": "Deccan Tech Institute of Management [Synthetic]",
        "website_url": "https://deccantech-demo.example.edu.in",
        "industry": "Higher Education / Private University",
        "location": "Hyderabad, Telangana, India",
        "company_size": "8,200 students",
        "source_type": "synthetic_demo",
        "source_reference": "Synthetic Higher-Ed Directory Dataset (Demo)",
        "is_synthetic": True,
        "raw_source_text": (
            "[SYNTHETIC DEMO RECORD] Deccan Tech Institute of Management is a private deemed university in Hyderabad, India "
            "with 8,200 enrolled students. The Registrar and Dean of Student Affairs oversee campus onboarding and student support "
            "desks. Public announcements show a 2026 scholarship admission drive, though details on their digital CRM or counselor "
            "response SLAs are not published."
        ),
    },
    {
        "company_name": "Kaveri Liberal Arts Academy [Synthetic]",
        "website_url": "https://kaveri-academy-demo.example.edu.in",
        "industry": "Higher Education / Private College",
        "location": "Bengaluru, Karnataka, India",
        "company_size": "Not disclosed",
        "source_type": "synthetic_demo",
        "source_reference": "Synthetic Higher-Ed Directory Dataset (Demo)",
        "is_synthetic": True,
        "raw_source_text": (
            "[SYNTHETIC DEMO RECORD] Kaveri Liberal Arts Academy is a private higher-education campus in Bengaluru, India "
            "offering undergraduate humanities and design programs. The public brochure mentions admissions open for Fall 2026 "
            "and a Student Helpdesk email, but total student enrollment and leadership roles are not listed on the website."
        ),
    },
    {
        "company_name": "Narmada K-12 Coaching Centre [Synthetic]",
        "website_url": "https://narmada-coaching-demo.example.in",
        "industry": "Test Prep / Coaching Institute",
        "location": "Indore, Madhya Pradesh, India",
        "company_size": "450 students",
        "source_type": "synthetic_demo",
        "source_reference": "Synthetic Higher-Ed Directory Dataset (Demo)",
        "is_synthetic": True,
        "raw_source_text": (
            "[SYNTHETIC DEMO RECORD] Narmada K-12 Coaching Centre is a local offline test-prep coaching institute in Indore "
            "serving 450 high-school students with in-person classroom batches and walk-in parent inquiries."
        ),
    },
]


def get_owned_lead(db: Session, lead_id: int, user: User) -> Lead:
    lead = db.query(Lead).filter(Lead.id == lead_id, Lead.user_id == user.id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


def _resolve_icp_id(db: Session, user: User, icp_id: Optional[int]) -> Optional[int]:
    if icp_id is None:
        first = (
            db.query(ICPProfile)
            .filter(ICPProfile.user_id == user.id)
            .order_by(ICPProfile.created_at.desc())
            .first()
        )
        return first.id if first else None
    icp = db.query(ICPProfile).filter(ICPProfile.id == icp_id, ICPProfile.user_id == user.id).first()
    if not icp:
        raise HTTPException(status_code=404, detail="ICP profile not found")
    return icp.id


@router.post("", response_model=LeadOut, status_code=status.HTTP_201_CREATED)
def create_lead_manual(
    payload: LeadCreateManual,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    domain = normalize_domain(payload.website_url)
    dup = is_duplicate_lead(db, current_user.id, payload.company_name, domain)
    if dup:
        raise HTTPException(
            status_code=409,
            detail=f"Duplicate lead detected: '{dup.company_name}' (ID #{dup.id}).",
        )

    icp_id = _resolve_icp_id(db, current_user, payload.icp_profile_id)
    clean_text, _ = sanitize_and_detect_injections(payload.raw_source_text)
    lead = Lead(
        user_id=current_user.id,
        icp_profile_id=icp_id,
        company_name=payload.company_name.strip(),
        website_url=payload.website_url.strip(),
        domain=domain,
        industry=payload.industry.strip(),
        location=payload.location.strip(),
        company_size=payload.company_size.strip(),
        source_type=payload.source_type,
        source_reference=payload.source_reference,
        raw_source_text=clean_text,
        is_synthetic=payload.is_synthetic,
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    record_audit_log(db, current_user.id, current_user.email, "LEAD_CREATED", "lead", lead.id, {"source": payload.source_type})
    return lead


@router.post("/import-csv")
async def import_leads_csv(
    file: UploadFile = File(...),
    icp_profile_id: Optional[int] = Form(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="CSV exceeds 5MB limit")
    try:
        rows, row_errors = parse_leads_csv(content)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))

    icp_id = _resolve_icp_id(db, current_user, icp_profile_id)
    created: list[Lead] = []
    skipped_duplicates: list[str] = []

    for r in rows:
        dup = is_duplicate_lead(db, current_user.id, r["company_name"], r["domain"])
        if dup:
            skipped_duplicates.append(r["company_name"])
            continue
        lead = Lead(
            user_id=current_user.id,
            icp_profile_id=icp_id,
            company_name=r["company_name"],
            website_url=r["website_url"],
            domain=r["domain"],
            industry=r["industry"],
            location=r["location"],
            company_size=r["company_size"],
            source_type="csv_upload",
            source_reference=f"CSV: {file.filename or 'leads.csv'} ({r['source_reference']})",
            raw_source_text=r["raw_source_text"],
            is_synthetic=r["is_synthetic"],
        )
        db.add(lead)
        db.flush()
        created.append(lead)

    db.commit()
    for l in created:
        db.refresh(l)

    record_audit_log(
        db,
        current_user.id,
        current_user.email,
        "LEADS_CSV_IMPORTED",
        "lead",
        None,
        {"imported": len(created), "duplicates_skipped": len(skipped_duplicates)},
    )
    return {
        "imported_count": len(created),
        "skipped_duplicates": skipped_duplicates,
        "row_errors": row_errors,
        "leads": [LeadOut.model_validate(l) for l in created],
    }


@router.post("/import-url", response_model=LeadOut, status_code=status.HTTP_201_CREATED)
def import_lead_from_public_url(
    payload: LeadImportURLRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        fetched = fetch_permitted_public_url(payload.website_url)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Failed to fetch public URL: {exc}")

    company_name = payload.company_name.strip() or fetched["title"] or fetched["domain"]
    dup = is_duplicate_lead(db, current_user.id, company_name, fetched["domain"])
    if dup:
        raise HTTPException(
            status_code=409,
            detail=f"Duplicate lead detected for domain '{fetched['domain']}': '{dup.company_name}' (ID #{dup.id}).",
        )

    icp_id = _resolve_icp_id(db, current_user, payload.icp_profile_id)
    lead = Lead(
        user_id=current_user.id,
        icp_profile_id=icp_id,
        company_name=company_name[:250],
        website_url=fetched["final_url"],
        domain=fetched["domain"],
        industry=payload.industry.strip(),
        location=payload.location.strip(),
        source_type="public_url",
        source_reference=f"Public Website: {fetched['final_url']}",
        raw_source_text=fetched["clean_text"],
        is_synthetic=False,
    )
    db.add(lead)
    db.commit()
    db.refresh(lead)
    record_audit_log(db, current_user.id, current_user.email, "LEAD_URL_IMPORTED", "lead", lead.id, {"url": fetched["final_url"]})
    return lead


@router.post("/import-synthetic-demo")
def import_synthetic_demo_leads(
    icp_profile_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    icp_id = _resolve_icp_id(db, current_user, icp_profile_id)
    created: list[Lead] = []
    skipped: list[str] = []
    for item in SYNTHETIC_DEMO_LEADS:
        domain = normalize_domain(item["website_url"])
        dup = is_duplicate_lead(db, current_user.id, item["company_name"], domain)
        if dup:
            skipped.append(item["company_name"])
            continue
        lead = Lead(
            user_id=current_user.id,
            icp_profile_id=icp_id,
            company_name=item["company_name"],
            website_url=item["website_url"],
            domain=domain,
            industry=item["industry"],
            location=item["location"],
            company_size=item["company_size"],
            source_type=item["source_type"],
            source_reference=item["source_reference"],
            raw_source_text=item["raw_source_text"],
            is_synthetic=True,
        )
        db.add(lead)
        db.flush()
        created.append(lead)
    db.commit()
    for l in created:
        db.refresh(l)
    return {
        "imported_count": len(created),
        "skipped_duplicates": skipped,
        "leads": [LeadOut.model_validate(l) for l in created],
    }


@router.get("", response_model=list[LeadOut])
def list_leads(
    icp_profile_id: Optional[int] = None,
    founder_review_status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(Lead).filter(Lead.user_id == current_user.id)
    if icp_profile_id is not None:
        q = q.filter(Lead.icp_profile_id == icp_profile_id)
    if founder_review_status:
        q = q.filter(Lead.founder_review_status == founder_review_status)
    return q.order_by(Lead.latest_score.desc().nullslast(), Lead.created_at.desc()).all()


@router.get("/{lead_id}")
def get_lead_detail(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    research = (
        db.query(CompanyResearch)
        .filter(CompanyResearch.lead_id == lead.id)
        .order_by(CompanyResearch.researched_at.desc())
        .all()
    )
    evidence = (
        db.query(EvidenceRecord)
        .filter(EvidenceRecord.lead_id == lead.id)
        .order_by(EvidenceRecord.created_at.desc())
        .all()
    )
    qualifications = (
        db.query(QualificationResult)
        .filter(QualificationResult.lead_id == lead.id)
        .order_by(QualificationResult.version.desc())
        .all()
    )
    reviews = (
        db.query(FounderReview)
        .filter(FounderReview.lead_id == lead.id)
        .order_by(FounderReview.created_at.desc())
        .all()
    )
    challenges = (
        db.query(DecisionChallenge)
        .filter(DecisionChallenge.lead_id == lead.id)
        .order_by(DecisionChallenge.created_at.desc())
        .all()
    )
    drafts = (
        db.query(OutreachDraft)
        .filter(OutreachDraft.lead_id == lead.id)
        .order_by(OutreachDraft.created_at.desc())
        .all()
    )
    workflows = (
        db.query(WorkflowRun)
        .filter(WorkflowRun.lead_id == lead.id)
        .order_by(WorkflowRun.created_at.desc())
        .all()
    )
    return {
        "lead": LeadOut.model_validate(lead),
        "research": [CompanyResearchOut.model_validate(r) for r in research],
        "evidence_records": [EvidenceRecordOut.model_validate(e) for e in evidence],
        "qualification_history": [QualificationResultOut.model_validate(q) for q in qualifications],
        "founder_reviews": [FounderReviewOut.model_validate(r) for r in reviews],
        "decision_challenges": [DecisionChallengeOut.model_validate(c) for c in challenges],
        "outreach_drafts": [OutreachDraftOut.model_validate(d) for d in drafts],
        "workflow_runs": [WorkflowRunOut.model_validate(w) for w in workflows],
    }


@router.patch("/{lead_id}", response_model=LeadOut)
def update_lead(
    lead_id: int,
    payload: LeadUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    updates: dict = {}
    for field in ("company_name", "website_url", "industry", "location", "company_size", "icp_profile_id"):
        val = getattr(payload, field)
        if val is not None:
            setattr(lead, field, val)
            updates[field] = val
    if payload.website_url is not None:
        lead.domain = normalize_domain(payload.website_url)
    if payload.raw_source_text is not None:
        clean_t, _ = sanitize_and_detect_injections(payload.raw_source_text)
        lead.raw_source_text = clean_t
        updates["raw_source_text_updated"] = True

    db.commit()
    db.refresh(lead)
    record_audit_log(db, current_user.id, current_user.email, "LEAD_UPDATED", "lead", lead.id, updates)
    return lead


@router.delete("/{lead_id}")
def delete_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    db.delete(lead)
    db.commit()
    record_audit_log(db, current_user.id, current_user.email, "LEAD_DELETED", "lead", lead_id)
    return {"deleted": True, "lead_id": lead_id}
