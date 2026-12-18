from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.ai.decider_adapter import DeciderProviderError
from app.ai.orchestrator import LeadOrchestrator
from app.ai.research_adapter import ResearchRuntimeUnavailableError
from app.auth import get_current_user
from app.database import get_db
from app.models import ICPProfile, User, WorkflowRun
from app.routers.leads import get_owned_lead
from app.schemas import (
    CompanyResearchOut,
    EvidenceRecordOut,
    QualificationResultOut,
    WorkflowRunOut,
)

router = APIRouter(prefix="/api/workflows", tags=["Multi-Agent Orchestration"])


class RunPipelineRequest(BaseModel):
    icp_profile_id: Optional[int] = None
    allow_local_fallback: Optional[bool] = None
    force_research: bool = False


def _resolve_icp(db: Session, user: User, lead_icp_id: Optional[int], req_icp_id: Optional[int]) -> ICPProfile:
    target_id = req_icp_id or lead_icp_id
    if target_id:
        icp = db.query(ICPProfile).filter(ICPProfile.id == target_id, ICPProfile.user_id == user.id).first()
        if icp:
            return icp
    first = (
        db.query(ICPProfile)
        .filter(ICPProfile.user_id == user.id)
        .order_by(ICPProfile.created_at.desc())
        .first()
    )
    if not first:
        raise HTTPException(status_code=400, detail="Create an ICP profile before running lead qualification.")
    return first


@router.post("/leads/{lead_id}/run")
def run_lead_workflow(
    lead_id: int,
    payload: RunPipelineRequest = RunPipelineRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    icp = _resolve_icp(db, current_user, lead.icp_profile_id, payload.icp_profile_id)
    if lead.icp_profile_id != icp.id:
        lead.icp_profile_id = icp.id
        db.commit()

    orchestrator = LeadOrchestrator(db)
    try:
        res = orchestrator.run_lead_pipeline(
            lead=lead,
            icp=icp,
            user=current_user,
            allow_local_fallback=payload.allow_local_fallback,
            force_research=payload.force_research,
        )
    except ResearchRuntimeUnavailableError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except DeciderProviderError as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Lead pipeline failed: {exc}")

    return {
        "workflow": WorkflowRunOut.model_validate(res["workflow"]),
        "research": CompanyResearchOut.model_validate(res["research"]),
        "evidence_records": [EvidenceRecordOut.model_validate(e) for e in res["evidence_records"]],
        "qualification": QualificationResultOut.model_validate(res["qualification"]),
    }


@router.post("/leads/{lead_id}/retry/{workflow_uid}")
def retry_lead_workflow(
    lead_id: int,
    workflow_uid: str,
    payload: RunPipelineRequest = RunPipelineRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    lead = get_owned_lead(db, lead_id, current_user)
    wf = (
        db.query(WorkflowRun)
        .filter(
            WorkflowRun.workflow_uid == workflow_uid,
            WorkflowRun.lead_id == lead.id,
            WorkflowRun.user_id == current_user.id,
        )
        .first()
    )
    if not wf:
        raise HTTPException(status_code=404, detail="Workflow run not found")

    icp = _resolve_icp(db, current_user, wf.icp_profile_id or lead.icp_profile_id, payload.icp_profile_id)
    orchestrator = LeadOrchestrator(db)
    try:
        res = orchestrator.run_lead_pipeline(
            lead=lead,
            icp=icp,
            user=current_user,
            allow_local_fallback=payload.allow_local_fallback,
            resume_workflow_uid=workflow_uid,
        )
    except (ResearchRuntimeUnavailableError, DeciderProviderError) as exc:
        raise HTTPException(status_code=503, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Workflow retry failed: {exc}")

    return {
        "workflow": WorkflowRunOut.model_validate(res["workflow"]),
        "research": CompanyResearchOut.model_validate(res["research"]),
        "evidence_records": [EvidenceRecordOut.model_validate(e) for e in res["evidence_records"]],
        "qualification": QualificationResultOut.model_validate(res["qualification"]),
    }


@router.get("/leads/{lead_id}", response_model=list[WorkflowRunOut])
def list_lead_workflows(
    lead_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    get_owned_lead(db, lead_id, current_user)
    return (
        db.query(WorkflowRun)
        .filter(WorkflowRun.lead_id == lead_id, WorkflowRun.user_id == current_user.id)
        .order_by(WorkflowRun.created_at.desc())
        .all()
    )
