import type { Metadata } from "next";
import React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Arche collects, stores, processes, and protects founder account data, uploaded company records, and AI evaluation logs.",
};

const PRIVACY_SECTIONS = [
  {
    title: "1. Draft Notice & Scope",
    body: "This Privacy Policy describes how the Arche prototype application handles data across the public landing site, demo inquiry form, and authenticated founder workspace. Please review this document with legal counsel before deploying in commercial production.",
  },
  {
    title: "2. Information You Provide",
    body: "When you create an account, sign into the workspace, or submit a demo request on /book-a-demo, Arche collects and stores the fields you provide: full name, work email, hashed password credentials (for registered workspace users), company or startup name, role, industry, product interest, startup stage, ICP criteria, and inquiry notes.",
  },
  {
    title: "3. Lead Records, Uploaded Documents & Research Data",
    body: "Arche stores prospect company names, public website URLs, uploaded CSV records, extracted research profiles, exact source excerpts, qualification criteria scores, challenge history, outreach drafts, time measurements, and audit logs inside the application SQLite database. Arche prioritizes company-level business information and intentionally avoids scraping private LinkedIn profiles or unauthorized personal contact records.",
  },
  {
    title: "4. AI Processing & Third-Party Providers",
    body: "Arche operates with a hybrid local/free-tier architecture. Research extraction and outreach drafting run locally via Ollama (`qwen3:8b` or `mistral:7b-instruct`) when running on your local machine or server, keeping those source excerpts local. Structured qualification checks may call OpenRouter (`perplexity/pplx-decider-flash-v1.3:free`) when an `OPENROUTER_API_KEY` is configured by the operator, or fall back explicitly to the local model when enabled.",
  },
  {
    title: "5. Security Controls & URL Fetching",
    body: "All authenticated workspace API routes enforce bearer token ownership checks scoped to your user account. Public URL research includes server-side SSRF filtering to block private IP ranges, loopback interfaces, and blocked social domains, as well as prompt-injection detection on untrusted web text.",
  },
  {
    title: "6. Retention & Data Deletion",
    body: "Data remains persisted in the local application database until you delete individual leads/ICPs through the workspace APIs or reset the database volume. You can inspect audit logs and remove specific prospect records at any time from your authenticated account.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="arche-site flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-white">
        <section className="border-b border-[#eeeef0]">
          <div className="arche-rail-wrap">
            <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-24">
              <div className="mx-auto max-w-3xl text-center">
                <span className="inline-block bg-[#f5f5f6] px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                  POLICY
                </span>
                <h1 className="arche-h1 mt-5 text-[#1c1c1e]">Privacy Policy</h1>
                <p className="arche-body mt-4 text-[#1c1c1e66]">
                  Last updated December 18, 2026
                </p>
              </div>

              <div className="mx-auto mt-16 max-w-2xl space-y-10 border-t border-[#eeeef0] pt-12">
                {PRIVACY_SECTIONS.map((sec) => (
                  <article key={sec.title} className="space-y-3">
                    <h2 className="arche-h3 text-[#1c1c1e]">{sec.title}</h2>
                    <p className="arche-body text-[#1c1c1ea8]">{sec.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
