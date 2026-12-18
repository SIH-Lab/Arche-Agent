"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { DashboardAnalytics } from "@/lib/types";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [msg, setMsg] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<DashboardAnalytics>("/api/analytics/dashboard");
      setData(res);
    } catch {
      // Ignore initial error before auth settles
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<DashboardAnalytics>("/api/analytics/dashboard")
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function loadSyntheticDemo() {
    setSeeding(true);
    setMsg("");
    try {
      const icp = await apiFetch<{ id: number; name: string }>("/api/icp/demo-preset", {
        method: "POST",
      });
      const leads = await apiFetch<{ imported_count: number }>(
        `/api/leads/import-synthetic-demo?icp_profile_id=${icp.id}`,
        { method: "POST" }
      );
      setMsg(
        `Loaded Synthetic Demo ICP ('${icp.name}') and ${leads.imported_count} synthetic Indian university records. Open Lead Discovery or Lead Intelligence to run the pipeline.`
      );
      await loadDashboard();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Failed to load demo data");
    } finally {
      setSeeding(false);
    }
  }

  const c = data?.counts;
  const ev = data?.evidence_metrics;
  const ts = data?.time_saved;

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Editorial Header Matching Landing Page Typography */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#eeeef0] pb-5">
          <div>
            <span className="inline-block bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#1c1c1ea8]">
              WORKSPACE OVERVIEW
            </span>
            <h1 className="mt-2 text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              Lead Intelligence Dashboard
            </h1>
            <p className="mt-1 text-[13.5px] leading-[1.45] tracking-[-0.01em] text-[#1c1c1ea8]">
              Live metrics from your ICP profiles, researched companies, verified evidence, and
              founder approvals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadSyntheticDemo()}
              disabled={seeding}
              className="inline-flex h-9 items-center justify-center rounded-[6px] border border-[#eeeef0] bg-white px-4 text-[13px] font-medium text-[#1c1c1e] transition-colors hover:border-[#cfcfd2] hover:bg-[#f5f5f6] disabled:opacity-50"
            >
              {seeding ? "Loading Demo..." : "Load Synthetic Higher-Ed Demo"}
            </button>
            <Link
              href="/discovery"
              className="inline-flex h-9 items-center justify-center rounded-[6px] bg-[#1c1c1e] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#2a2a2d]"
            >
              + Discover Leads
            </Link>
          </div>
        </div>

        {msg && (
          <div className="border border-[#1c1c1e] bg-[#f5f5f6] px-4 py-3 text-sm text-[#1c1c1e]">
            {msg}
          </div>
        )}

        {loading && !data && (
          <div className="border border-[#eeeef0] bg-white p-8 text-sm text-[#1c1c1ea8]">
            Loading workspace metrics...
          </div>
        )}

        {c && ev && ts && (
          <>
            {/* Seamless Architectural 1px-Divided 4x2 KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px border border-[#eeeef0] bg-[#eeeef0]">
              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Total Leads Discovered
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.total_leads_discovered}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Leads Researched
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.leads_researched}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Qualified Leads
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.qualified_leads}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Founder-Approved Leads
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.founder_approved_leads}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Rejected Leads
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.rejected_leads}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Pending Reviews
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {c.pending_reviews}
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">
                  Avg Evidence Coverage
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-[#1c1c1e] tabular-nums">
                  {ev.average_evidence_coverage_pct}%
                </div>
                <div className="mt-1.5 text-[11px] text-[#1c1c1e66]">
                  {ev.verified_quotations} verified · {ev.unsupported_quotations} unsupported
                </div>
              </div>

              <div className="bg-[#1c1c1e] p-5 text-white">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-white/60">
                  Time Saved Logged
                </div>
                <div className="mt-2 text-[24px] font-normal leading-none tracking-[-0.03em] text-white tabular-nums">
                  {ts.total_time_saved_minutes}{" "}
                  <span className="text-sm text-white/70">min</span>
                </div>
                <div className="mt-1.5 text-[11px] text-white/60">
                  {ts.measured_count} measured · {ts.user_reported_count} reported ·{" "}
                  {ts.estimated_count} est.
                </div>
              </div>
            </div>

            {/* Process-Style 3-Column Action Strip matching Landing ProcessTimeline */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-px border border-[#eeeef0] bg-[#eeeef0]">
              <Link
                href="/icp"
                className="group bg-white p-5 transition-colors hover:bg-[#fafafa] block"
              >
                <div>
                  <span className="inline-block bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#1c1c1ea8]">
                    STEP 01
                  </span>
                </div>
                <div className="my-3 h-px w-full bg-[#eeeef0]" />
                <div className="text-[15.5px] font-medium tracking-[-0.02em] text-[#1c1c1e] group-hover:underline">
                  ICP Builder ({c.icp_profiles} profiles)
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-[#1c1c1ea8]">
                  Define target industries, size bounds, exclusion rules, and deterministic scoring
                  weights.
                </p>
              </Link>

              <Link
                href="/leads"
                className="group bg-white p-5 transition-colors hover:bg-[#fafafa] block"
              >
                <div>
                  <span className="inline-block bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#1c1c1ea8]">
                    STEP 02
                  </span>
                </div>
                <div className="my-3 h-px w-full bg-[#eeeef0]" />
                <div className="text-[15.5px] font-medium tracking-[-0.02em] text-[#1c1c1e] group-hover:underline">
                  Lead Intelligence ({c.pending_reviews} pending)
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-[#1c1c1ea8]">
                  Run Research LLM + PPLX-Decider, inspect verified citations, and approve or
                  challenge scores.
                </p>
              </Link>

              <Link
                href="/outreach"
                className="group bg-white p-5 transition-colors hover:bg-[#fafafa] block"
              >
                <div>
                  <span className="inline-block bg-[#f5f5f6] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#1c1c1ea8]">
                    STEP 03
                  </span>
                </div>
                <div className="my-3 h-px w-full bg-[#eeeef0]" />
                <div className="text-[15.5px] font-medium tracking-[-0.02em] text-[#1c1c1e] group-hover:underline">
                  Outreach Workspace ({c.outreach_drafts} drafts)
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.45] text-[#1c1c1ea8]">
                  Draft evidence-grounded emails &amp; LinkedIn notes strictly for Founder-Approved
                  leads.
                </p>
              </Link>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
