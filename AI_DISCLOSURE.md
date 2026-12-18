# AI_DISCLOSURE.md — Arche Lead Intelligence

## 1. Runtime Models & Verified Specifications

| Role | Model ID | Provider | Inference Route | Access Tier | License / Weight Status |
|---|---|---|---|---|---|
| **Research LLM** (Company attribute extraction & outreach drafting) | `qwen3:8b` (`8.2B`, `Q4_K_M`, context `40,960`) | Local Ollama (`http://localhost:11434`) | `POST /api/chat` (`format: json`, `think: false`) | **$0.00 (Free local runtime)** | Open-Weight — **Apache License 2.0** (verified via `ollama show qwen3:8b`) |
| **Decision Model** (Structured ICP matching & criterion grading) | `perplexity/pplx-decider-flash-v1.3:free` (canonical slug `perplexity/pplx-decider-flash-v1.3-20261112`, context `262,144`) | OpenRouter (`https://openrouter.ai/api/v1`) | `POST /api/v1/decisions` (`state` + typed `questions`: `choice`, `score`, `noul`) | **$0.00 (`prompt: "0"`, `completion: "0"`, `:free` tier)** | **Proprietary hosted API (`is_open_weight: false` per OpenRouter `/api/v1/models`) — NOT open-source** |
| **Explicit Local Decision Fallback** (Opt-in only when OpenRouter key/endpoint unavailable) | `mistral:7b-instruct` (`7.2B`, `Q4_K_M`, context `32,768`) | Local Ollama (`http://localhost:11434`) | `POST /api/chat` (`format: json`) | **$0.00 (Free local runtime)** | Open-Weight — **Apache License 2.0** (verified via `ollama show mistral:7b-instruct`) |

> **Important Licensing Note:** Arche Lead Intelligence uses both open-weight local models (Apache 2.0) and a hosted free-tier proprietary decision endpoint (`perplexity/pplx-decider-flash-v1.3:free`). We do **not** claim that PPLX-Decider is open-source.

## 2. Deterministic Non-AI Tools Used
- **Python Scoring Engine (`scoring_engine.py`):** Deterministic weighted sum (`Final Score = Sum(Score × Weight) / 100`) and threshold classification.
- **Deterministic Evidence Verifier (`evidence_verifier.py`):** Exact normalized substring quotation matching against retrieved source text.
- **URL Fetcher & CSV Parser (`lead_ingestion.py`):** Python `httpx` + `html.parser` + SSRF/LinkedIn domain checks + `csv.DictReader`.
- **Prompt Injection Sanitizer (`document_processor.py`):** Regex sanitization + `<UNTRUSTED_SOURCE_TEXT>` delimiters.
- **PDF & CSV Exporters (`pdf_report.py`, `reports.py`):** `fpdf2` and Python `csv` module.

## 3. AI-Assisted Development Disclosure
An AI coding assistant (Google Antigravity) was used during software development to scaffold API endpoints, UI views, tests, and documentation. All OpenRouter API schemas, Ollama model runs, Python scoring logic, and automated tests were independently verified locally.
