"use client";

import React, { useCallback, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { ICPCriterion, ICPProfile } from "@/lib/types";

const DEFAULT_CRITERIA: ICPCriterion[] = [
  { criterion_key: "industry_match", label: "Industry match", description: "Target industry alignment", weight: 25 },
  { criterion_key: "company_size", label: "Company size", description: "Headcount or student scale range", weight: 20 },
  { criterion_key: "geographic_match", label: "Geographic match", description: "Target geography alignment", weight: 15 },
  { criterion_key: "product_problem_relevance", label: "Product/problem relevance", description: "Relevant problem evidence", weight: 20 },
  { criterion_key: "buying_signal_evidence", label: "Buying-signal evidence", description: "Observed buying signals", weight: 15 },
  { criterion_key: "decision_maker_relevance", label: "Decision-maker relevance", description: "Relevant public leadership roles", weight: 5 },
];

export default function ICPBuilderPage() {
  const [profiles, setProfiles] = useState<ICPProfile[]>([]);
  const [name, setName] = useState("");
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [industry, setIndustry] = useState("");
  const [geography, setGeography] = useState("India");
  const [minSize, setMinSize] = useState(500);
  const [maxSize, setMaxSize] = useState(50000);
  const [customerType, setCustomerType] = useState("");
  const [problem, setProblem] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [roles, setRoles] = useState("");
  const [signals, setSignals] = useState("");
  const [strongThresh, setStrongThresh] = useState(80);
  const [potentialThresh, setPotentialThresh] = useState(60);
  const [weakThresh, setWeakThresh] = useState(40);
  const [criteria, setCriteria] = useState<ICPCriterion[]>(DEFAULT_CRITERIA);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadProfiles = useCallback(async () => {
    const list = await apiFetch<ICPProfile[]>("/api/icp").catch(() => []);
    setProfiles(list);
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch<ICPProfile[]>("/api/icp")
      .then((list) => {
        if (active) setProfiles(list);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const totalWeight = criteria.reduce((acc, c) => acc + Number(c.weight || 0), 0);

  function updateWeight(idx: number, val: number) {
    setCriteria((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, weight: val } : c))
    );
  }

  async function handleLoadSyntheticPreset() {
    setError("");
    setSaving(true);
    try {
      await apiFetch<ICPProfile>("/api/icp/demo-preset", { method: "POST" });
      await loadProfiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load preset");
    } finally {
      setSaving(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (totalWeight !== 100) {
      setError(`Scoring criteria weights must sum to 100 (currently ${totalWeight}).`);
      return;
    }
    setSaving(true);
    try {
      await apiFetch<ICPProfile>("/api/icp", {
        method: "POST",
        body: JSON.stringify({
          name,
          product_name: productName,
          product_description: productDesc,
          target_industry: industry,
          geography,
          min_company_size: minSize,
          max_company_size: maxSize,
          target_customer_type: customerType,
          relevant_business_problem: problem,
          exclusion_criteria: exclusions.split(",").map((s) => s.trim()).filter(Boolean),
          target_decision_maker_roles: roles.split(",").map((s) => s.trim()).filter(Boolean),
          target_buying_signals: signals.split(",").map((s) => s.trim()).filter(Boolean),
          strong_fit_threshold: strongThresh,
          potential_fit_threshold: potentialThresh,
          weak_fit_threshold: weakThresh,
          criteria,
        }),
      });
      setName("");
      setProductName("");
      setProductDesc("");
      await loadProfiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create ICP");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
              Ideal Customer Profile (ICP) Builder
            </h1>
            <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
              Define target segments, exclusion criteria, and transparent Python scoring weights (must sum to 100).
            </p>
          </div>
          <button
            type="button"
            onClick={() => void handleLoadSyntheticPreset()}
            disabled={saving}
            className="shrink-0 px-3.5 py-2 text-xs font-semibold bg-white border border-zinc-950 text-zinc-950 rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            Load Synthetic Demo ICP (Indian Universities)
          </button>
        </div>

        <form onSubmit={handleCreate} className="card-bw p-6 space-y-4">
          <h2 className="text-base font-semibold text-zinc-950">Create New ICP Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                ICP Profile Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Private Universities in India (>5,000 Students)"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Product / Service Sold *
              </label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. AdmitPulse AI"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
              Product Description *
            </label>
            <textarea
              required
              rows={2}
              value={productDesc}
              onChange={(e) => setProductDesc(e.target.value)}
              placeholder="What does your product do and what operational pain does it solve?"
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Target Industry *
              </label>
              <input
                type="text"
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. Higher Education"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Geography *
              </label>
              <input
                type="text"
                required
                value={geography}
                onChange={(e) => setGeography(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Min Size
              </label>
              <input
                type="number"
                min={1}
                value={minSize}
                onChange={(e) => setMinSize(Number(e.target.value))}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Max Size
              </label>
              <input
                type="number"
                min={1}
                value={maxSize}
                onChange={(e) => setMaxSize(Number(e.target.value))}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Target Customer Type
              </label>
              <input
                type="text"
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value)}
                placeholder="e.g. Private & Deemed Universities"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Relevant Business Problem
              </label>
              <input
                type="text"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="e.g. Admissions inquiry drop-off & counselor overload"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Decision-Maker Roles (comma-sep)
              </label>
              <input
                type="text"
                value={roles}
                onChange={(e) => setRoles(e.target.value)}
                placeholder="Director of Admissions, CIO"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Buying Signals (comma-sep)
              </label>
              <input
                type="text"
                value={signals}
                onChange={(e) => setSignals(e.target.value)}
                placeholder="New online degree launch, hiring"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                Exclusion Criteria (comma-sep)
              </label>
              <input
                type="text"
                value={exclusions}
                onChange={(e) => setExclusions(e.target.value)}
                placeholder="K-12 schools, <1000 students"
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="border-t border-zinc-200 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-700">
                Deterministic Python Scoring Weights (Sum = {totalWeight}/100)
              </h3>
              <div className="flex items-center gap-3 text-xs text-zinc-600">
                <span>Strong ≥</span>
                <input
                  type="number"
                  value={strongThresh}
                  onChange={(e) => setStrongThresh(Number(e.target.value))}
                  className="w-14 border border-zinc-300 rounded px-1.5 py-0.5 text-center"
                />
                <span>Potential ≥</span>
                <input
                  type="number"
                  value={potentialThresh}
                  onChange={(e) => setPotentialThresh(Number(e.target.value))}
                  className="w-14 border border-zinc-300 rounded px-1.5 py-0.5 text-center"
                />
                <span>Weak ≥</span>
                <input
                  type="number"
                  value={weakThresh}
                  onChange={(e) => setWeakThresh(Number(e.target.value))}
                  className="w-14 border border-zinc-300 rounded px-1.5 py-0.5 text-center"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {criteria.map((c, idx) => (
                <div key={c.criterion_key} className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-md">
                  <div className="text-xs font-semibold text-zinc-900">{c.label}</div>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={c.weight}
                    onChange={(e) => updateWeight(idx, Number(e.target.value))}
                    className="mt-1.5 w-full border border-zinc-300 rounded px-2 py-1 text-xs font-mono bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 bg-zinc-100 border border-zinc-950 rounded-md text-xs font-medium text-zinc-950">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save ICP Profile"}
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-zinc-950">
            Saved ICP Profiles ({profiles.length})
          </h2>
          {profiles.map((p) => (
            <div key={p.id} className="card-bw p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-mono px-2 py-0.5 bg-zinc-950 text-white rounded mr-2">
                    ICP #{p.id}
                  </span>
                  <span className="font-semibold text-zinc-950">{p.name}</span>
                </div>
                <span className="text-xs font-mono text-zinc-600">
                  Strong ≥{p.strong_fit_threshold} • Potential ≥{p.potential_fit_threshold} • Weak ≥{p.weak_fit_threshold}
                </span>
              </div>
              <p className="text-xs text-zinc-700">
                <strong>Product:</strong> {p.product_name} — {p.product_description}
              </p>
              <div className="text-xs text-zinc-600 flex flex-wrap gap-4">
                <span><strong>Industry:</strong> {p.target_industry}</span>
                <span><strong>Geography:</strong> {p.geography}</span>
                <span><strong>Size:</strong> {p.min_company_size}–{p.max_company_size}</span>
              </div>
              {p.exclusion_criteria.length > 0 && (
                <div className="text-xs text-zinc-600">
                  <strong>Exclusions:</strong> {p.exclusion_criteria.join(" | ")}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                {p.criteria.map((c) => (
                  <span key={c.criterion_key} className="text-[11px] font-mono px-2 py-0.5 bg-zinc-50 border border-zinc-200 rounded">
                    {c.label}: {c.weight}%
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
