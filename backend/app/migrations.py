from sqlalchemy.engine import Engine


def run_sqlite_column_migrations(engine: Engine) -> None:
    """
    Create any missing tables cleanly via SQLAlchemy Base metadata.
    Schema evolution is tracked via Alembic revisions under backend/alembic/versions/.
    """
    from app.database import Base
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=engine)
