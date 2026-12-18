# MODEL_CONFIGURATION.md — Arche Lead Intelligence

## 1. Modular Dual-Model Configuration
Arche Lead Intelligence separates **Company Research & Drafting** from **Structured Qualification Decisions** via environment variables in `backend/app/config.py`:

```env
# A. Research LLM (Local Ollama)
RESEARCH_PROVIDER=ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3:8b

# B. Decision Model (OpenRouter Decisions API - Free Tier)
DECIDER_PROVIDER=openrouter_decisions
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
OPENROUTER_API_KEY=
OPENROUTER_DECIDER_MODEL=perplexity/pplx-decider-flash-v1.3:free

# C. Explicit Local Fallback (Disabled by default; never silent)
DECIDER_ALLOW_EXPLICIT_LOCAL_FALLBACK=false
DECIDER_LOCAL_FALLBACK_MODEL=mistral:7b-instruct
```

## 2. Verified OpenRouter Decisions API Contract (`perplexity/pplx-decider-flash-v1.3:free`)
Verified against `https://openrouter.ai/api/v1/models?output_modalities=decisions` and OpenRouter's Decisions API docs:
- **Endpoint:** `POST https://openrouter.ai/api/v1/decisions` (does **not** use `/api/v1/chat/completions`, as `output_modalities` is `["decisions"]`).
- **Pricing / Access:** `prompt: "0"`, `completion: "0"` (`:free` tier). `PPLXDeciderAdapter` explicitly rejects any model slug not containing `:free` to prevent accidental paid fallback.
- **Request Payload:**
  - `model`: `"perplexity/pplx-decider-flash-v1.3:free"`
  - `state`: JSON string containing the founder ICP and `CompanyResearch` profile
  - `questions`: typed dictionary containing:
    - `icp_match_decision` (`type: "choice"`: `Supported` | `Partially supported` | `Unsupported` | `Unknown`)
    - `evidence_sufficiency` (`type: "choice"`: `Sufficient` | `Insufficient` | `Conflicting`)
    - `lead_category` (`type: "choice"`)
    - `has_contradictions` (`type: "noul"`)
    - Per-criterion `<key>__status` (`type: "choice"`) and `<key>__fit` (`type: "score"` with 4-level rubric `0..3`)
- **Failure & Retry Behavior:**
  - Retries up to 2 times with backoff on transient HTTP `429`, `502`, `503`, `504`, `524`, `529`.
  - If `OPENROUTER_API_KEY` is missing or the free endpoint is down, fails closed with `HTTP 503` and clear guidance unless the user explicitly enables local fallback (`allow_local_fallback=True` or `DECIDER_ALLOW_EXPLICIT_LOCAL_FALLBACK=true`), which runs local Ollama `mistral:7b-instruct`.
  - `WorkflowRun` checkpoints allow retrying Qualification without re-running Research LLM extraction.
