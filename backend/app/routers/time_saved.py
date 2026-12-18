from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import TimeMeasurement, User
from app.schemas import TimeMeasurementCreate, TimeMeasurementOut
from app.services.time_tracker import record_time_measurement, summarize_time_measurements

router = APIRouter(prefix="/api/time-saved", tags=["Time Saved"])


@router.post("", response_model=TimeMeasurementOut)
def create_time_measurement(
    payload: TimeMeasurementCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        return record_time_measurement(
            db=db,
            user_id=current_user.id,
            lead_id=payload.lead_id,
            workflow_uid=payload.workflow_uid,
            task_name=payload.task_name,
            dataset_size=payload.dataset_size,
            manual_research_minutes=payload.manual_research_minutes,
            manual_qualification_minutes=payload.manual_qualification_minutes,
            manual_total_minutes=payload.manual_total_minutes,
            ai_research_minutes=payload.ai_research_minutes,
            ai_qualification_minutes=payload.ai_qualification_minutes,
            founder_review_minutes=payload.founder_review_minutes,
            correction_minutes=payload.correction_minutes,
            provenance_label=payload.provenance_label,
            notes=payload.notes,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.get("")
def get_time_saved_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(TimeMeasurement)
        .filter(TimeMeasurement.user_id == current_user.id)
        .order_by(TimeMeasurement.created_at.desc())
        .all()
    )
    summary = summarize_time_measurements(rows)
    return {
        **summary,
        "measurements": [TimeMeasurementOut.model_validate(r) for r in rows],
    }
