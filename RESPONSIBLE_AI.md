# RESPONSIBLE_AI.md — Arche Lead Intelligence

## 1. Source Provenance & Personal-Data Minimization
- Every `Lead` and `EvidenceRecord` tracks `source_type`, `source_reference`, `source_url`, `source_title`, and `retrieved_at`.
- **Company-Level Focus:** Arche targets organization-level attributes and public role titles (e.g., *Director of Admissions*, *CIO*) rather than scraping personal contact emails, phone numbers, or private profiles.
- **Blocked Scraping (`lead_ingestion.py`):** Fetching `linkedin.com`, `facebook.com`, `instagram.com`, and private/loopback IP addresses (SSRF guard) is explicitly blocked.

## 2. Hallucination, Evidence Verification & Uncertainty Controls
- **Exact Quotation Verification:** `evidence_verifier.py` verifies every extracted quotation verbatim against the retrieved source text. Fabricated or paraphrased quotes are marked `Unsupported`.
- **Explicit `"Not found"` & `Unknown` Handling:** Missing company attributes stay `"Not found"` and missing ICP criteria stay `Unknown` (`raw_score = None`), lowering `evidence_coverage_pct` rather than turning unknown info into a fake negative zero score or inflated score.
- **Prompt Injection Defense:** `document_processor.py` redacts instruction-override patterns and wraps untrusted website/CSV text inside `<UNTRUSTED_SOURCE_TEXT>` boundaries.

## 3. Security, Authentication & Data Deletion
- API keys (`OPENROUTER_API_KEY`) live only in backend `.env` / environment variables and are **never** exposed to the frontend.
- All endpoints enforce user ownership (`Lead.user_id == current_user.id`, `ICPProfile.user_id == current_user.id`) and record `AuditLog` entries.
- Users can delete any lead (`DELETE /api/leads/{id}`) or ICP (`DELETE /api/icp/{id}`), cascading across dependent research, evidence, reviews, and drafts.

## 4. Documented Limitations
1. Public websites can be incomplete, outdated, or block automated HTTP requests.
2. Small 7B–8B local models or zero-cost decision APIs may misclassify ambiguous sectors or produce false-positive/false-negative criteria matches—hence mandatory founder review.
3. Decision-maker names and direct emails are often unavailable publicly and must not be guessed.
4. Model confidence probabilities (`decider_confidence`) reflect statistical calibration, not factual verification.
5. Synthetic test universities (`[Synthetic]`) demonstrate workflow mechanics and must never be cited as real-world discovery accuracy.
