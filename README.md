# Arche Lead Intelligence

**An Evidence-Driven AI Agent for B2B Lead Discovery and Qualification**  
*"Turn hours of manual prospect research into a founder-approved, evidence-backed shortlist in minutes."*

## Overview
Arche Lead Intelligence automates B2B prospect research, attribute extraction, source quotation verification, structured ICP evaluation, and grounded outreach drafting—while enforcing deterministic Python scoring and mandatory human approval gates.

### Core End-to-End Workflow
1. **ICP Builder (`/icp`):** Define target industries, geography, company size bounds, exclusion rules, target decision-maker roles, buying signals, and scoring weights (summing to 100).
2. **Lead Discovery (`/discovery`):** Import prospects via manual entry, CSV upload, or permitted public company URLs with SSRF/LinkedIn-scraping guards and duplicate detection.
3. **Company Research & Information Extraction:** Local Research LLM (`qwen3:8b` via Ollama) extracts structured attributes, explicitly outputting `"Not found"` when absent.
4. **Deterministic Evidence Verification:** Exact quotation matcher checks whether AI-cited passages literally exist in retrieved source text (`Verified`, `Unsupported`, `Conflicting`).
5. **Decision Evaluation (`PPLX-Decider Flash v1.3`):** Dedicated OpenRouter Decisions API adapter (`POST /api/v1/decisions` with `perplexity/pplx-decider-flash-v1.3:free`) evaluates ICP criteria (`Supported`, `Partially supported`, `Unsupported`, `Unknown`), with explicit provider failure handling and optional explicitly configured local fallback.
6. **Deterministic Python Scoring Engine:** Computes `Final Score = Sum(Criterion Score × Weight) / 100`, handling `Unknown` explicitly without silent zeroing or score inflation, and surfacing `Evidence Coverage %`.
7. **Founder Review & Decision Challenges (`/leads/[id]`):** Approve, Reject, Challenge (re-runs qualification while preserving historical versions and showing `what_changed`), Edit, Request Research, or Re-evaluate.
8. **Grounded Outreach Workspace (`/outreach`):** Generates evidence-backed email & LinkedIn drafts strictly for Founder-Approved leads. Automated sending is permanently disabled (`HTTP 403`).
9. **Analytics, Time-Saved & Exports (`/analytics`):** Conversion funnel, latency, override rate, provenance-labeled time measurements (`Measured`, `User-reported`, `Estimated`), and PDF/CSV exports.

## Documentation Index
- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [AI_DISCLOSURE.md](./AI_DISCLOSURE.md)
- [MODEL_CONFIGURATION.md](./MODEL_CONFIGURATION.md)
- [HUMAN_JUDGMENT.md](./HUMAN_JUDGMENT.md)
- [TIME_SAVED_REPORT.md](./TIME_SAVED_REPORT.md)
- [BENCHMARK_METHODOLOGY.md](./BENCHMARK_METHODOLOGY.md)
- [RESPONSIBLE_AI.md](./RESPONSIBLE_AI.md)
- [INSTALLATION.md](./INSTALLATION.md)
- [DEMO_SCRIPT.md](./DEMO_SCRIPT.md)
