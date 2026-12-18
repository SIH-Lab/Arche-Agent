# DEMO_SCRIPT.md — Arche Lead Intelligence

**Synthetic Founder Scenario:**  
- **Product:** *AdmitPulse AI* (AI admissions & student-engagement platform)
- **ICP:** Private universities in India, >5,000 students, active admissions & student-support operations, leadership roles (Director of Admissions, CIO, Registrar).
- **Dataset:** Explicitly labeled synthetic university records (`backend/sample_data/synthetic_indian_universities.csv`).

## Live Walkthrough Steps
1. **Dashboard (`/dashboard`):** Click **Load Synthetic Higher-Ed Demo** (or create ICP in `/icp` and upload `synthetic_indian_universities.csv` in `/discovery`).
2. **ICP Builder (`/icp`):** Show the saved ICP profile, exclusion rules (K-12 schools, <1,000 students), and Python scoring weights summing to `100` (`Industry 25%`, `Size 20%`, `Geography 15%`, `Problem 20%`, `Signals 15%`, `Decision-Maker 5%`).
3. **Lead Discovery & Pipeline Execution (`/discovery` & `/leads`):**
   - Run **Research & Qualify** on `Sahyadri Global University [Synthetic]` (14,500 students, Pune) and `Narmada K-12 Coaching Centre [Synthetic]` (450 students, Indore).
   - If `OPENROUTER_API_KEY` is configured in `.env`, OpenRouter `perplexity/pplx-decider-flash-v1.3:free` evaluates the criteria directly; otherwise demonstrate the explicit `503` provider error + checkpointed retry using **Explicit Local Fallback** (`mistral:7b-instruct`).
4. **Lead Intelligence & Evidence Verification (`/leads/[id]`):**
   - Inspect `Sahyadri Global University [Synthetic]` (`96.25/100 Strong fit`, `100%` coverage) vs. `Narmada K-12` (`8.25/100 Poor fit`).
   - Show the deterministic Python scoring breakdown table and the **Verified Evidence Ledger** tracing quotes verbatim back to the imported source.
5. **Challenge & Reassessment (`/leads/[id]`):**
   - Submit a **Challenge** action with a rationale; show Arche reassessing the qualification while preserving `v1` in Qualification History and explaining `what_changed`.
6. **Founder Approval Gate & Grounded Outreach (`/leads/[id]` → `/outreach`):**
   - Notice unapproved leads are blocked from outreach drafting (`HTTP 400`).
   - Click **Approve** on `Sahyadri Global University [Synthetic]` (observing `evidence_verification_status` remains untouched), then generate a grounded Email + LinkedIn draft in `/outreach`.
   - Approve the draft and point out that automated sending is permanently disabled (`Copy Draft` manually).
7. **Analytics, Time Saved & Exports (`/analytics`):**
   - Inspect the conversion funnel, latency metrics, provenance-labeled time measurements, and download the approved shortlist **PDF** and **CSV**.
