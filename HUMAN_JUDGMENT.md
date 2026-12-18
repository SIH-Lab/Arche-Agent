# HUMAN_JUDGMENT.md — Arche Lead Intelligence

**Core Guarantee:** *AI extracts and recommends; Python verifies and scores; founders approve every lead and outreach draft.*

## Separate Database Tracking
Arche Lead Intelligence maintains three strictly independent fields on every `Lead`:
1. `ai_recommendation` (`Pending`, `Strong fit`, `Potential fit`, `Weak fit`, `Poor fit`)
2. `evidence_verification_status` (`Pending`, `Verified`, `Partially Verified`, `Unsupported`, `Conflicting`)
3. `founder_review_status` (`Pending`, `Approved`, `Rejected`, `Challenged`, `Needs Research`)

Approving a lead **never** changes `evidence_verification_status` or turns unsupported claims into verified facts.

## Six Founder Review Actions (`POST /api/reviews/leads/{lead_id}`)
1. **Approve:** Marks the lead `Approved` and unlocks outreach drafting.
2. **Reject:** Marks the lead `Rejected`, keeping it out of outreach and approved exports.
3. **Challenge:** Records a `DecisionChallenge`, re-runs qualification against the original research + founder's challenge rationale, creates a new `QualificationResult` version (preserving v1), and displays `what_changed`.
4. **Edit:** Updates company metadata or supplied source text and logs `edited_fields`.
5. **Request Research:** Flags the lead `Needs Research` for additional evidence gathering.
6. **Re-evaluate:** Triggers a fresh scoring pass on updated company data.

## Outreach Restrictions
- `POST /api/outreach/leads/{lead_id}/generate` returns `HTTP 400` if `founder_review_status != "Approved"`.
- Every `OutreachDraft` requires founder `Approve` / `Edit` / `Reject` review and hardcodes `auto_send_enabled = False`.
- `POST /api/outreach/{draft_id}/send` permanently returns `HTTP 403` to prevent automated sending.
