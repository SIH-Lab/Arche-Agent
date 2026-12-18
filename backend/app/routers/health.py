from fastapi import APIRouter
from app.ai.decider_adapter import PPLXDeciderAdapter
from app.ai.research_adapter import ResearchLLMAdapter
from app.config import settings

router = APIRouter(prefix="/api/health", tags=["Health"])


@router.get("")
def health_check():
    research = ResearchLLMAdapter().check_health()
    decider = PPLXDeciderAdapter().check_status()
    return {
        "status": "ok",
        "app": settings.app_name,
        "demo_mode": settings.demo_mode,
        "research_llm": research,
        "decider_model": decider,
        "free_tier_policy": "zero_paid_credits_no_silent_paid_fallback",
    }
