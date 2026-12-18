"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { LeadDetailResponse } from "@/lib/types";

function LeadDetailContent() {
  const params = useParams();
  const router = useRouter();
  const leadId = Number(params.id);

  const [detail, setDetail] = useState<LeadDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [allowFallback, setAllowFallback] = useState(false);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  // Founder review form
  const [reviewAction, setReviewAction] = useState<
    "Approve" | "Reject" | "Challenge" | "Edit" | "Request Research" | "Re-evaluate"
  >("Approve");
  const [comments, setComments] = useState("");
  const [reviewMins, setReviewMins] = useState(2);
  const [editName, setEditName] = useState("");
  const [editIndustry, setEditIndustry] = useState("");
  const [editLocation, setEditLocation] = useState("");
  const [editSize, setEditSize] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<LeadDetailResponse>(`/api/leads/${leadId}`);
      setDetail(res);
      setEditName(res.lead.company_name);
      setEditIndustry(res.lead.industry);
      setEditLocation(res.lead.location);
      setEditSize(res.lead.company_size);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lead");
    } finally {
      setLoading(false);
    }
  }, [leadId]);

  useEffect(() => {
    if (!leadId) return;
    let active = true;
    apiFetch<LeadDetailResponse>(`/api/leads/${leadId}`)
      .then((res) => {
        if (!active) return;
        setDetail(res);
        setEditName(res.lead.company_name);
        setEditIndustry(res.lead.industry);
        setEditLocation(res.lead.location);
        setEditSize(res.lead.company_size);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load lead");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [leadId]);

  async function handleRunPipeline(retryUid?: string) {
    setRunning(true);
    setError("");
    setStatusMsg("");
    try {
      const url = retryUid
        ? `/api/workflows/leads/${leadId}/retry/${retryUid}`
        : `/api/workflows/leads/${leadId}/run`;
      await apiFetch(url, {
        method: "POST",
        body: JSON.stringify({ allow_local_fallback: allowFallback }),
      });
      setStatusMsg("Research, Evidence Verification & Python Scoring completed.");
      await loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Workflow execution failed");
      await loadDetail();
    } finally {
      setRunning(false);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReview(true);
    setError("");
    setStatusMsg("");
    try {
      const body: Record<string, unknown> = {
        action: reviewAction,
        founder_comments: comments,
        review_duration_minutes: reviewMins,
        allow_local_fallback: allowFallback,
      };
      if (reviewAction === "Edit") {
        body.edited_company_name = editName;
        body.edited_industry = editIndustry;
        body.edited_location = editLocation;
        body.edited_company_size = editSize;
      }
      const res = await apiFetch<{
        challenge?: { what_changed: string } | null;
      }>(`/api/reviews/leads/${leadId}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setComments("");
      if (res.challenge) {
        setStatusMsg(`Challenge Reassessment Complete: ${res.challenge.what_changed}`);
      } else {
        setStatusMsg(`Founder review action '${reviewAction}' recorded.`);
      }
      await loadDetail();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record review");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleGenerateOutreach() {
    setError("");
    setStatusMsg("");
    try {
      await apiFetch(`/api/outreach/leads/${leadId}/generate`, { method: "POST" });
      router.push("/outreach");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Outreach generation failed");
    }
  }

  if (loading && !detail) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto card-bw p-8 text-sm text-zinc-500">
          Loading lead intelligence...
        </div>
      </AppShell>
    );
  }

  if (!detail) {
    return (
      <AppShell>
        <div className="max-w-6xl mx-auto card-bw p-8 text-sm text-zinc-950">
          {error || "Lead not found"}
        </div>
      </AppShell>
    );
  }

  const { lead, research, evidence_records, qualification_history, founder_reviews, decision_challenges, workflow_runs } = detail;
  const latestResearch = research[0] || null;
  const currentQual = qualification_history.find((q) => q.is_current) || qualification_history[0] || null;
  const failedRun = workflow_runs.find((w) => w.status === "Failed");

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <Link href="/leads" className="text-xs font-semibold text-zinc-500 hover:text-zinc-950">
              ← Back to Lead Shortlist
            </Link>
            <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e] mt-1">
              {lead.company_name}
            </h1>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="px-2.5 py-0.5 rounded bg-zinc-950 text-white font-semibold">
                AI Recommendation: {lead.ai_recommendation}
              </span>
              <span className="px-2.5 py-0.5 rounded border border-zinc-300 bg-white font-medium">
                Evidence Verification: {lead.evidence_verification_status}
              </span>
              <span className="px-2.5 py-0.5 rounded border border-zinc-950 bg-zinc-50 font-semibold">
                Founder Review: {lead.founder_review_status}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={running}
                onClick={() => void handleRunPipeline()}
                className="px-4 py-2 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800 disabled:opacity-50"
              >
                {running ? "Running Agents..." : "Run Research & Qualify"}
              </button>
              {failedRun && (
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void handleRunPipeline(failedRun.workflow_uid)}
                  className="px-3 py-2 text-xs font-semibold border border-zinc-950 rounded-md hover:bg-zinc-100"
                >
                  Retry Failed Stage ({failedRun.workflow_uid})
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleGenerateOutreach()}
                disabled={lead.founder_review_status !== "Approved"}
                title={
                  lead.founder_review_status !== "Approved"
                    ? "Approve lead first to unlock outreach drafting"
                    : "Draft personalized outreach"
                }
                className="px-4 py-2 text-xs font-semibold border border-zinc-950 text-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white disabled:opacity-40"
              >
                Draft Outreach →
              </button>
            </div>
            <label className="flex items-center gap-1.5 text-[11px] text-zinc-600 cursor-pointer">
              <input
                type="checkbox"
                checked={allowFallback}
                onChange={(e) => setAllowFallback(e.target.checked)}
              />
              <span>Explicit local fallback if OpenRouter PPLX-Decider key is missing/offline</span>
            </label>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3 bg-zinc-50 border border-zinc-300 rounded-md text-xs font-medium text-zinc-950">
            {statusMsg}
          </div>
        )}
        {error && (
          <div className="p-3 bg-zinc-100 border border-zinc-950 rounded-md text-xs font-medium text-zinc-950">
            {error}
          </div>
        )}

        {/* Company Research Profile */}
        <div className="card-bw p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950">
              Company Research Profile
            </h2>
            {latestResearch && (
              <span className="text-xs font-mono text-zinc-500">
                {latestResearch.research_model_used} • {latestResearch.research_duration_seconds}s
              </span>
            )}
          </div>
          {latestResearch ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-zinc-700">
              <div><strong>Website:</strong> {latestResearch.official_website}</div>
              <div><strong>Industry:</strong> {latestResearch.industry}</div>
              <div><strong>Location:</strong> {latestResearch.location}</div>
              <div><strong>Company Size:</strong> {latestResearch.company_size}</div>
              <div><strong>Target Customers:</strong> {latestResearch.target_customers}</div>
              <div><strong>Business Model:</strong> {latestResearch.business_model}</div>
              <div className="md:col-span-2">
                <strong>Products &amp; Services:</strong>{" "}
                {latestResearch.products_services.length > 0 ? latestResearch.products_services.join(", ") : "Not found"}
              </div>
              <div className="md:col-span-2">
                <strong>Relevant Business Problems:</strong>{" "}
                {latestResearch.relevant_business_problems.length > 0 ? latestResearch.relevant_business_problems.join("; ") : "Not found"}
              </div>
              <div className="md:col-span-2">
                <strong>Buying Signals:</strong>{" "}
                {latestResearch.buying_signals.length > 0 ? latestResearch.buying_signals.join("; ") : "Not found"}
              </div>
              <div className="md:col-span-2">
                <strong>Public Decision-Maker Roles:</strong>{" "}
                {latestResearch.decision_maker_roles.length > 0 ? latestResearch.decision_maker_roles.join(", ") : "Not found"}
              </div>
              <div className="md:col-span-2 bg-zinc-50 border border-zinc-200 p-3 rounded">
                <strong>Summary:</strong> {latestResearch.research_summary}
              </div>
              {latestResearch.missing_fields.length > 0 && (
                <div className="md:col-span-2 text-zinc-900">
                  <strong>Missing Information (Not found):</strong>{" "}
                  {latestResearch.missing_fields.join(", ")}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">
              No research run yet. Click &ldquo;Run Research &amp; Qualify&rdquo; above.
            </p>
          )}
        </div>

        {/* Python Deterministic Scoring Breakdown */}
        {currentQual && (
          <div className="card-bw p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-zinc-950">
                  Qualification &amp; Deterministic Python Score (v{currentQual.version})
                </h2>
                <p className="text-xs text-zinc-500">
                  Decider: {currentQual.decider_model} ({currentQual.decider_provider}) • ICP Match: {currentQual.icp_match_decision} • Sufficiency: {currentQual.evidence_sufficiency}
                </p>
              </div>
              <div className="text-right">
                <div className="text-[26px] font-normal tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {currentQual.final_score} / 100 ({currentQual.fit_classification})
                </div>
                <div className="text-xs text-zinc-600">
                  Evidence Coverage: {currentQual.evidence_coverage_pct}% • Unknown Criteria: {currentQual.unknown_criteria_count}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500">
                    <th className="py-2 pr-3">Criterion</th>
                    <th className="py-2 pr-3">Weight</th>
                    <th className="py-2 pr-3">Evidence Status</th>
                    <th className="py-2 pr-3">Raw Score</th>
                    <th className="py-2 pr-3">Weighted</th>
                    <th className="py-2">Explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {currentQual.criteria_scores.map((cs) => (
                    <tr key={cs.id} className="border-b border-zinc-100">
                      <td className="py-2 pr-3 font-semibold text-zinc-950">{cs.criterion_label}</td>
                      <td className="py-2 pr-3 font-mono">{cs.weight}%</td>
                      <td className="py-2 pr-3">
                        <span className="px-2 py-0.5 rounded border border-zinc-300 bg-zinc-50 font-medium">
                          {cs.evidence_status}
                        </span>
                      </td>
                      <td className="py-2 pr-3 font-mono">
                        {cs.raw_score !== null && cs.raw_score !== undefined ? cs.raw_score : "Unknown (N/A)"}
                      </td>
                      <td className="py-2 pr-3 font-mono font-bold">{cs.weighted_contribution}</td>
                      <td className="py-2 text-zinc-600">{cs.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="text-xs text-zinc-700 bg-zinc-50 border border-zinc-200 p-3 rounded space-y-1">
              <div><strong>AI Rationale:</strong> {currentQual.ai_rationale}</div>
              <div><strong>Recommended Next Action:</strong> {currentQual.recommended_next_action}</div>
              {currentQual.contradictions.length > 0 && (
                <div className="text-zinc-950 font-medium">
                  <strong>Contradictions:</strong> {currentQual.contradictions.join("; ")}
                </div>
              )}
              {currentQual.missing_information.length > 0 && (
                <div>
                  <strong>Missing Info:</strong> {currentQual.missing_information.join("; ")}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Evidence Records */}
        <div className="card-bw p-5 space-y-3">
          <h2 className="text-base font-semibold text-zinc-950">
            Verified Evidence Ledger ({evidence_records.length})
          </h2>
          {evidence_records.map((ev) => (
            <div key={ev.id} className="p-3 bg-zinc-50 border border-zinc-200 rounded-md text-xs space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded font-semibold ${
                    ev.verification_status === "Verified"
                      ? "bg-zinc-950 text-white"
                      : "border border-zinc-950 bg-white text-zinc-950"
                  }`}
                >
                  {ev.verification_status} ({ev.evidence_type})
                </span>
                <span className="font-mono text-zinc-500">
                  {ev.source_title} {ev.source_url ? `• ${ev.source_url}` : ""}
                </span>
              </div>
              <div><strong>Claim:</strong> {ev.claim_referenced}</div>
              {ev.exact_quotation && (
                <blockquote className="border-l-2 border-zinc-950 pl-2 italic text-zinc-800">
                  &ldquo;{ev.exact_quotation}&rdquo;
                </blockquote>
              )}
            </div>
          ))}
          {evidence_records.length === 0 && (
            <p className="text-xs text-zinc-500">No evidence records extracted yet.</p>
          )}
        </div>

        {/* Mandatory Human Judgment & Challenge Panel */}
        <form onSubmit={handleReviewSubmit} className="card-bw p-5 space-y-4">
          <h2 className="text-base font-semibold text-zinc-950">
            Founder Decision, Edit &amp; Challenge Interface
          </h2>
          <p className="text-xs text-zinc-600">
            Approving a lead unlocks outreach drafting without altering evidence verification status. Challenging re-runs evaluation and preserves history.
          </p>

          <div className="flex flex-wrap gap-2">
            {(["Approve", "Reject", "Challenge", "Edit", "Request Research", "Re-evaluate"] as const).map((act) => (
              <button
                type="button"
                key={act}
                onClick={() => setReviewAction(act)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                  reviewAction === act
                    ? "bg-zinc-950 text-white border-zinc-950"
                    : "bg-white text-zinc-800 border-zinc-300 hover:border-zinc-950"
                }`}
              >
                {act}
              </button>
            ))}
          </div>

          {reviewAction === "Edit" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-zinc-50 border border-zinc-200 rounded">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Company Name"
                className="border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
              <input
                type="text"
                value={editIndustry}
                onChange={(e) => setEditIndustry(e.target.value)}
                placeholder="Industry"
                className="border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Location"
                className="border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
              <input
                type="text"
                value={editSize}
                onChange={(e) => setEditSize(e.target.value)}
                placeholder="Company Size"
                className="border border-zinc-300 rounded px-2.5 py-1.5 text-xs bg-white"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-zinc-600 mb-1">
                {reviewAction === "Challenge" ? "Challenge Rationale *" : "Founder Rationale / Notes"}
              </label>
              <textarea
                rows={2}
                required={reviewAction === "Challenge"}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Record why you approve, reject, or challenge this AI recommendation..."
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">
                Review Time (min)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={reviewMins}
                onChange={(e) => setReviewMins(Number(e.target.value))}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submittingReview}
            className="px-4 py-2 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50"
          >
            {submittingReview ? "Processing..." : `Submit '${reviewAction}'`}
          </button>
        </form>

        {/* Challenge & Version History */}
        {(decision_challenges.length > 0 || qualification_history.length > 1 || founder_reviews.length > 0) && (
          <div className="card-bw p-5 space-y-3">
            <h2 className="text-base font-semibold text-zinc-950">
              Decision Challenges, Version History &amp; Founder Audit Trail
            </h2>
            {decision_challenges.map((ch) => (
              <div key={ch.id} className="p-3 bg-zinc-50 border border-zinc-950 rounded-md text-xs space-y-1">
                <div className="font-semibold text-zinc-950">
                  Challenge #{ch.id} ({ch.status}): &ldquo;{ch.challenge_reason}&rdquo;
                </div>
                <div className="text-zinc-700">{ch.what_changed}</div>
              </div>
            ))}
            {qualification_history.length > 0 && (
              <div className="text-xs space-y-1">
                <div className="font-semibold text-zinc-700">Qualification Versions Preserved:</div>
                {qualification_history.map((q) => (
                  <div key={q.id} className="font-mono text-zinc-600">
                    v{q.version} {q.is_current ? "(Current)" : "(Historical)"} — Score {q.final_score}/100 ({q.fit_classification}) via {q.decider_model}
                  </div>
                ))}
              </div>
            )}
            {founder_reviews.map((r) => (
              <div key={r.id} className="text-xs text-zinc-600 border-t border-zinc-100 pt-2">
                <strong>{r.action}</strong> by {r.founder_identity} ({r.previous_review_status} → {r.new_review_status}) — {r.founder_comments}
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default function LeadDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-sm text-zinc-500">
          Loading lead intelligence...
        </div>
      }
    >
      <LeadDetailContent />
    </Suspense>
  );
}
