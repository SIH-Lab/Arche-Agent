from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.migrations import run_sqlite_column_migrations
from app.routers import (
    analytics,
    auth,
    demo_requests,
    health,
    icp,
    leads,
    outreach,
    reports,
    reviews,
    time_saved,
    workflows,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    run_sqlite_column_migrations(engine)
    yield


app = FastAPI(
    title=settings.app_name,
    description="Arche Lead Intelligence — An Evidence-Driven AI Agent for B2B Lead Discovery and Qualification.",
    version="3.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(icp.router)
app.include_router(leads.router)
app.include_router(workflows.router)
app.include_router(reviews.router)
app.include_router(outreach.router)
app.include_router(analytics.router)
app.include_router(time_saved.router)
app.include_router(reports.router)
app.include_router(demo_requests.router)
