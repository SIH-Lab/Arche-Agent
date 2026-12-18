from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.orchestrator import LeadOrchestrator
from app.ai.research_adapter import ResearchRuntimeUnavailableError
from app.auth import get_current_user
from app.database import get_db
from app.models import ICPProfile, OutreachDraft, User
from app.routers.leads import get_owned_lead
from app.schemas import OutreachDecisionRequest, OutreachDraftOut
from app.services.audit import record_audit_log

router = APIRouter(prefix="/api/outreach", tags=["Outreach Workspace"])


@router.post("/leads/{lead_id}/generate", response_model=OutreachDraftOut)
def generate_outreach_for_lead(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    if lead.founder_review_status != "Approved":
        raise HTTPException(
            status_code=400,
            detail=(
                f"Human approval gate: Lead '{lead.company_name}' status is '{lead.founder_review_status}'. "
                "Only Founder-Approved leads can enter the outreach drafting workflow."
            ),
        )

    icp = None
    if lead.icp_profile_id:
        icp = db.query(ICPProfile).filter(ICPProfile.id == lead.icp_profile_id, ICPProfile.user_id == current_user.id).first()
    if not icp:
        icp = db.query(ICPProfile).filter(ICPProfile.user_id == current_user.id).order_by(ICPProfile.created_at.desc()).first()
    if not icp:
        raise HTTPException(status_code=400, detail="ICP profile required to generate outreach.")

    orchestrator = LeadOrchestrator(db)
    try:
        draft = orchestrator.generate_outreach_draft(lead, icp, current_user)
    except PermissionError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except ResearchRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Outreach drafting failed: {exc}")

    lead.workflow_stage = "Outreach Ready"
    db.commit()
    record_audit_log(db, current_user.id, current_user.email, "OUTREACH_DRAFT_GENERATED", "outreach_draft", draft.id, {"lead_id": lead.id})
    return draft


@router.get("", response_model=list[OutreachDraftOut])
def list_all_outreach_drafts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(OutreachDraft)
        .filter(OutreachDraft.user_id == current_user.id)
        .order_by(OutreachDraft.created_at.desc())
        .all()
    )


@router.get("/leads/{lead_id}", response_model=list[OutreachDraftOut])
def list_lead_outreach_drafts(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_lead(db, lead_id, current_user)
    return (
        db.query(OutreachDraft)
        .filter(OutreachDraft.lead_id == lead_id, OutreachDraft.user_id == current_user.id)
        .order_by(OutreachDraft.created_at.desc())
        .all()
    )


@router.post("/{draft_id}/decision", response_model=OutreachDraftOut)
def decide_outreach_draft(
    draft_id: int,
    payload: OutreachDecisionRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    draft = (
        db.query(OutreachDraft)
        .filter(OutreachDraft.id == draft_id, OutreachDraft.user_id == current_user.id)
        .first()
    )
    if not draft:
        raise HTTPException(status_code=404, detail="Outreach draft not found")

    if payload.email_subject is not None:
        draft.email_subject = payload.email_subject
    if payload.email_body is not None:
        draft.email_body = payload.email_body
    if payload.linkedin_message is not None:
        draft.linkedin_message = payload.linkedin_message
    if payload.suggested_cta is not None:
        draft.suggested_cta = payload.suggested_cta

    if payload.action == "Approve":
        draft.founder_approval_status = "Approved"
        draft.approved_by_name = current_user.full_name
        draft.approved_at = datetime.now(timezone.utc)
    elif payload.action == "Reject":
        draft.founder_approval_status = "Rejected"
    else:
        draft.founder_approval_status = "Edited"

    draft.auto_send_enabled = False  # Permanently disabled
    db.commit()
    db.refresh(draft)
    record_audit_log(
        db,
        current_user.id,
        current_user.email,
        f"OUTREACH_DRAFT_{payload.action.upper()}",
        "outreach_draft",
        draft.id,
    )
    return draft


@router.post("/{draft_id}/send")
def block_automated_send(
    draft_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    draft = (
        db.query(OutreachDraft)
        .filter(OutreachDraft.id == draft_id, OutreachDraft.user_id == current_user.id)
        .first()
    )
    if not draft:
        raise HTTPException(status_code=404, detail="Outreach draft not found")
    raise HTTPException(
        status_code=403,
        detail=(
            "Automated sending is disabled by Arche Lead Intelligence policy. "
            "No external outreach may be sent automatically; copy the approved draft manually."
        ),
    )
