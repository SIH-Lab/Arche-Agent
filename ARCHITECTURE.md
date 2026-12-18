# ARCHITECTURE.md — Arche Lead Intelligence

## System Architecture

```mermaid
flowchart TD
    F["Founder (Next.js 16 UI)"] --> ICP["1. ICP Builder (icp_profiles + icp_criteria)"]
    F --> DISC["2. Lead Discovery (Manual / CSV / Permitted Public URL)"]
    DISC --> ORCH["Multi-Stage Resumable Orchestrator (workflow_runs checkpoints)"]
    ORCH --> RES["3. Research LLM Adapter (Local Ollama: qwen3:8b)"]
    RES --> VER["4. Deterministic Evidence Verifier (Exact Quotation Match)"]
    VER --> DEC["5. Decision Adapter (OpenRouter POST /api/v1/decisions: perplexity/pplx-decider-flash-v1.3:free)"]
    DEC --> PY["6. Deterministic Python Scoring Engine (Final Score + Evidence Coverage %)"]
    PY --> REV["7. Founder Review & Challenge Gate (Approve / Reject / Challenge / Edit)"]
    REV -- "Challenge" --> ORCH
    REV -- "Approved Only" --> OUT["8. Grounded Outreach Drafting (Auto-Send Permanently Disabled)"]
    OUT --> EXP["9. Analytics, Time-Saved Ledger & PDF/CSV Exports"]
    ICP & DISC & VER & PY & REV & OUT --> DB["SQLite Knowledge Base (14 Tables + Alembic Migrations)"]
```

## Modular Design & Failure Isolation
1. **Isolated Provider Adapters:**
   - `backend/app/ai/research_adapter.py`: Local Ollama JSON inference with `think: false` support for Qwen3 and strict Pydantic validation.
   - `backend/app/ai/decider_adapter.py`: Dedicated OpenRouter Decisions API (`POST /api/v1/decisions`) client for `perplexity/pplx-decider-flash-v1.3:free`, with transient HTTP retry and explicit opt-in local fallback.
2. **Stage Checkpoints & Resumable Retry:**
   - `WorkflowRun` persists `stages_completed` and `stage_checkpoints` in SQLite. If Qualification fails (e.g., `OPENROUTER_API_KEY` missing or transient 503), `POST /api/workflows/leads/{lead_id}/retry/{workflow_uid}` resumes from the `company_research` checkpoint without re-running Research LLM extraction.
3. **14-Table Persistence (`models.py`):**
   - `users`, `icp_profiles`, `icp_criteria`, `leads`, `company_research`, `evidence_records`, `qualification_results`, `qualification_criteria_scores`, `founder_reviews`, `decision_challenges`, `workflow_runs`, `outreach_drafts`, `time_measurements`, `audit_logs`.
   - Reassessments increment `QualificationResult.version` and set `is_current=False` on prior records—never overwriting history.
