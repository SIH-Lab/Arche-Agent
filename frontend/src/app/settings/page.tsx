"use client";

import React, { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";

interface HealthResponse {
  status: string;
  app: string;
  demo_mode: boolean;
  free_tier_policy: string;
  research_llm: {
    available: boolean;
    provider: string;
    configured_model: string;
    configured_model_installed: boolean;
    models: string[];
    error?: string | null;
  };
  decider_model: {
    provider: string;
    endpoint: string;
    model: string;
    api_key_configured: boolean;
    explicit_local_fallback_enabled: boolean;
    local_fallback_model: string;
    access_tier: string;
    is_open_weight: boolean;
  };
}

export default function SettingsPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    apiFetch<HealthResponse>("/api/health").then(setHealth).catch(() => null);
  }, []);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
            Model Architecture &amp; Free-Access Compliance
          </h1>
          <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
            Verify the modular Research LLM (local Ollama) and Decision Model (OpenRouter PPLX-Decider Flash v1.3).
          </p>
        </div>

        {health ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="card-bw p-5 space-y-2 text-xs text-zinc-700">
              <h2 className="text-sm font-medium text-[#1c1c1e]">A. Research LLM (Local Ollama)</h2>
              <div><strong>Provider:</strong> {health.research_llm.provider}</div>
              <div><strong>Configured Model:</strong> <code>{health.research_llm.configured_model}</code></div>
              <div><strong>Status:</strong> {health.research_llm.available ? "Online" : "Offline"}</div>
              <div><strong>Installed:</strong> {health.research_llm.configured_model_installed ? "Yes" : "No"}</div>
              <div><strong>Local Models:</strong> {health.research_llm.models.join(", ") || "None"}</div>
              {health.research_llm.error && (
                <div className="p-2 bg-zinc-100 border border-zinc-950 rounded text-zinc-950 font-medium">
                  {health.research_llm.error}
                </div>
              )}
            </div>

            <div className="card-bw p-5 space-y-2 text-xs text-zinc-700">
              <h2 className="text-sm font-medium text-[#1c1c1e]">B. Decision Model (PPLX-Decider Flash v1.3)</h2>
              <div><strong>Provider:</strong> {health.decider_model.provider}</div>
              <div><strong>Endpoint:</strong> <code>{health.decider_model.endpoint}</code></div>
              <div><strong>Model ID:</strong> <code>{health.decider_model.model}</code></div>
              <div><strong>Access Tier:</strong> {health.decider_model.access_tier}</div>
              <div><strong>Open-Weight:</strong> {health.decider_model.is_open_weight ? "Yes" : "No (Hosted Free API)"}</div>
              <div><strong>OPENROUTER_API_KEY Set:</strong> {health.decider_model.api_key_configured ? "Yes" : "No (Set in .env or toggle explicit local fallback)"}</div>
              <div><strong>Explicit Local Fallback Default:</strong> {health.decider_model.explicit_local_fallback_enabled ? `Enabled (${health.decider_model.local_fallback_model})` : "Disabled (Fail closed unless toggled)"}</div>
            </div>
          </div>
        ) : (
          <div className="card-bw p-6 text-sm text-zinc-500">Loading runtime status...</div>
        )}

        <div className="card-bw p-5 space-y-2 text-xs text-zinc-700">
          <h2 className="text-sm font-medium text-[#1c1c1e]">Responsible AI &amp; Equal Access Guarantees</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Python deterministically calculates all lead scores; the LLM never invents final scores.</li>
            <li>Unknown evidence never converts to a negative zero score and is surfaced via Evidence Coverage %.</li>
            <li>Founder approval never alters evidence verification status; automated outreach sending is permanently disabled.</li>
            <li>Zero paid API fallbacks or silent model substitutions.</li>
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
