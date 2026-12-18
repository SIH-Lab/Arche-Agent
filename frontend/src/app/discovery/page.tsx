"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { ICPProfile, Lead } from "@/lib/types";

export default function LeadDiscoveryPage() {
  const [icps, setIcps] = useState<ICPProfile[]>([]);
  const [selectedIcpId, setSelectedIcpId] = useState<number | "">("");
  const [leads, setLeads] = useState<Lead[]>([]);

  // Manual entry state
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [sourceText, setSourceText] = useState("");

  // Public URL import state
  const [publicUrl, setPublicUrl] = useState("");
  const [urlCompanyName, setUrlCompanyName] = useState("");

  // CSV upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);

  const [allowLocalFallback, setAllowLocalFallback] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    const [icpList, leadList] = await Promise.all([
      apiFetch<ICPProfile[]>("/api/icp").catch(() => []),
      apiFetch<Lead[]>("/api/leads").catch(() => []),
    ]);
    setIcps(icpList);
    if (icpList.length > 0) {
      setSelectedIcpId((prev) => (prev === "" ? icpList[0].id : prev));
    }
    setLeads(leadList);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<ICPProfile[]>("/api/icp").catch(() => []),
      apiFetch<Lead[]>("/api/leads").catch(() => []),
    ]).then(([icpList, leadList]) => {
      if (!active) return;
      setIcps(icpList);
      if (icpList.length > 0) {
        setSelectedIcpId((prev) => (prev === "" ? icpList[0].id : prev));
      }
      setLeads(leadList);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleManualAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoadingAction(true);
    setError("");
    setStatusMsg("");
    try {
      await apiFetch("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          icp_profile_id: selectedIcpId || null,
          company_name: companyName,
          website_url: websiteUrl,
          industry,
          location,
          company_size: companySize,
          raw_source_text: sourceText,
        }),
      });
      setCompanyName("");
      setWebsiteUrl("");
      setIndustry("");
      setLocation("");
      setCompanySize("");
      setSourceText("");
      setStatusMsg("Company added to lead pipeline.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add lead");
    } finally {
      setLoadingAction(false);
    }
  }

  async function handleUrlImport(e: React.FormEvent) {
    e.preventDefault();
    setLoadingAction(true);
    setError("");
    setStatusMsg("");
    try {
      await apiFetch("/api/leads/import-url", {
        method: "POST",
        body: JSON.stringify({
          icp_profile_id: selectedIcpId || null,
          website_url: publicUrl,
          company_name: urlCompanyName,
        }),
      });
      setPublicUrl("");
      setUrlCompanyName("");
      setStatusMsg("Fetched public company website and sanitized text.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import URL");
    } finally {
      setLoadingAction(false);
    }
  }

  async function handleCsvUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!csvFile) return;
    setLoadingAction(true);
    setError("");
    setStatusMsg("");
    try {
      const fd = new FormData();
      fd.append("file", csvFile);
      if (selectedIcpId) fd.append("icp_profile_id", String(selectedIcpId));
      const res = await apiFetch<{ imported_count: number; skipped_duplicates: string[] }>(
        "/api/leads/import-csv",
        { method: "POST", body: fd }
      );
      setCsvFile(null);
      setStatusMsg(
        `Imported ${res.imported_count} leads from CSV (${res.skipped_duplicates.length} duplicates skipped).`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "CSV upload failed");
    } finally {
      setLoadingAction(false);
    }
  }

  async function handleLoadSyntheticLeads() {
    setLoadingAction(true);
    setError("");
    setStatusMsg("");
    try {
      const qs = selectedIcpId ? `?icp_profile_id=${selectedIcpId}` : "";
      const res = await apiFetch<{ imported_count: number; skipped_duplicates: string[] }>(
        `/api/leads/import-synthetic-demo${qs}`,
        { method: "POST" }
      );
      setStatusMsg(
        `Imported ${res.imported_count} clearly labeled synthetic Indian university records (${res.skipped_duplicates.length} skipped).`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo import failed");
    } finally {
      setLoadingAction(false);
    }
  }

  async function runWorkflow(leadId: number) {
    setBusyId(leadId);
    setError("");
    setStatusMsg("");
    try {
      await apiFetch(`/api/workflows/leads/${leadId}/run`, {
        method: "POST",
        body: JSON.stringify({
          icp_profile_id: selectedIcpId || null,
          allow_local_fallback: allowLocalFallback,
        }),
      });
      setStatusMsg(`Completed Research + Qualification workflow for Lead #${leadId}.`);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Workflow run failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              Lead Discovery &amp; Permitted Source Ingestion
            </h1>
            <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
              Add companies manually, import CSV datasets, or fetch permitted public company websites (LinkedIn scraping blocked).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleLoadSyntheticLeads()}
            disabled={loadingAction}
            className="shrink-0 px-3.5 py-2 text-xs font-semibold border border-zinc-950 text-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            Load Synthetic Demo Companies
          </button>
        </div>

        <div className="card-bw p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600">
              Active ICP:
            </label>
            {icps.length > 0 ? (
              <select
                value={selectedIcpId}
                onChange={(e) => setSelectedIcpId(Number(e.target.value))}
                className="border border-zinc-300 rounded-md px-3 py-1.5 text-sm bg-white"
              >
                {icps.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            ) : (
              <Link href="/icp" className="text-sm font-semibold underline">
                + Create an ICP Profile first
              </Link>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={allowLocalFallback}
              onChange={(e) => setAllowLocalFallback(e.target.checked)}
            />
            <span>
              Allow explicit local Ollama fallback if OpenRouter PPLX-Decider key is unset/offline
            </span>
          </label>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleManualAdd} className="lg:col-span-2 card-bw p-5 space-y-3">
            <h2 className="text-sm font-semibold text-zinc-950">1. Manual Company Entry</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Company Name *"
                className="border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="Website URL (https://...)"
                className="border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="Industry"
                className="border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location"
                className="border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              placeholder="Company Size (e.g. 12,000 students or 250 employees)"
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste public company overview, brochure text, or announcements for evidence extraction..."
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={loadingAction}
              className="px-4 py-2 bg-zinc-950 text-white text-xs font-semibold rounded-md hover:bg-zinc-800"
            >
              Add Company
            </button>
          </form>

          <div className="space-y-6">
            <form onSubmit={handleUrlImport} className="card-bw p-5 space-y-3">
              <h2 className="text-sm font-semibold text-zinc-950">2. Permitted Public Website Fetch</h2>
              <input
                type="url"
                required
                value={publicUrl}
                onChange={(e) => setPublicUrl(e.target.value)}
                placeholder="https://company-website.com"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={urlCompanyName}
                onChange={(e) => setUrlCompanyName(e.target.value)}
                placeholder="Company Name (optional)"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={loadingAction}
                className="w-full px-4 py-2 bg-zinc-950 text-white text-xs font-semibold rounded-md hover:bg-zinc-800"
              >
                Fetch &amp; Import Public Page
              </button>
            </form>

            <form onSubmit={handleCsvUpload} className="card-bw p-5 space-y-3">
              <h2 className="text-sm font-semibold text-zinc-950">3. CSV Bulk Import</h2>
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-zinc-600 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-zinc-300 file:bg-zinc-50 file:font-semibold"
              />
              <button
                type="submit"
                disabled={loadingAction || !csvFile}
                className="w-full px-4 py-2 border border-zinc-950 text-zinc-950 text-xs font-semibold rounded-md hover:bg-zinc-950 hover:text-white disabled:opacity-40"
              >
                Upload CSV Leads
              </button>
            </form>
          </div>
        </div>

        <div className="card-bw p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950">
              Imported Leads ({leads.length})
            </h2>
            <Link href="/leads" className="text-xs font-semibold underline">
              Open Ranked Lead Shortlist →
            </Link>
          </div>
          <div className="space-y-2">
            {leads.map((l) => (
              <div
                key={l.id}
                className="p-3 bg-zinc-50 border border-zinc-200 rounded-md flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <Link href={`/leads/${l.id}`} className="font-semibold text-sm text-zinc-950 hover:underline">
                    {l.company_name}
                  </Link>
                  <div className="text-zinc-600 mt-0.5">
                    {l.industry || "Industry N/A"} • {l.location || "Location N/A"} • Source: {l.source_type}
                    {l.is_synthetic && (
                      <span className="ml-2 px-1.5 py-0.5 bg-zinc-200 text-zinc-900 rounded font-semibold">
                        SYNTHETIC
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded border border-zinc-300 bg-white font-mono">
                    {l.workflow_stage}
                    {l.latest_score !== null && l.latest_score !== undefined ? ` • ${l.latest_score}/100` : ""}
                  </span>
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => void runWorkflow(l.id)}
                    className="px-3 py-1.5 bg-zinc-950 text-white font-semibold rounded hover:bg-zinc-800 disabled:opacity-50"
                  >
                    {busyId === l.id ? "Running Pipeline..." : "Research & Qualify"}
                  </button>
                  <Link
                    href={`/leads/${l.id}`}
                    className="px-3 py-1.5 border border-zinc-300 bg-white font-semibold rounded hover:border-zinc-950"
                  >
                    Inspect
                  </Link>
                </div>
              </div>
            ))}
            {leads.length === 0 && (
              <p className="text-xs text-zinc-500">
                No leads discovered yet. Add a company above or click &ldquo;Load Synthetic Demo Companies&rdquo;.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
