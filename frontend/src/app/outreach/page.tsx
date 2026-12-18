"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import { apiFetch } from "@/lib/api";
import { Lead, OutreachDraft } from "@/lib/types";

export default function OutreachWorkspacePage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [drafts, setDrafts] = useState<OutreachDraft[]>([]);
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editSubject, setEditSubject] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editLinkedin, setEditLinkedin] = useState("");
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const loadAll = useCallback(async () => {
    const [l, d] = await Promise.all([
      apiFetch<Lead[]>("/api/leads").catch(() => []),
      apiFetch<OutreachDraft[]>("/api/outreach").catch(() => []),
    ]);
    setLeads(l);
    setDrafts(d);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<Lead[]>("/api/leads").catch(() => []),
      apiFetch<OutreachDraft[]>("/api/outreach").catch(() => []),
    ]).then(([l, d]) => {
      if (!active) return;
      setLeads(l);
      setDrafts(d);
    });
    return () => {
      active = false;
    };
  }, []);

  const approvedLeads = leads.filter((l) => l.founder_review_status === "Approved");
  const unapprovedCount = leads.length - approvedLeads.length;

  async function handleGenerate(leadId: number) {
    setGeneratingId(leadId);
    setError("");
    try {
      await apiFetch(`/api/outreach/leads/${leadId}/generate`, { method: "POST" });
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate outreach");
    } finally {
      setGeneratingId(null);
    }
  }

  async function handleDraftDecision(draftId: number, action: "Approve" | "Reject" | "Edit") {
    setError("");
    try {
      const payload: Record<string, unknown> = { action };
      if (action === "Edit") {
        payload.email_subject = editSubject;
        payload.email_body = editBody;
        payload.linkedin_message = editLinkedin;
      }
      await apiFetch(`/api/outreach/${draftId}/decision`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setEditingId(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Draft decision failed");
    }
  }

  function copyDraft(draft: OutreachDraft) {
    const text = `Subject: ${draft.email_subject}\n\n${draft.email_body}\n\n---\nLinkedIn:\n${draft.linkedin_message}`;
    void navigator.clipboard.writeText(text);
    setCopiedId(draft.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-[22px] sm:text-[24px] font-normal leading-[1.15] tracking-[-0.03em] text-[#1c1c1e]">
            Outreach Workspace (Founder-Approved Leads Only)
          </h1>
          <p className="mt-1 text-[13.5px] text-[#1c1c1ea8]">
            Only Founder-Approved leads can enter outreach drafting. Auto-sending is permanently disabled — copy approved drafts manually.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-zinc-100 border border-zinc-950 rounded-md text-xs font-medium text-zinc-950">
            {error}
          </div>
        )}

        <div className="card-bw p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-950">
              Founder-Approved Leads Ready for Outreach ({approvedLeads.length})
            </h2>
            {unapprovedCount > 0 && (
              <span className="text-xs text-zinc-500">
                {unapprovedCount} unapproved lead(s) blocked by human approval gate
              </span>
            )}
          </div>
          {approvedLeads.map((l) => (
            <div
              key={l.id}
              className="p-3 bg-zinc-50 border border-zinc-200 rounded-md flex flex-wrap items-center justify-between gap-2 text-xs"
            >
              <div>
                <Link href={`/leads/${l.id}`} className="font-semibold text-sm text-zinc-950 hover:underline">
                  {l.company_name}
                </Link>
                <span className="ml-2 font-mono text-zinc-600">
                  Score {l.latest_score ?? "N/A"}/100 • Evidence: {l.evidence_verification_status}
                </span>
              </div>
              <button
                type="button"
                disabled={generatingId === l.id}
                onClick={() => void handleGenerate(l.id)}
                className="px-3.5 py-1.5 bg-zinc-950 text-white font-semibold rounded hover:bg-zinc-800 disabled:opacity-50"
              >
                {generatingId === l.id ? "Drafting..." : "Generate Grounded Outreach Draft"}
              </button>
            </div>
          ))}
          {approvedLeads.length === 0 && (
            <p className="text-xs text-zinc-500">
              No Founder-Approved leads yet. Review and approve qualified leads in{" "}
              <Link href="/leads" className="underline text-zinc-950 font-semibold">
                Lead Intelligence
              </Link>.
            </p>
          )}
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-950">
            Generated Outreach Drafts ({drafts.length})
          </h2>
          {drafts.map((d) => {
            const leadName = leads.find((l) => l.id === d.lead_id)?.company_name || `Lead #${d.lead_id}`;
            return (
              <div key={d.id} className="card-bw p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-zinc-950">{leadName}</span>
                    <span className="ml-2 text-xs font-mono px-2 py-0.5 rounded bg-zinc-950 text-white">
                      {d.founder_approval_status}
                    </span>
                    <span className="ml-2 text-[11px] font-mono text-zinc-500">
                      Auto-Send: Disabled ({d.model_used})
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => copyDraft(d)}
                      className="px-2.5 py-1 text-xs font-semibold border border-zinc-300 rounded hover:border-zinc-950"
                    >
                      {copiedId === d.id ? "Copied!" : "Copy Draft"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(editingId === d.id ? null : d.id);
                        setEditSubject(d.email_subject);
                        setEditBody(d.email_body);
                        setEditLinkedin(d.linkedin_message);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold border border-zinc-300 rounded hover:border-zinc-950"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDraftDecision(d.id, "Approve")}
                      className="px-3 py-1 text-xs font-semibold bg-zinc-950 text-white rounded hover:bg-zinc-800"
                    >
                      Approve Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDraftDecision(d.id, "Reject")}
                      className="px-2.5 py-1 text-xs font-semibold border border-zinc-950 rounded hover:bg-zinc-100"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                {editingId === d.id ? (
                  <div className="space-y-2 p-3 bg-zinc-50 border border-zinc-200 rounded text-xs">
                    <input
                      type="text"
                      value={editSubject}
                      onChange={(e) => setEditSubject(e.target.value)}
                      className="w-full border border-zinc-300 rounded px-2.5 py-1.5 bg-white"
                    />
                    <textarea
                      rows={5}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      className="w-full border border-zinc-300 rounded px-2.5 py-1.5 bg-white"
                    />
                    <textarea
                      rows={2}
                      value={editLinkedin}
                      onChange={(e) => setEditLinkedin(e.target.value)}
                      className="w-full border border-zinc-300 rounded px-2.5 py-1.5 bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleDraftDecision(d.id, "Edit")}
                      className="px-3 py-1.5 bg-zinc-950 text-white font-semibold rounded"
                    >
                      Save Draft Edits
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-zinc-50 border border-zinc-200 p-3 rounded space-y-1.5">
                      <div><strong>Email Subject:</strong> {d.email_subject}</div>
                      <div className="whitespace-pre-wrap text-zinc-800">{d.email_body}</div>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-zinc-50 border border-zinc-200 p-3 rounded">
                        <strong>LinkedIn Message Draft:</strong>
                        <p className="mt-1 text-zinc-800">{d.linkedin_message}</p>
                      </div>
                      <div className="bg-white border border-zinc-200 p-3 rounded space-y-1">
                        <div><strong>Reason for Contacting:</strong> {d.reason_for_contacting}</div>
                        <div><strong>CTA:</strong> {d.suggested_cta}</div>
                        <div><strong>Evidence Grounding:</strong> {d.supporting_evidence_used.join(" | ")}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
