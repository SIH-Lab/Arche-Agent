"use client";

import React, { useState } from "react";

interface ScenarioItem {
  id: string;
  segment: string;
  badge2: string;
  statement: string;
  roleTitle: string;
  roleSub: string;
  metric1Value: string;
  metric1Label: string;
  metric2Value: string;
  metric2Label: string;
  decisionSummary: string;
  sourceRef: string;
}

const SCENARIOS: ScenarioItem[] = [
  {
    id: "saas-enterprise",
    segment: "B2B SAAS",
    badge2: "LEAD INTELLIGENCE",
    statement:
      "“Instead of guessing which university prospects fit our >5,000-student ICP, Arche matches exact enrollment excerpts and keeps every score transparent before we draft outreach.”",
    roleTitle: "Higher-Education SaaS Workflow",
    roleSub: "Illustrative scenario · Seed-stage B2B team",
    metric1Value: "84.2 / 100",
    metric1Label: "Deterministic ICP fit score",
    metric2Value: "100%",
    metric2Label: "Quotations verified against source",
    decisionSummary:
      "Founder challenged missing CRM timing, triggered reassessment with preserved v1 history, then approved lead for tailored drafting.",
    sourceRef: "sahyadri-uni-demo.example.edu.in",
  },
  {
    id: "student-founder",
    segment: "STUDENT FOUNDER",
    badge2: "ASSUMPTION ENGINE",
    statement:
      "“Free-trial signups looked encouraging, yet Arche flagged contradictory willingness-to-pay evidence and framed a testable validation experiment with failure thresholds.”",
    roleTitle: "Campus Validation Workflow",
    roleSub: "Illustrative scenario · Zero paid API setup",
    metric1Value: "High Risk",
    metric1Label: "Impact × Evidence Gap score",
    metric2Value: "0 credits",
    metric2Label: "Local Ollama inference required",
    decisionSummary:
      "Distinguished founder assertion from direct interview excerpts and blocked launch claims until founder confirmed test criteria.",
    sourceRef: "Local student interview transcripts",
  },
  {
    id: "ai-market",
    segment: "AI STARTUP",
    badge2: "MARKET & EVIDENCE",
    statement:
      "“Scattered notes across 15 prospects now use one consistent rubric, surfacing Unknown fields clearly so we research missing facts instead of trusting AI guesses.”",
    roleTitle: "Design Partner Shortlist Workflow",
    roleSub: "Illustrative scenario · Pre-seed AI founder",
    metric1Value: "3 states",
    metric1Label: "AI, Verification & Review kept separate",
    metric2Value: "CSV + PDF",
    metric2Label: "Reproducible evidence dossier",
    decisionSummary:
      "Separated Unknown buying-signal gaps from verified size & geography fit prior to generating human-reviewed outreach drafts.",
    sourceRef: "Public product disclosures",
  },
];

export function UseCaseCarousel() {
  const [index, setIndex] = useState(0);
  const current = SCENARIOS[index];

  const handlePrev = () => {
    setIndex((prev) => (prev - 1 + SCENARIOS.length) % SCENARIOS.length);
  };

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % SCENARIOS.length);
  };

  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-28">
          {/* Header Row + Desktop 40x40 Controls */}
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <h2 className="arche-h2 text-[#1c1c1e]">
              Founders that stopped
              <br />
              guessing on outreach.
            </h2>

            <div className="hidden min-[810px]:flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous scenario"
                className="flex h-10 w-10 items-center justify-center bg-[#1c1c1e] text-white transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b1715b]"
              >
                ←
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next scenario"
                className="flex h-10 w-10 items-center justify-center bg-[#1c1c1e] text-white transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b1715b]"
              >
                →
              </button>
            </div>
          </div>

          {/* Clean #f5f5f6 Panel matching Kairox Image 8 Proportions */}
          <div className="mt-12 bg-[#f5f5f6] p-8 sm:p-12 lg:p-14">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 flex flex-col justify-between space-y-10">
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-white px-2.5 py-1 arche-micro text-[#1c1c1e]">
                      ILLUSTRATIVE SCENARIO
                    </span>
                    <span className="bg-white px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                      {current.segment}
                    </span>
                    <span className="bg-white px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                      {current.badge2}
                    </span>
                  </div>

                  <p className="text-[20px] sm:text-[22px] font-normal leading-[1.4] tracking-[-0.02em] text-[#1c1c1e]">
                    {current.statement}
                  </p>

                  <div>
                    <p className="text-sm font-medium text-[#1c1c1e]">{current.roleTitle}</p>
                    <p className="text-sm text-[#1c1c1ea8]">{current.roleSub}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 pt-2">
                  <div>
                    <p className="text-3xl font-normal tracking-tight text-[#1c1c1e]">
                      {current.metric1Value}
                    </p>
                    <p className="mt-1 text-xs text-[#1c1c1e66]">{current.metric1Label}</p>
                  </div>
                  <div>
                    <p className="text-3xl font-normal tracking-tight text-[#1c1c1e]">
                      {current.metric2Value}
                    </p>
                    <p className="mt-1 text-xs text-[#1c1c1e66]">{current.metric2Label}</p>
                  </div>
                </div>
              </div>

              {/* Clean Square Architectural Snapshot on Right */}
              <div className="lg:col-span-5">
                <div className="aspect-square w-full bg-[#1c1c1e] p-8 text-white flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-white/12 pb-4">
                    <span className="arche-micro text-white/60">SCENARIO RECORD</span>
                    <span className="arche-mono text-xs text-[#9fd0de]">
                      0{index + 1} / 0{SCENARIOS.length}
                    </span>
                  </div>

                  <div className="space-y-4">
                    <span className="inline-block border border-white/15 bg-white/[0.04] px-2.5 py-1 arche-micro text-[#b1715b]">
                      VERIFIED DECISION TRACE
                    </span>
                    <p className="text-base leading-relaxed text-white/85">
                      {current.decisionSummary}
                    </p>
                  </div>

                  <div className="border-t border-white/12 pt-4 text-xs text-white/50">
                    <span className="block uppercase tracking-wider text-[10px]">
                      Source Basis (Synthetic Example)
                    </span>
                    <span className="arche-mono mt-1 block text-white/75">{current.sourceRef}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex min-[810px]:hidden items-center justify-center gap-2.5">
            {SCENARIOS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Go to scenario ${idx + 1}`}
                onClick={() => setIndex(idx)}
                className={`h-2.5 transition-all ${
                  idx === index ? "w-7 bg-[#1c1c1e]" : "w-2.5 bg-[#cfcfd2]"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
