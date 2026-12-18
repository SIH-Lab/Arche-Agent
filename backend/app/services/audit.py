from typing import Any
from sqlalchemy.orm import Session
from app.models import AuditLog


def record_audit_log(
    db: Session,
    user_id: int | None,
    actor: str,
    action_type: str,
    entity_type: str,
    entity_id: int | None = None,
    details: dict[str, Any] | None = None,
) -> AuditLog:
    entry = AuditLog(
        user_id=user_id,
        actor=actor,
        action_type=action_type,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details or {},
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry
