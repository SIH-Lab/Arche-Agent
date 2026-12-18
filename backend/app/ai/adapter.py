import json
import re
import time
from typing import Any, Optional, Type, TypeVar

import httpx
from pydantic import BaseModel

from app.config import settings

T = TypeVar("T", bound=BaseModel)


class AIRuntimeUnavailableError(RuntimeError):
    """Raised when the configured local Ollama runtime or required model is unavailable."""


def _extract_json_block(text: str) -> str:
    text = text.strip()
    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fence_match:
        return fence_match.group(1).strip()
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        return text[start : end + 1]
    return text


class ModelAdapter:
    """
    Strict Equal-Access Local AI Adapter.
    Enforces single local provider (Ollama) and configured open-weight model
    with zero cloud fallbacks and zero silent model substitution.
    """

    def __init__(
        self,
        provider: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.provider = (provider or settings.ai_provider).strip().lower()
        self.model = (model or settings.ollama_model).strip()

    def check_ollama_health(self) -> dict[str, Any]:
        if self.provider != "ollama":
            return {
                "available": False,
                "configured_model": self.model,
                "configured_model_installed": False,
                "models": [],
                "base_url": settings.ollama_base_url,
                "error": f"Unsupported AI_PROVIDER='{self.provider}'. Strict competition mode permits 'ollama' only.",
            }
        try:
            with httpx.Client(timeout=3.0) as client:
                resp = client.get(f"{settings.ollama_base_url}/api/tags")
                resp.raise_for_status()
                data = resp.json()
                models = [m.get("name") for m in data.get("models", []) if m.get("name")]
                installed = self.model in models
                return {
                    "available": True,
                    "configured_model": self.model,
                    "configured_model_installed": installed,
                    "models": models,
                    "base_url": settings.ollama_base_url,
                    "error": (
                        None
                        if installed
                        else f"Configured model '{self.model}' is not installed in Ollama."
                    ),
                }
        except Exception as exc:
            return {
                "available": False,
                "configured_model": self.model,
                "configured_model_installed": False,
                "models": [],
                "base_url": settings.ollama_base_url,
                "error": str(exc),
            }

    def _call_ollama(self, system_prompt: str, user_prompt: str, model_name: str) -> tuple[str, dict[str, int]]:
        payload = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "format": "json",
            "stream": False,
            "options": {
                "temperature": 0.15,
                "num_predict": 2400,
            },
        }
        with httpx.Client(timeout=180.0) as client:
            resp = client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            resp.raise_for_status()
            data = resp.json()
            prompt_tokens = int(data.get("prompt_eval_count") or 0)
            completion_tokens = int(data.get("eval_count") or 0)
            usage = {
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": prompt_tokens + completion_tokens,
            }
            return data.get("message", {}).get("content", ""), usage

    def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema_cls: Type[T],
    ) -> tuple[T, str, float, dict[str, int]]:
        """
        Execute local Ollama inference and validate output against `schema_cls`.
        Never performs cloud fallback or silent model substitution.
        Returns (validated_model, model_used, duration_seconds, token_usage).
        """
        if self.provider != "ollama":
            raise AIRuntimeUnavailableError(
                f"Strict Equal-Access AI Policy violation: AI_PROVIDER='{self.provider}' is not permitted. Set AI_PROVIDER=ollama."
            )

        health = self.check_ollama_health()
        if not health["available"]:
            raise AIRuntimeUnavailableError(
                f"Local Ollama server is unreachable at {settings.ollama_base_url}. Start it with `ollama serve`."
            )

        available_models: list[str] = health["models"]
        if self.model not in available_models:
            raise AIRuntimeUnavailableError(
                f"Configured local model '{self.model}' is not installed in Ollama (no silent substitution allowed). "
                f"Run `ollama pull {self.model}`."
            )

        t0 = time.perf_counter()
        raw_text, token_usage = self._call_ollama(system_prompt, user_prompt, self.model)
        duration = round(time.perf_counter() - t0, 3)

        json_str = _extract_json_block(raw_text)
        try:
            parsed = json.loads(json_str)
            validated = schema_cls.model_validate(parsed)
        except Exception as exc:
            raise ValueError(f"Model output failed schema validation: {exc}\nRaw: {raw_text[:400]}")

        model_used = f"ollama:{self.model}"
        return validated, model_used, duration, token_usage
