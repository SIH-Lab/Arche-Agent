from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AuditLog, DemoRequest
from app.schemas import DemoRequestCreate, DemoRequestOut

router = APIRouter(prefix="/api/demo-requests", tags=["Demo Requests"])


@router.post("", response_model=DemoRequestOut, status_code=status.HTTP_201_CREATED)
def submit_demo_request(payload: DemoRequestCreate, db: Session = Depends(get_db)):
    """Persist a founder demo inquiry after validating fields, privacy consent, and honeypot."""
    if payload.website_honeypot.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Automated spam submission rejected.",
        )

    record = DemoRequest(
        full_name=payload.full_name.strip(),
        work_email=payload.work_email.strip().lower(),
        company_name=payload.company_name.strip(),
        founder_role=payload.founder_role.strip(),
        industry=payload.industry.strip(),
        product_interest=payload.product_interest.strip(),
        startup_stage=payload.startup_stage.strip(),
        problem_statement=payload.problem_statement.strip(),
        privacy_consent=payload.privacy_consent,
        status="Received",
    )
    db.add(record)
    db.flush()

    db.add(
        AuditLog(
            actor=record.work_email,
            action_type="DemoRequestSubmitted",
            entity_type="demo_request",
            entity_id=record.id,
            details={
                "product_interest": record.product_interest,
                "industry": record.industry,
                "startup_stage": record.startup_stage,
            },
        )
    )
    db.commit()
    db.refresh(record)
    return record
