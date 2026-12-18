import os
import secrets
from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parent.parent


def _resolve_secret_key() -> str:
    env_key = os.getenv("SECRET_KEY", "").strip()
    if env_key:
        return env_key
    data_dir = BASE_DIR / "data"
    os.makedirs(data_dir, exist_ok=True)
    key_file = data_dir / ".jwt_secret"
    if key_file.exists():
        stored = key_file.read_text(encoding="utf-8").strip()
        if stored:
            return stored
    generated = secrets.token_urlsafe(48)
    key_file.write_text(generated, encoding="utf-8")
    try:
        os.chmod(key_file, 0o600)
    except OSError:
        pass
    return generated


class Settings(BaseSettings):
    app_name: str = "Arche Lead Intelligence"
    app_env: str = "development"
    secret_key: str = _resolve_secret_key()
    demo_mode: bool = True

    database_url: str = f"sqlite:///{BASE_DIR / 'data' / 'arche_lead_intel.db'}"
    upload_dir: str = str(BASE_DIR / "uploads")

    # A. Research LLM Configuration (Local Open-Weight Ollama)
    research_provider: str = "ollama"
    ollama_base_url: str = "http://localhost:11434"
    ollama_model: str = "qwen3:8b"

    # B. Decision Model Configuration (OpenRouter Decisions API - Free Tier)
    decider_provider: str = "openrouter_decisions"
    openrouter_base_url: str = "https://openrouter.ai/api/v1"
    openrouter_api_key: str = ""
    openrouter_decider_model: str = "perplexity/pplx-decider-flash-v1.3:free"
    openrouter_http_referer: str = "http://localhost:3000"
    openrouter_app_title: str = "Arche Lead Intelligence"

    # Explicit local fallback (disabled by default; never silently switches to paid models)
    decider_allow_explicit_local_fallback: bool = False
    decider_local_fallback_model: str = "mistral:7b-instruct"

    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR.parent / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()

os.makedirs(BASE_DIR / "data", exist_ok=True)
os.makedirs(settings.upload_dir, exist_ok=True)
