import json
import time
from typing import Any, Optional

import httpx
from pydantic import BaseModel

from app.ai.research_adapter import ResearchLLMAdapter
from app.config import settings


class DeciderProviderError(RuntimeError):
    """Raised when the OpenRouter PPLX-Decider endpoint is unconfigured, unreachable, or returns an error."""


class LocalFallbackDeciderResponse(BaseModel):
    icp_match: str  # Supported | Partially supported | Unsupported | Unknown
    evidence_sufficiency: str  # Sufficient | Insufficient | Conflicting
    lead_category: str
    contradictions: list[str] = []
    missing_information: list[str] = []
    rationale: str = ""
    recommended_next_action: str = ""
    criteria_assessments: dict[str, dict[str, Any]] = {}


class PPLXDeciderAdapter:
    """
    Dedicated OpenRouter Decisions API provider adapter for:
      Model: perplexity/pplx-decider-flash-v1.3:free
      Endpoint: POST https://openrouter.ai/api/v1/decisions

    Uses the verified OpenRouter Decisions API contract (`state` + typed `questions`
    returning `answers` with `noul`/`choice`/`score` probabilities and `usage`).
    Never silently switches to a paid model. Supports retries on transient HTTP errors
    and optional explicitly-enabled local Ollama fallback.
    """

    TRANSIENT_STATUS_CODES = {429, 502, 503, 504, 524, 529}

    def __init__(
        self,
        api_key: Optional[str] = None,
        model: Optional[str] = None,
        base_url: Optional[str] = None,
    ):
        self.api_key = (api_key if api_key is not None else settings.openrouter_api_key).strip()
        self.model = (model or settings.openrouter_decider_model).strip()
        self.base_url = (base_url or settings.openrouter_base_url).rstrip("/")

    def check_status(self) -> dict[str, Any]:
        return {
            "provider": "openrouter_decisions",
            "endpoint": f"{self.base_url}/decisions",
            "model": self.model,
            "api_key_configured": bool(self.api_key),
            "explicit_local_fallback_enabled": settings.decider_allow_explicit_local_fallback,
            "local_fallback_model": settings.decider_local_fallback_model,
            "access_tier": "free ($0 prompt / $0 completion via :free tier)",
            "is_open_weight": False,
        }

    def _build_decisions_payload(
        self,
        icp_profile: dict[str, Any],
        research_profile: dict[str, Any],
        criteria: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """
        Build verified OpenRouter Decisions API request payload:
        { "model": ..., "state": ..., "questions": { key: { type, instructions, criteria? } } }
        """
        state_obj = {
            "icp": icp_profile,
            "company_research": research_profile,
            "guardrail": (
                "Evaluate ONLY from facts present in company_research. "
                "If evidence is absent, select 'unknown'—never assume absent info is negative."
            ),
        }

        questions: dict[str, Any] = {
            "icp_match_decision": {
                "type": "choice",
                "instructions": "Does this company match the ICP based strictly on verified company_research?",
                "criteria": {
                    "Supported": "Direct evidence satisfies core ICP requirements without exclusion triggers.",
                    "Partially supported": "Some ICP criteria match, while others are unconfirmed or partially matched.",
                    "Unsupported": "Verified evidence contradicts ICP requirements or triggers an exclusion rule.",
                    "Unknown": "Insufficient company information in state to determine ICP fit.",
                },
            },
            "evidence_sufficiency": {
                "type": "choice",
                "instructions": "Is the available evidence sufficient to make a confident lead qualification recommendation?",
                "criteria": {
                    "Sufficient": "Key criteria (industry, geography, product relevance, size or signals) have explicit evidence.",
                    "Insufficient": "Critical qualification fields are Not found or unverified.",
                    "Conflicting": "Sources contain contradictory claims about size, location, or capabilities.",
                },
            },
            "lead_category": {
                "type": "choice",
                "instructions": "Classify the lead into the closest qualification category.",
                "criteria": {
                    "Priority Target": "Strong evidence alignment with ICP problem, segment, and buying signals.",
                    "Needs Discovery": "Promising fit signals, but key evidence gaps remain for founder review.",
                    "Low Priority": "Weak fit or insufficient alignment with target customer profile.",
                    "Disqualified": "Verified mismatch or explicit exclusion criteria triggered.",
                },
            },
            "has_contradictions": {
                "type": "noul",
                "instructions": "Do the company research facts contain any internal contradictions or conflicting claims?",
            },
        }

        # Add a typed choice (evidence status) + ordered score rubric question per ICP criterion
        for crit in criteria:
            key = crit["criterion_key"]
            label = crit["label"]
            desc = crit.get("description", label)

            questions[f"{key}__status"] = {
                "type": "choice",
                "instructions": f"Evaluate evidence status for ICP criterion '{label}' ({desc}). Use 'Unknown' if not found.",
                "criteria": {
                    "Supported": f"Explicit evidence confirms {label} matches the ICP.",
                    "Partially supported": f"Partial or indirect evidence suggests {label} may fit.",
                    "Unsupported": f"Explicit evidence shows {label} does not match the ICP.",
                    "Unknown": f"No evidence found in company_research for {label}.",
                },
            }
            questions[f"{key}__fit"] = {
                "type": "score",
                "instructions": f"Rate alignment for '{label}' ({desc}) when evidence exists.",
                "criteria": [
                    "0 - Clear mismatch or contradicted by evidence",
                    "1 - Weak or tangential alignment",
                    "2 - Moderate / partial alignment",
                    "3 - Strong, direct alignment with ICP requirement",
                ],
            }

        return {
            "model": self.model,
            "state": json.dumps(state_obj, ensure_ascii=False),
            "questions": questions,
        }

    def _call_openrouter_decisions(
        self,
        payload: dict[str, Any],
        max_retries: int = 2,
    ) -> tuple[dict[str, Any], float]:
        if not self.api_key:
            raise DeciderProviderError(
                "OPENROUTER_API_KEY is not configured. Add a free OpenRouter API key to `.env` to call "
                f"`{self.model}` via `{self.base_url}/decisions`, or explicitly enable local fallback."
            )
        if ":free" not in self.model:
            raise DeciderProviderError(
                f"Equal-Access Policy block: Decision model '{self.model}' is not a ':free' endpoint. "
                "Silent switching to paid models is prohibited."
            )

        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": settings.openrouter_http_referer,
            "X-Title": settings.openrouter_app_title,
        }

        last_err = ""
        t0 = time.perf_counter()
        for attempt in range(max_retries + 1):
            try:
                with httpx.Client(timeout=60.0) as client:
                    resp = client.post(f"{self.base_url}/decisions", headers=headers, json=payload)
                if resp.status_code == 200:
                    duration = round(time.perf_counter() - t0, 3)
                    return resp.json(), duration
                if resp.status_code in self.TRANSIENT_STATUS_CODES and attempt < max_retries:
                    time.sleep(1.0 * (attempt + 1))
                    continue
                last_err = f"OpenRouter Decisions API returned HTTP {resp.status_code}: {resp.text[:300]}"
                break
            except httpx.RequestError as exc:
                last_err = f"OpenRouter network error: {exc}"
                if attempt < max_retries:
                    time.sleep(1.0 * (attempt + 1))
                    continue
                break

        raise DeciderProviderError(last_err or "OpenRouter Decisions API failed.")

    @staticmethod
    def parse_decisions_response(
        raw_resp: dict[str, Any],
        criteria: list[dict[str, Any]],
        research_profile: dict[str, Any],
    ) -> dict[str, Any]:
        """Convert verified OpenRouter Decisions API response into normalized qualification structure."""
        answers = raw_resp.get("answers") or {}
        usage = raw_resp.get("usage") or {}

        def _get_choice(key: str, default: str) -> tuple[str, Optional[float]]:
            ans = answers.get(key) or {}
            if ans.get("type") == "choice" and ans.get("choice"):
                return str(ans["choice"]), ans.get("confidence")
            return default, ans.get("confidence")

        icp_match, _ = _get_choice("icp_match_decision", "Unknown")
        sufficiency, _ = _get_choice("evidence_sufficiency", "Insufficient")
        lead_category, _ = _get_choice("lead_category", "Needs Discovery")

        noul_ans = answers.get("has_contradictions") or {}
        has_contradiction_prob = float(noul_ans.get("noul") or 0.0)
        contradictions: list[str] = []
        if has_contradiction_prob >= 0.65:
            contradictions.append(
                f"PPLX-Decider flagged potential research contradiction (p={has_contradiction_prob:.2f})."
            )

        criteria_results: dict[str, dict[str, Any]] = {}
        missing_info: list[str] = list(research_profile.get("missing_fields") or [])

        for crit in criteria:
            key = crit["criterion_key"]
            status_val, status_conf = _get_choice(f"{key}__status", "Unknown")
            score_ans = answers.get(f"{key}__fit") or {}

            # OpenRouter `score` returns expected score in [0, len(criteria)-1] (here 0..3)
            raw_score: Optional[float] = None
            if status_val == "Unknown":
                # Unknown information must NOT automatically become a negative 0 score!
                raw_score = None
                if f"Missing verified evidence for {crit['label']}" not in missing_info:
                    missing_info.append(f"Missing verified evidence for {crit['label']}")
            elif score_ans.get("type") == "score" and score_ans.get("score") is not None:
                # Map 0..3 expected score linearly to 0..100
                raw_score = round(max(0.0, min(100.0, (float(score_ans["score"]) / 3.0) * 100.0)), 1)
            else:
                # Fallback deterministic mapping from status when score answer refused/omitted
                raw_score = {"Supported": 90.0, "Partially supported": 60.0, "Unsupported": 15.0}.get(status_val)

            criteria_results[key] = {
                "evidence_status": status_val,
                "raw_score": raw_score,
                "confidence": score_ans.get("confidence") or status_conf,
                "explanation": (
                    f"PPLX-Decider status='{status_val}'"
                    + (f" (confidence {float(status_conf):.2f})" if status_conf is not None else "")
                ),
            }

        input_tokens = int(usage.get("input_tokens") or 0)
        output_tokens = int(usage.get("output_tokens") or 0)
        return {
            "provider": "openrouter_decisions",
            "model_used": raw_resp.get("model", settings.openrouter_decider_model),
            "icp_match_decision": icp_match,
            "evidence_sufficiency": sufficiency,
            "lead_category": lead_category,
            "contradictions": contradictions,
            "missing_information": missing_info,
            "criteria_assessments": criteria_results,
            "rationale": (
                f"Evaluated via OpenRouter Decisions API ({raw_resp.get('model', settings.openrouter_decider_model)}): "
                f"ICP match={icp_match}, Sufficiency={sufficiency}, Category={lead_category}."
            ),
            "recommended_next_action": (
                "Founder Review & Approval" if sufficiency == "Sufficient" else "Request Additional Research"
            ),
            "raw_response": raw_resp,
            "token_usage": {
                "prompt_tokens": input_tokens,
                "completion_tokens": output_tokens,
                "total_tokens": input_tokens + output_tokens,
                "cost": float(usage.get("cost") or 0.0),
            },
        }

    def _evaluate_via_explicit_local_fallback(
        self,
        icp_profile: dict[str, Any],
        research_profile: dict[str, Any],
        criteria: list[dict[str, Any]],
        challenge_context: str = "",
    ) -> tuple[dict[str, Any], float]:
        system_prompt = (
            "You are Arche's Explicit Local Decision Fallback (Ollama). Evaluate ONLY from the supplied company_research. "
            "Never invent facts. Mark missing fields as 'Unknown' with raw_score: null. "
            "Return JSON with exact keys: icp_match ('Supported'|'Partially supported'|'Unsupported'|'Unknown'), "
            "evidence_sufficiency ('Sufficient'|'Insufficient'|'Conflicting'), lead_category, contradictions (list), "
            "missing_information (list), rationale, recommended_next_action, and criteria_assessments "
            "(object keyed by criterion_key, each with evidence_status, raw_score (0-100 or null if Unknown), explanation)."
        )
        user_prompt = json.dumps(
            {
                "icp": icp_profile,
                "company_research": research_profile,
                "criteria": criteria,
                "founder_challenge": challenge_context,
            },
            ensure_ascii=False,
        )
        adapter = ResearchLLMAdapter(provider="ollama", model=settings.decider_local_fallback_model)
        validated, model_used, duration, usage = adapter.generate_structured(
            system_prompt, user_prompt, LocalFallbackDeciderResponse
        )

        normalized_crit: dict[str, dict[str, Any]] = {}
        missing = list(validated.missing_information)
        for crit in criteria:
            key = crit["criterion_key"]
            entry = validated.criteria_assessments.get(key) or {}
            status_val = entry.get("evidence_status", "Unknown")
            if status_val not in ("Supported", "Partially supported", "Unsupported", "Unknown"):
                status_val = "Unknown"
            raw_s = entry.get("raw_score")
            if status_val == "Unknown":
                raw_s = None
                if f"Missing verified evidence for {crit['label']}" not in missing:
                    missing.append(f"Missing verified evidence for {crit['label']}")
            elif raw_s is not None:
                raw_s = round(max(0.0, min(100.0, float(raw_s))), 1)

            normalized_crit[key] = {
                "evidence_status": status_val,
                "raw_score": raw_s,
                "confidence": None,
                "explanation": entry.get("explanation", f"Local fallback assessment: {status_val}"),
            }

        return {
            "provider": "ollama_explicit_fallback",
            "model_used": model_used,
            "icp_match_decision": validated.icp_match
            if validated.icp_match in ("Supported", "Partially supported", "Unsupported", "Unknown")
            else "Unknown",
            "evidence_sufficiency": validated.evidence_sufficiency
            if validated.evidence_sufficiency in ("Sufficient", "Insufficient", "Conflicting")
            else "Insufficient",
            "lead_category": validated.lead_category,
            "contradictions": validated.contradictions,
            "missing_information": missing,
            "criteria_assessments": normalized_crit,
            "rationale": f"[Explicit Local Fallback: {model_used}] {validated.rationale}",
            "recommended_next_action": validated.recommended_next_action or "Founder Review",
            "raw_response": validated.model_dump(),
            "token_usage": {
                "prompt_tokens": usage["prompt_tokens"],
                "completion_tokens": usage["completion_tokens"],
                "total_tokens": usage["total_tokens"],
                "cost": 0.0,
            },
        }, duration

    def evaluate_lead(
        self,
        icp_profile: dict[str, Any],
        research_profile: dict[str, Any],
        criteria: list[dict[str, Any]],
        allow_local_fallback: Optional[bool] = None,
        challenge_context: str = "",
    ) -> tuple[dict[str, Any], float]:
        """
        Evaluate a researched lead against an ICP using OpenRouter PPLX-Decider Flash v1.3.
        If OpenRouter fails or OPENROUTER_API_KEY is unset, raises DeciderProviderError unless
        explicit local fallback is enabled by config or explicit caller request.
        """
        use_fallback = (
            settings.decider_allow_explicit_local_fallback
            if allow_local_fallback is None
            else allow_local_fallback
        )

        research_for_state = dict(research_profile)
        if challenge_context:
            research_for_state["founder_challenge_note"] = challenge_context

        payload = self._build_decisions_payload(icp_profile, research_for_state, criteria)
        try:
            raw_resp, duration = self._call_openrouter_decisions(payload)
            return self.parse_decisions_response(raw_resp, criteria, research_profile), duration
        except DeciderProviderError:
            if not use_fallback:
                raise
            return self._evaluate_via_explicit_local_fallback(
                icp_profile, research_profile, criteria, challenge_context=challenge_context
            )
