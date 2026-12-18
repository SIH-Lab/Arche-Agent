# BENCHMARK_METHODOLOGY.md — Arche Lead Intelligence

## 1. Benchmark Objective & Design
To compare manual B2B lead discovery and qualification against the Arche-assisted workflow using the **exact same ICP and source dataset**:
- **Target Benchmark Protocol:** 30 B2B prospect companies evaluated against one fixed ICP (`Private Universities in India >5,000 students` or a founder's live ICP), recording manual stopwatch duration vs. Arche-assisted duration (`AI Research + AI Qualification + Founder Review + Correction`).
- **Provenance Separation:** Every `TimeMeasurement` row enforces one of:
  - `Measured`: Actual stopwatch / `time.perf_counter()` timed runs.
  - `User-reported`: Founder-reported duration after task completion.
  - `Estimated`: Preliminary reference baseline (never presented as measured).

## 2. Automated Verification Results (`pytest`)
Executed via `cd backend && ./venv/bin/pytest -v tests/test_e2e_workflow.py` against an isolated temporary SQLite database:
- `test_icp_validation_and_preset` — **PASSED**
- `test_csv_import_duplicate_detection_and_ssrf_guard` — **PASSED**
- `test_evidence_verifier_prompt_injection_and_python_scoring` — **PASSED**
- `test_pplx_decider_contract_and_provider_failures` — **PASSED**
- `test_auth_ownership_time_tracking_and_retry` — **PASSED**
- `test_complete_end_to_end_lead_intelligence_workflow` — **PASSED**
- **Result:** `6 passed in 1.62s`.

## 3. Frontend Build & Lint Verification
- `npm run lint` (`eslint` on Next.js 16 / React 19): **0 errors, 0 warnings**.
- `npm run build` (`next build` with Turbopack): **All 13 routes compiled and prerendered cleanly**.

## 4. Live Pipeline Verification Results (Local Ollama)
Executed live against `http://localhost:8000` with `qwen3:8b` (Research LLM) and `mistral:7b-instruct` (explicit local fallback after verifying `HTTP 503` fail-closed behavior without `OPENROUTER_API_KEY`):
- `Narmada K-12 Coaching Centre [Synthetic]`: `8.25/100` (`Poor fit`, `55.0%` coverage), `27.735s` research + `28.499s` qualification.
- `Sahyadri Global University [Synthetic]`: `96.25/100` (`Strong fit`, `100.0%` coverage), `46.406s` research + `57.038s` qualification, challenge reassessment (`v2`), grounded outreach drafting, blocked `/send` (`HTTP 403`), PDF (`2,872` bytes) and CSV (`796` bytes) exports.

## 5. Benchmark Limitations
1. A full 30-company live human-vs-AI controlled stopwatch study was not executed in this environment (`n=2` live synthetic leads timed via `perf_counter()` above, with manual baseline entered as `Estimated`).
2. `perplexity/pplx-decider-flash-v1.3:free` live OpenRouter latency requires an active `OPENROUTER_API_KEY`; contract parsing was verified via schema inspection from OpenRouter's live `/api/v1/models` and Decisions docs plus unit-tested mock payloads, and live qualification was executed through the explicit local Ollama fallback path.
