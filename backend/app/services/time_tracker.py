import statistics
from typing import Any
from sqlalchemy.orm import Session
from app.models import TimeMeasurement


ALLOWED_PROVENANCE = ("Measured", "User-reported", "Estimated")


def record_time_measurement(
    db: Session,
    user_id: int,
    task_name: str,
    manual_total_minutes: float,
    provenance_label: str,
    ai_research_minutes: float = 0.0,
    ai_qualification_minutes: float = 0.0,
    founder_review_minutes: float = 0.0,
    correction_minutes: float = 0.0,
    manual_research_minutes: float = 0.0,
    manual_qualification_minutes: float = 0.0,
    dataset_size: int = 1,
    lead_id: int | None = None,
    workflow_uid: str = "",
    notes: str = "",
) -> TimeMeasurement:
    if provenance_label not in ALLOWED_PROVENANCE:
        raise ValueError(f"provenance_label must be one of {ALLOWED_PROVENANCE}")

    total_elapsed = round(
        ai_research_minutes + ai_qualification_minutes + founder_review_minutes + correction_minutes,
        4,
    )
    time_saved = round(manual_total_minutes - total_elapsed, 4)
    saving_pct = round((time_saved / manual_total_minutes) * 100.0, 2) if manual_total_minutes > 0 else 0.0

    row = TimeMeasurement(
        user_id=user_id,
        lead_id=lead_id,
        workflow_uid=workflow_uid,
        task_name=task_name,
        dataset_size=dataset_size,
        manual_research_minutes=round(manual_research_minutes, 4),
        manual_qualification_minutes=round(manual_qualification_minutes, 4),
        manual_total_minutes=round(manual_total_minutes, 4),
        ai_research_minutes=round(ai_research_minutes, 4),
        ai_qualification_minutes=round(ai_qualification_minutes, 4),
        founder_review_minutes=round(founder_review_minutes, 4),
        correction_minutes=round(correction_minutes, 4),
        total_elapsed_minutes=total_elapsed,
        time_saved_minutes=time_saved,
        saving_percentage=saving_pct,
        provenance_label=provenance_label,
        notes=notes,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def summarize_time_measurements(rows: list[TimeMeasurement]) -> dict[str, Any]:
    total_manual = round(sum(r.manual_total_minutes for r in rows), 2)
    total_elapsed = round(sum(r.total_elapsed_minutes for r in rows), 2)
    total_saved = round(sum(r.time_saved_minutes for r in rows), 2)
    avg_pct = round((total_saved / total_manual) * 100.0, 1) if total_manual > 0 else 0.0

    saved_vals = [r.time_saved_minutes for r in rows]
    pct_vals = [r.saving_percentage for r in rows]

    return {
        "total_entries": len(rows),
        "total_leads_benchmarked": sum(r.dataset_size for r in rows),
        "total_manual_minutes": total_manual,
        "total_elapsed_minutes": total_elapsed,
        "total_time_saved_minutes": total_saved,
        "average_saving_percentage": avg_pct,
        "median_time_saved_minutes": round(statistics.median(saved_vals), 2) if saved_vals else 0.0,
        "median_saving_percentage": round(statistics.median(pct_vals), 1) if pct_vals else 0.0,
        "measured_count": sum(1 for r in rows if r.provenance_label == "Measured"),
        "user_reported_count": sum(1 for r in rows if r.provenance_label == "User-reported"),
        "estimated_count": sum(1 for r in rows if r.provenance_label == "Estimated"),
        "methodology_note": (
            "Total Elapsed = AI Research (perf_counter) + AI Qualification (perf_counter) + Founder Review + Correction. "
            "Measured, User-reported, and Estimated rows are tracked separately."
        ),
    }
