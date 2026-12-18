"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import AppShell from "@/components/AppShell";
import { apiFetch, getApprovedCsvUrl, getApprovedPdfUrl, getToken } from "@/lib/api";
import { DashboardAnalytics, TimeMeasurement } from "@/lib/types";

interface TimeApiResponse {
  total_entries: number;
  total_leads_benchmarked: number;
  total_manual_minutes: number;
  total_elapsed_minutes: number;
  total_time_saved_minutes: number;
  average_saving_percentage: number;
  median_time_saved_minutes: number;
  median_saving_percentage: number;
  measured_count: number;
  user_reported_count: number;
  estimated_count: number;
  methodology_note: string;
  measurements: TimeMeasurement[];
}

export default function AnalyticsAndReportsPage() {
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [timeData, setTimeData] = useState<TimeApiResponse | null>(null);

  const [taskName, setTaskName] = useState("Qualify B2B prospect shortlist");
  const [datasetSize, setDatasetSize] = useState(4);
  const [manualMins, setManualMins] = useState(60);
  const [aiResearchMins, setAiResearchMins] = useState(0.5);
  const [aiQualMins, setAiQualMins] = useState(0.2);
  const [reviewMins, setReviewMins] = useState(6);
  const [correctionMins, setCorrectionMins] = useState(2);
  const [provenance, setProvenance] = useState<"Measured" | "User-reported" | "Estimated">("User-reported");
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    const [an, ts] = await Promise.all([
      apiFetch<DashboardAnalytics>("/api/analytics/dashboard").catch(() => null),
      apiFetch<TimeApiResponse>("/api/time-saved").catch(() => null),
    ]);
    setAnalytics(an);
    setTimeData(ts);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<DashboardAnalytics>("/api/analytics/dashboard").catch(() => null),
      apiFetch<TimeApiResponse>("/api/time-saved").catch(() => null),
    ]).then(([an, ts]) => {
      if (!active) return;
      setAnalytics(an);
      setTimeData(ts);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogTime(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/api/time-saved", {
        method: "POST",
        body: JSON.stringify({
          task_name: taskName,
          dataset_size: datasetSize,
          manual_total_minutes: manualMins,
          ai_research_minutes: aiResearchMins,
          ai_qualification_minutes: aiQualMins,
          founder_review_minutes: reviewMins,
          correction_minutes: correctionMins,
          provenance_label: provenance,
        }),
      });
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function downloadFile(url: string, filename: string) {
    const token = getToken();
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(objUrl);
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              Analytics, Time-Saved Benchmark &amp; Export
            </h1>
            <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
              Conversion funnel, evidence coverage, model latency, founder override rate, and provenance-labeled time saved.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => void downloadFile(getApprovedCsvUrl(), "arche_approved_leads.csv")}
              className="px-4 py-2 text-xs font-medium border border-[#eeeef0] bg-white text-[#1c1c1e] rounded-[6px] hover:border-[#cfcfd2] hover:bg-[#f5f5f6]"
            >
              Export Approved CSV
            </button>
            <button
              type="button"
              onClick={() => void downloadFile(getApprovedPdfUrl(), "arche_lead_intelligence_report.pdf")}
              className="px-4 py-2 text-xs font-medium bg-[#1c1c1e] text-white rounded-[6px] hover:bg-[#2a2a2d]"
            >
              Export Approved PDF
            </button>
          </div>
        </div>

        {analytics && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px border border-[#eeeef0] bg-[#eeeef0]">
              <div className="bg-white p-4">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">Avg Research Latency</div>
                <div className="text-[22px] font-normal tracking-[-0.03em] text-[#1c1c1e] tabular-nums mt-1.5">{analytics.latency_metrics.avg_research_seconds}s</div>
                <div className="text-[11px] text-[#1c1c1e66] mt-0.5">Median: {analytics.latency_metrics.median_research_seconds}s</div>
              </div>
              <div className="bg-white p-4">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">Avg Qualification Latency</div>
                <div className="text-[22px] font-normal tracking-[-0.03em] text-[#1c1c1e] tabular-nums mt-1.5">{analytics.latency_metrics.avg_qualification_seconds}s</div>
                <div className="text-[11px] text-[#1c1c1e66] mt-0.5">Median: {analytics.latency_metrics.median_qualification_seconds}s</div>
              </div>
              <div className="bg-white p-4">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">Founder Override Rate</div>
                <div className="text-[22px] font-normal tracking-[-0.03em] text-[#1c1c1e] tabular-nums mt-1.5">{analytics.founder_override_rate_pct}%</div>
                <div className="text-[11px] text-[#1c1c1e66] mt-0.5">{analytics.counts.challenges_recorded} challenge(s)</div>
              </div>
              <div className="bg-white p-4">
                <div className="text-[10.5px] font-medium uppercase tracking-[0.04em] text-[#1c1c1e66]">Evidence Coverage</div>
                <div className="text-[22px] font-normal tracking-[-0.03em] text-[#1c1c1e] tabular-nums mt-1.5">{analytics.evidence_metrics.average_evidence_coverage_pct}%</div>
                <div className="text-[11px] text-[#1c1c1e66] mt-0.5">
                  {analytics.evidence_metrics.verified_quotations} verified / {analytics.evidence_metrics.unsupported_quotations} unsupported
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card-bw p-5">
                <h2 className="text-sm font-semibold text-zinc-950 mb-3">Lead Conversion Funnel</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.conversion_funnel}>
                      <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#3f3f46" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#3f3f46" }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#09090b" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="card-bw p-5">
                <h2 className="text-sm font-semibold text-zinc-950 mb-3">Qualification Fit Distribution</h2>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.qualification_distribution}>
                      <XAxis dataKey="classification" tick={{ fontSize: 11, fill: "#3f3f46" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#3f3f46" }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#52525b" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleLogTime} className="card-bw p-5 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-950">Log Time-Saved Measurement</h2>
            <input
              type="text"
              required
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full border border-zinc-300 rounded px-2.5 py-1.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-zinc-600 mb-0.5">Dataset Size</label>
                <input
                  type="number"
                  min={1}
                  value={datasetSize}
                  onChange={(e) => setDatasetSize(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-zinc-600 mb-0.5">Manual Total (m)</label>
                <input
                  type="number"
                  min={1}
                  step={0.5}
                  value={manualMins}
                  onChange={(e) => setManualMins(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-zinc-600 mb-0.5">AI Research (m)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={aiResearchMins}
                  onChange={(e) => setAiResearchMins(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-zinc-600 mb-0.5">AI Qualify (m)</label>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={aiQualMins}
                  onChange={(e) => setAiQualMins(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-zinc-600 mb-0.5">Review (m)</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={reviewMins}
                  onChange={(e) => setReviewMins(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
              <div>
                <label className="block text-zinc-600 mb-0.5">Correction (m)</label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={correctionMins}
                  onChange={(e) => setCorrectionMins(Number(e.target.value))}
                  className="w-full border border-zinc-300 rounded px-2 py-1"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-zinc-600 mb-0.5">Provenance Label</label>
              <select
                value={provenance}
                onChange={(e) => setProvenance(e.target.value as "Measured" | "User-reported" | "Estimated")}
                className="w-full border border-zinc-300 rounded px-2 py-1.5 text-xs bg-white"
              >
                <option value="Measured">Measured</option>
                <option value="User-reported">User-reported</option>
                <option value="Estimated">Estimated</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2 bg-zinc-950 text-white text-xs font-semibold rounded-md"
            >
              {saving ? "Saving..." : "Record Time Measurement"}
            </button>
          </form>

          <div className="lg:col-span-2 card-bw p-5 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-950">
              Time-Saved Ledger ({timeData?.total_entries ?? 0} entries • Median Saved: {timeData?.median_time_saved_minutes ?? 0}m)
            </h2>
            {timeData && (
              <p className="text-xs text-zinc-500">{timeData.methodology_note}</p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 text-zinc-500">
                    <th className="py-2 pr-3">Task</th>
                    <th className="py-2 pr-3">Label</th>
                    <th className="py-2 pr-3">Manual</th>
                    <th className="py-2 pr-3">Elapsed</th>
                    <th className="py-2 pr-3">Saved</th>
                    <th className="py-2">%</th>
                  </tr>
                </thead>
                <tbody>
                  {(timeData?.measurements || []).map((m) => (
                    <tr key={m.id} className="border-b border-zinc-100">
                      <td className="py-2 pr-3 font-medium">{m.task_name} (n={m.dataset_size})</td>
                      <td className="py-2 pr-3">
                        <span className="px-2 py-0.5 rounded border border-zinc-300 bg-zinc-50 font-semibold">
                          {m.provenance_label}
                        </span>
                      </td>
                      <td className="py-2 pr-3 font-mono">{m.manual_total_minutes}m</td>
                      <td className="py-2 pr-3 font-mono">{m.total_elapsed_minutes}m</td>
                      <td className="py-2 pr-3 font-mono font-bold">{m.time_saved_minutes}m</td>
                      <td className="py-2 font-mono">{m.saving_percentage}%</td>
                    </tr>
                  ))}
                  {(!timeData || timeData.measurements.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-zinc-500">
                        No benchmark entries logged yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
