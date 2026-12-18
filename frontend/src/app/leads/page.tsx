"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { Lead } from "@/lib/types";

export default function LeadsListPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [allowFallback, setAllowFallback] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const loadLeads = useCallback(async () => {
    const list = await apiFetch<Lead[]>("/api/leads").catch(() => []);
    setLeads(list);
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<Lead[]>("/api/leads")
      .then((list) => {
        if (active) setLeads(list);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  async function handleRun(leadId: number) {
    setBusyId(leadId);
    setError("");
    try {
      await apiFetch(`/api/workflows/leads/${leadId}/run`, {
        method: "POST",
        body: JSON.stringify({ allow_local_fallback: allowFallback }),
      });
      await loadLeads();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Pipeline failed");
    } finally {
      setBusyId(null);
    }
  }

  const filtered =
    filterStatus === "ALL"
      ? leads
      : leads.filter((l) => l.founder_review_status === filterStatus);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              Lead Intelligence &amp; Ranked Shortlist
            </h1>
            <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
              AI Recommendation, Evidence Verification Status, and Founder Review Status are tracked independently.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-zinc-700 cursor-pointer">
              <input
                type="checkbox"
                checked={allowFallback}
                onChange={(e) => setAllowFallback(e.target.checked)}
              />
              <span>Explicit Local Fallback</span>
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-zinc-300 rounded-md px-3 py-1.5 text-xs font-semibold bg-white"
            >
              <option value="ALL">All Review States</option>
              <option value="Pending">Pending Review</option>
              <option value="Approved">Approved</option>
              <option value="Challenged">Challenged</option>
              <option value="Rejected">Rejected</option>
              <option value="Needs Research">Needs Research</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-zinc-100 border border-zinc-950 rounded-md text-xs font-medium text-zinc-950">
            {error}
          </div>
        )}

        <div className="space-y-3">
          {filtered.map((l) => (
            <div key={l.id} className="card-bw p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/leads/${l.id}`}
                      className="text-base font-bold text-zinc-950 hover:underline"
                    >
                      {l.company_name}
                    </Link>
                    {l.is_synthetic && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-zinc-100 border border-zinc-300">
                        SYNTHETIC
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-600 mt-0.5">
                    {l.industry || "Industry N/A"} • {l.location || "Location N/A"} • Size: {l.company_size || "Not disclosed"}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-right mr-2">
                    <div className="text-lg font-bold font-mono text-zinc-950">
                      {l.latest_score !== null && l.latest_score !== undefined
                        ? `${l.latest_score}/100`
                        : "Unscored"}
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      Coverage: {l.evidence_coverage_pct}%
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => void handleRun(l.id)}
                    className="px-3 py-1.5 text-xs font-semibold border border-zinc-950 rounded-md hover:bg-zinc-100 disabled:opacity-50"
                  >
                    {busyId === l.id ? "Running..." : l.latest_score !== null ? "Re-run" : "Qualify"}
                  </button>
                  <Link
                    href={`/leads/${l.id}`}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-zinc-950 text-white rounded-md hover:bg-zinc-800"
                  >
                    Inspect &amp; Review →
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs pt-2 border-t border-zinc-100">
                <span className="px-2.5 py-0.5 rounded bg-zinc-950 text-white font-semibold">
                  AI Fit: {l.ai_recommendation}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-zinc-300 bg-zinc-50 text-zinc-800 font-medium">
                  Evidence: {l.evidence_verification_status}
                </span>
                <span className="px-2.5 py-0.5 rounded border border-zinc-950 bg-white text-zinc-950 font-semibold">
                  Founder Review: {l.founder_review_status}
                </span>
                <span className="px-2.5 py-0.5 rounded bg-zinc-100 text-zinc-700 font-mono">
                  Stage: {l.workflow_stage}
                </span>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="card-bw p-8 text-center text-sm text-zinc-500">
              No leads match this filter. Go to <Link href="/discovery" className="underline text-zinc-950 font-semibold">Lead Discovery</Link> to import companies.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
