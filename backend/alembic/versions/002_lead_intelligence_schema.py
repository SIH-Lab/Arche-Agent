"""Arche Lead Intelligence 14-table schema

Revision ID: 002_lead_intelligence
Revises:
Create Date: 2026-12-18
"""
from alembic import op
from app.database import Base
import app.models  # noqa: F401

revision = "002_lead_intelligence"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind=bind)


def downgrade() -> None:
    bind = op.get_bind()
    Base.metadata.drop_all(bind=bind)
