import json
import re
import time
from typing import Any, Optional, Type, TypeVar

import httpx
from pydantic import BaseModel

from app.config import settings

T = TypeVar("T", bound=BaseModel)


class ResearchRuntimeUnavailableError(RuntimeError):
    """Raised when the configured local Research LLM runtime is unreachable or model is missing."""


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


class ResearchLLMAdapter:
    """
    Isolated Research LLM Adapter using local open-weight models via Ollama.
    Handles company attribute extraction, research summarization, and grounded outreach drafting.
    Never performs paid cloud calls or silent model substitution.
    """

    def __init__(
        self,
        provider: Optional[str] = None,
        model: Optional[str] = None,
    ):
        self.provider = (provider or settings.research_provider).strip().lower()
        self.model = (model or settings.ollama_model).strip()

    def check_health(self) -> dict[str, Any]:
        if self.provider != "ollama":
            return {
                "available": False,
                "provider": self.provider,
                "configured_model": self.model,
                "configured_model_installed": False,
                "models": [],
                "base_url": settings.ollama_base_url,
                "error": f"Unsupported RESEARCH_PROVIDER='{self.provider}'. Only local 'ollama' is allowed.",
            }
        try:
            with httpx.Client(timeout=3.0) as client:
                resp = client.get(f"{settings.ollama_base_url}/api/tags")
                resp.raise_for_status()
                models = [m.get("name") for m in resp.json().get("models", []) if m.get("name")]
                installed = self.model in models
                return {
                    "available": True,
                    "provider": "ollama",
                    "configured_model": self.model,
                    "configured_model_installed": installed,
                    "models": models,
                    "base_url": settings.ollama_base_url,
                    "error": None if installed else f"Model '{self.model}' not installed. Run `ollama pull {self.model}`.",
                }
        except Exception as exc:
            return {
                "available": False,
                "provider": "ollama",
                "configured_model": self.model,
                "configured_model_installed": False,
                "models": [],
                "base_url": settings.ollama_base_url,
                "error": str(exc),
            }

    def _call_ollama(self, system_prompt: str, user_prompt: str, model_name: str) -> tuple[str, dict[str, int]]:
        payload: dict[str, Any] = {
            "model": model_name,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "format": "json",
            "stream": False,
            "options": {
                "temperature": 0.15,
                "num_predict": 2200,
            },
        }
        # Disable extended thinking tokens on Qwen3 models so JSON returns rapidly and cleanly
        if model_name.startswith("qwen3"):
            payload["think"] = False

        with httpx.Client(timeout=180.0) as client:
            resp = client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
            resp.raise_for_status()
            data = resp.json()
            prompt_tokens = int(data.get("prompt_eval_count") or 0)
            completion_tokens = int(data.get("eval_count") or 0)
            return data.get("message", {}).get("content", ""), {
                "prompt_tokens": prompt_tokens,
                "completion_tokens": completion_tokens,
                "total_tokens": prompt_tokens + completion_tokens,
            }

    def generate_structured(
        self,
        system_prompt: str,
        user_prompt: str,
        schema_cls: Type[T],
    ) -> tuple[T, str, float, dict[str, int]]:
        if self.provider != "ollama":
            raise ResearchRuntimeUnavailableError(
                f"Research provider '{self.provider}' is not permitted under free/local policy. Use 'ollama'."
            )
        health = self.check_health()
        if not health["available"]:
            raise ResearchRuntimeUnavailableError(
                f"Local Ollama unreachable at {settings.ollama_base_url}. Run `ollama serve`."
            )
        if not health["configured_model_installed"]:
            raise ResearchRuntimeUnavailableError(
                f"Configured Research LLM '{self.model}' is not installed in Ollama (no silent substitution). "
                f"Run `ollama pull {self.model}`."
            )

        t0 = time.perf_counter()
        raw_text, usage = self._call_ollama(system_prompt, user_prompt, self.model)
        duration = round(time.perf_counter() - t0, 3)

        json_str = _extract_json_block(raw_text)
        try:
            parsed = json.loads(json_str)
            validated = schema_cls.model_validate(parsed)
        except Exception as exc:
            raise ValueError(f"Research LLM output failed Pydantic validation: {exc}\nRaw: {raw_text[:400]}")

        return validated, f"ollama:{self.model}", duration, usage
