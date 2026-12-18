"use client";

import React, { useState } from "react";

/**
 * Pure vector SVG representation traced symmetrically from White Arch and Sparkle Logo.png.
 * Renders with hairline retina precision at navbar (20px) and oversized footer (64px) sizes.
 */
export function ArcheMark({
  className = "",
  light = false,
  height = 20,
}: {
  className?: string;
  light?: boolean;
  height?: number;
}) {
  const fill = light ? "#FFFFFF" : "#1C1C1E";
  const width = Math.round((height * 836) / 632);
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 836 632"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M 345 6 Q 345 0 352 0 L 484 0 Q 491 0 491 6 C 544 174.9, 613.6 426.1, 836 420 L 836 617 C 624.7 613.9, 467.6 418.4, 418 228 C 368.4 418.4, 211.3 613.9, 0 617 L 0 420 C 222.4 426.1, 292 174.9, 345 6 Z"
        fill={fill}
      />
      <path
        d="M 418 410 Q 431.5 503.3 524 519 Q 431.5 534.7 418 628 Q 404.5 534.7 312 519 Q 404.5 503.3 418 410 Z"
        fill={fill}
      />
    </svg>
  );
}

export function ArcheLogo({
  className = "",
  light = false,
  compact = false,
  large = false,
}: {
  className?: string;
  light?: boolean;
  compact?: boolean;
  large?: boolean;
}) {
  const fg = light ? "#FFFFFF" : "#1C1C1E";
  const markHeight = large ? 48 : compact ? 16 : 19;
  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <ArcheMark light={light} height={markHeight} />
      <span
        style={{ color: fg, letterSpacing: "-0.045em" }}
        className={
          large
            ? "text-[56px] sm:text-[72px] font-normal leading-none"
            : compact
              ? "text-[18px] font-medium leading-none"
              : "text-[20px] font-medium leading-none"
        }
      >
        Arche
      </span>
    </span>
  );
}

/**
 * Section 3 Isometric Problem Illustration — Continuous animated step highlight across stacks
 */
export function FounderProblemStackSvg() {
  const cols = [
    { x: 56, y: 120, layers: 5 },
    { x: 126, y: 92, layers: 6 },
    { x: 196, y: 132, layers: 4 },
    { x: 266, y: 80, layers: 7 },
    { x: 336, y: 146, layers: 4 },
  ];

  return (
    <svg
      viewBox="0 0 460 320"
      className="w-full max-w-[430px] h-auto select-none"
      role="img"
      aria-label="Animated isometric illustration of stacked manual research tasks"
    >
      {cols.map((col, cIdx) => {
        const layers = Array.from({ length: col.layers }, (_, i) => i);
        return (
          <g key={cIdx}>
            {layers.map((layerIdx) => {
              const offsetY = col.y + (col.layers - 1 - layerIdx) * 14;
              const isTop = layerIdx === col.layers - 1;
              return (
                <g
                  key={layerIdx}
                  className={isTop ? `arche-stack-top arche-stack-top-${cIdx}` : undefined}
                  stroke={isTop ? undefined : "#DCDCE0"}
                >
                  <polygon
                    points={`${col.x},${offsetY} ${col.x + 34},${offsetY - 17} ${col.x + 68},${offsetY} ${col.x + 34},${offsetY + 17}`}
                    fill="#F7F7F8"
                    strokeWidth="1"
                  />
                  <polygon
                    points={`${col.x},${offsetY} ${col.x + 34},${offsetY + 17} ${col.x + 34},${offsetY + 28} ${col.x},${offsetY + 11}`}
                    fill="#F2F2F4"
                    strokeWidth="1"
                  />
                  <polygon
                    points={`${col.x + 34},${offsetY + 17} ${col.x + 68},${offsetY} ${col.x + 68},${offsetY + 11} ${col.x + 34},${offsetY + 28}`}
                    fill="#EAEAEF"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * 4 Clean Wireframe Isometric Card Graphics matching Kairox Image 4 exactly
 */
export function LeadIntelIsoSvg() {
  return (
    <svg viewBox="0 0 280 140" className="arche-iso-stage w-full h-36" aria-hidden="true">
      {/* Recessed tray */}
      <polygon points="140,100 222,60 140,20 58,60" fill="#212123" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <polygon points="58,60 140,100 140,122 58,82" fill="#1D1D1F" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      <polygon points="140,100 222,60 222,82 140,122" fill="#1A1A1C" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
      {/* Active bright isometric sheet on top */}
      <g className="iso-float-target iso-drop">
        <polygon points="140,84 198,56 140,28 82,56" fill="#252528" stroke="#FFFFFF" strokeWidth="1" />
        <line x1="120" y1="53" x2="158" y2="53" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
        <line x1="115" y1="60" x2="152" y2="60" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function AssumptionIsoSvg() {
  return (
    <svg viewBox="0 0 280 140" className="arche-iso-stage w-full h-36" aria-hidden="true">
      {/* Support platform */}
      <polygon points="140,122 222,82 140,42 58,82" fill="#1D1D1F" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      {/* Queued vertical cards */}
      {[0, 1, 2, 3].map((i) => {
        const dx = i * 16;
        const dy = -i * 8;
        return (
          <g key={i}>
            <polygon
              points={`${90 + dx},${78 + dy} ${138 + dx},${54 + dy} ${138 + dx},${24 + dy} ${90 + dx},${48 + dy}`}
              fill="#212123"
              stroke="rgba(255,255,255,0.26)"
              strokeWidth="1"
            />
          </g>
        );
      })}
      {/* Highlighted active quotation card */}
      <g className="iso-float-target iso-shift-right">
        <polygon
          points="158,64 206,40 206,10 158,34"
          fill="#262629"
          stroke="#FFFFFF"
          strokeWidth="1.1"
        />
        <line x1="170" y1="36" x2="194" y2="24" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function MarketIntelIsoSvg() {
  return (
    <svg viewBox="0 0 280 140" className="arche-iso-stage w-full h-36" aria-hidden="true">
      {/* Grid board */}
      <polygon points="140,126 226,84 140,42 54,84" fill="#1D1D1F" stroke="rgba(255,255,255,0.2)" strokeWidth="1" />
      {/* Supporting bars */}
      <polygon points="94,86 114,76 114,94 94,104" fill="#212123" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <polygon points="166,86 186,76 186,94 166,104" fill="#212123" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <polygon points="120,100 140,90 140,108 120,118" fill="#212123" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      {/* Bright scored pillar */}
      <g className="iso-float-target iso-lift">
        <polygon points="130,30 150,20 170,30 150,40" fill="#2B2B2F" stroke="#FFFFFF" strokeWidth="1" />
        <polygon points="130,30 150,40 150,94 130,84" fill="#252528" stroke="#FFFFFF" strokeWidth="1" />
        <polygon points="150,40 170,30 170,84 150,94" fill="#1E1E21" stroke="#FFFFFF" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function SimulatorIsoSvg() {
  return (
    <svg viewBox="0 0 280 140" className="arche-iso-stage w-full h-36" aria-hidden="true">
      {/* Stacked document sheets matching Kairox Image 4 bottom-right */}
      <polygon points="140,124 214,88 140,52 66,88" fill="#1D1D1F" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
      <polygon points="140,104 214,68 140,32 66,68" fill="#212123" stroke="rgba(255,255,255,0.34)" strokeWidth="1" />
      <g className="iso-float-target iso-lift">
        <polygon points="140,84 214,48 140,12 66,48" fill="#262629" stroke="#FFFFFF" strokeWidth="1.1" />
        <line x1="115" y1="44" x2="165" y2="44" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
        <line x1="110" y1="52" x2="155" y2="52" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function ExperimentIsoSvg() {
  return (
    <svg viewBox="0 0 280 150" className="arche-iso-stage w-full h-36" aria-hidden="true">
      <line x1="76" y1="78" x2="140" y2="78" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <line x1="140" y1="78" x2="206" y2="46" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <line x1="140" y1="78" x2="206" y2="110" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
      <rect x="66" y="68" width="18" height="18" fill="#212123" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
      <rect x="131" y="68" width="18" height="18" fill="#262629" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
      <g className="iso-float-target iso-shift-right">
        <rect x="196" y="36" width="20" height="20" fill="#29292C" stroke="#FFFFFF" strokeWidth="1.1" />
      </g>
      <rect x="196" y="100" width="20" height="20" fill="#212123" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
    </svg>
  );
}

export function InvestorIsoSvg() {
  return (
    <svg viewBox="0 0 280 150" className="arche-iso-stage w-full h-36" aria-hidden="true">
      <rect x="84" y="88" width="28" height="34" fill="#1D1D1F" stroke="rgba(255,255,255,0.24)" strokeWidth="1" />
      <rect x="128" y="64" width="28" height="58" fill="#222225" stroke="rgba(255,255,255,0.38)" strokeWidth="1" />
      <g className="iso-float-target iso-lift">
        <rect x="172" y="36" width="28" height="86" fill="#29292C" stroke="#FFFFFF" strokeWidth="1.1" />
      </g>
    </svg>
  );
}

export function AudienceIcon({ kind }: { kind: string }) {
  const props = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5 };
  switch (kind) {
    case "saas":
      return (
        <svg {...props} aria-hidden="true">
          <rect x="3" y="4" width="18" height="14" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="8" y1="21" x2="16" y2="21" />
        </svg>
      );
    case "ai":
      return (
        <svg {...props} aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" />
          <line x1="12" y1="2" x2="12" y2="6" />
          <line x1="12" y1="18" x2="12" y2="22" />
          <line x1="2" y1="12" x2="6" y2="12" />
          <line x1="18" y1="12" x2="22" y2="12" />
        </svg>
      );
    case "b2b":
      return (
        <svg {...props} aria-hidden="true">
          <rect x="3" y="7" width="8" height="14" />
          <rect x="13" y="3" width="8" height="18" />
          <line x1="6" y1="11" x2="8" y2="11" />
          <line x1="16" y1="7" x2="18" y2="7" />
        </svg>
      );
    case "student":
      return (
        <svg {...props} aria-hidden="true">
          <polygon points="12,3 22,8 12,13 2,8" />
          <path d="M6 10.5V17c0 1.5 2.7 3 6 3s6-1.5 6-3v-6.5" />
        </svg>
      );
    case "accelerator":
      return (
        <svg {...props} aria-hidden="true">
          <polyline points="4 17 10 11 14 15 20 7" />
          <polyline points="15 7 20 7 20 12" />
        </svg>
      );
    default:
      return (
        <svg {...props} aria-hidden="true">
          <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
          <circle cx="12" cy="12" r="2.5" />
        </svg>
      );
  }
}

/**
 * Interactive Section 5 Product Showcase (Real Arche Lead Intelligence Workflow Demo)
 */
const SHOWCASE_LEADS = [
  {
    id: "sahyadri",
    company: "Sahyadri Global University [Synthetic]",
    industry: "Private Higher Education",
    geography: "Pune, Maharashtra, India",
    size: "14,500 students (Verified)",
    fitScore: 84.2,
    coverage: "100% (3/3 verified)",
    status: "Strong fit",
    founderStatus: "Approved",
    sourceUrl: "https://sahyadri-uni-demo.example.edu.in/admissions-report-2026",
    excerpt:
      "Sahyadri Global University currently serves 14,500 enrolled students and manages over 40,000 prospective inquiries manually via spreadsheet queues.",
    criteria: [
      { label: "Industry match (25%)", score: 92, note: "Supported" },
      { label: "Institution size (20%)", score: 88, note: "Supported" },
      { label: "Geography match (15%)", score: 95, note: "Supported" },
      { label: "Problem relevance (20%)", score: 84, note: "Supported" },
      { label: "Buying signals (15%)", score: 70, note: "Partially supported" },
      { label: "Decision-maker role (5%)", score: 65, note: "Supported" },
    ],
  },
  {
    id: "dakshin",
    company: "Dakshin Vidyapeeth University [Synthetic]",
    industry: "Private Higher Education",
    geography: "Coimbatore, Tamil Nadu, India",
    size: "9,200 students (Verified)",
    fitScore: 76.0,
    coverage: "83% (2/3 verified)",
    status: "Potential fit",
    founderStatus: "Pending Review",
    sourceUrl: "https://dakshin-uni-demo.example.edu.in/about/student-factsheet",
    excerpt:
      "Established campus with 9,200 students across engineering and management schools; evaluating unified student engagement tooling for Fall intake.",
    criteria: [
      { label: "Industry match (25%)", score: 90, note: "Supported" },
      { label: "Institution size (20%)", score: 78, note: "Supported" },
      { label: "Geography match (15%)", score: 92, note: "Supported" },
      { label: "Problem relevance (20%)", score: 68, note: "Partially supported" },
      { label: "Buying signals (15%)", score: null, note: "Unknown" },
      { label: "Decision-maker role (5%)", score: 60, note: "Partially supported" },
    ],
  },
  {
    id: "vindhya",
    company: "Vindhya Vocational Polytech [Synthetic]",
    industry: "Technical Training Institute",
    geography: "Indore, Madhya Pradesh, India",
    size: "1,400 students (Verified)",
    fitScore: 34.5,
    coverage: "67% (2/3 verified)",
    status: "Poor fit",
    founderStatus: "Rejected",
    sourceUrl: "https://vindhya-poly-demo.example.edu.in/annual-disclosure",
    excerpt:
      "Annual enrollment stands at 1,400 diploma trainees across three regional workshops, below the >5,000-student ICP threshold.",
    criteria: [
      { label: "Industry match (25%)", score: 45, note: "Partially supported" },
      { label: "Institution size (20%)", score: 15, note: "Below ICP floor" },
      { label: "Geography match (15%)", score: 85, note: "Supported" },
      { label: "Problem relevance (20%)", score: 25, note: "Unsupported" },
      { label: "Buying signals (15%)", score: 20, note: "Unsupported" },
      { label: "Decision-maker role (5%)", score: 30, note: "Partially supported" },
    ],
  },
];

export function ArcheShowcaseWorkspace() {
  const [activeId, setActiveId] = useState<string>("sahyadri");
  const [reviewOverrides, setReviewOverrides] = useState<Record<string, string>>({});
  const lead = SHOWCASE_LEADS.find((l) => l.id === activeId) ?? SHOWCASE_LEADS[0];
  const currentReviewStatus = reviewOverrides[lead.id] ?? lead.founderStatus;

  return (
    <div className="border border-[#eeeef0] bg-white">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Prospect List */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#eeeef0]">
          <div className="flex items-center justify-between border-b border-[#eeeef0] px-5 py-3.5">
            <span className="arche-micro text-[#1c1c1e66]">SYNTHETIC DEMO SHORTLIST</span>
            <span className="arche-mono text-xs text-[#1c1c1e66]">3 records</span>
          </div>
          <div className="divide-y divide-[#eeeef0]">
            {SHOWCASE_LEADS.map((item) => {
              const isSelected = item.id === lead.id;
              const status = reviewOverrides[item.id] ?? item.founderStatus;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveId(item.id)}
                  className={`w-full text-left px-5 py-4 transition-colors ${
                    isSelected ? "bg-[#f5f5f6]" : "bg-white hover:bg-[#fafafa]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#1c1c1e]">{item.company}</span>
                    <span className="arche-mono text-sm font-medium text-[#1c1c1e]">
                      {item.fitScore.toFixed(1)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#1c1c1ea8]">
                    {item.status} · Founder: {status}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Qualification & Evidence Panel */}
        <div className="lg:col-span-8 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#eeeef0] pb-5">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#1c1c1e66]">
                Explicitly synthetic demo record
              </span>
              <h3 className="arche-h3 mt-1 text-[#1c1c1e]">{lead.company}</h3>
              <p className="mt-1 text-sm text-[#1c1c1ea8]">
                {lead.industry} · {lead.geography} · {lead.size}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="border border-[#eeeef0] bg-[#f5f5f6] px-4 py-2">
                <span className="block text-[10px] uppercase tracking-wider text-[#1c1c1ea8]">
                  Score
                </span>
                <span className="arche-mono text-xl font-medium text-[#1c1c1e]">
                  {lead.fitScore.toFixed(1)}
                </span>
              </div>
              <div className="bg-[#1c1c1e] px-4 py-2 text-white">
                <span className="block text-[10px] uppercase tracking-wider text-white/60">
                  Coverage
                </span>
                <span className="text-sm font-medium">{lead.coverage}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {lead.criteria.map((c) => (
              <div
                key={c.label}
                className="flex items-center justify-between border border-[#eeeef0] px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-medium text-[#1c1c1e]">{c.label}</p>
                  <p className="text-[#1c1c1ea8]">{c.note}</p>
                </div>
                <span className="arche-mono font-medium text-[#1c1c1e]">
                  {c.score !== null ? `${c.score}` : "N/A"}
                </span>
              </div>
            ))}
          </div>

          <div className="border border-[#eeeef0] bg-[#f5f5f6] p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-[#1c1c1e66]">
              Verified Source Excerpt · {lead.sourceUrl}
            </p>
            <p className="mt-1.5 text-sm text-[#1c1c1e]">&ldquo;{lead.excerpt}&rdquo;</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#eeeef0] pt-4">
            <div className="text-sm">
              <span className="text-[#1c1c1ea8]">Founder Review: </span>
              <strong className="font-medium text-[#1c1c1e]">{currentReviewStatus}</strong>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Approved", "Challenged", "Rejected"].map((stateLabel) => (
                <button
                  key={stateLabel}
                  type="button"
                  onClick={() =>
                    setReviewOverrides((prev) => ({ ...prev, [lead.id]: stateLabel }))
                  }
                  className={`border px-3 py-1.5 text-xs font-medium transition-colors ${
                    currentReviewStatus === stateLabel
                      ? "border-[#1c1c1e] bg-[#1c1c1e] text-white"
                      : "border-[#eeeef0] bg-white text-[#1c1c1e] hover:bg-[#f5f5f6]"
                  }`}
                >
                  {stateLabel}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
