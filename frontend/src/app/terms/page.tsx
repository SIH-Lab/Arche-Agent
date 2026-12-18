import type { Metadata } from "next";
import React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing use of the Arche AI founder intelligence prototype, AI output limitations, human judgment rules, and acceptable use.",
};

const TERMS_SECTIONS = [
  {
    title: "1. Prototype & Legal Review Notice",
    body: "These Terms of Service are provided as a structured draft for the Arche prototype and demonstration environment. They should be reviewed and approved by qualified legal counsel prior to production commercialization.",
  },
  {
    title: "2. Scope of Service",
    body: "Arche provides software workflows for Ideal Customer Profile management, public or user-supplied company research, deterministic qualification scoring, source verification, founder decision review, and draft outreach generation.",
  },
  {
    title: "3. AI Output Limitations",
    body: "Outputs produced by Research LLMs or Decision Models may contain omissions, outdated public source details, or misclassifications. Model confidence is never a guarantee of factual accuracy. Users must inspect linked source excerpts and verify critical facts directly before making commercial decisions.",
  },
  {
    title: "4. Mandatory Human Judgment",
    body: "Arche is a decision-support system, not an autonomous sales agent. The founder remains solely accountable for business decisions, approving or rejecting prospects, validating pricing or compliance suitability, and reviewing every communication prior to external delivery. Automated outreach sending is disabled.",
  },
  {
    title: "5. Third-Party & Local Model Providers",
    body: "Depending on deployment configuration, inference may execute locally via Ollama or over OpenRouter's free endpoint (`perplexity/pplx-decider-flash-v1.3:free`). Availability, rate limits, and third-party provider terms govern remote endpoints; Arche does not guarantee uptime of external model providers.",
  },
  {
    title: "6. Data Ownership & Acceptable Use",
    body: "You retain ownership of uploaded CSV lists, ICP criteria, company notes, and approved outreach drafts created inside your workspace. You agree not to use Arche to scrape unauthorized private profiles, circumvent authentication or network protections, or generate unsolicited unlawful bulk messaging.",
  },
  {
    title: "7. Synthetic Demo Data",
    body: "Preloaded sample records (such as the synthetic Indian private university dataset) are provided solely to demonstrate workflow functionality and must not be represented as real-world customer endorsements or live outreach benchmarks.",
  },
];

export default function TermsOfServicePage() {
  return (
    <div className="arche-site flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-white">
        <section className="border-b border-[#eeeef0]">
          <div className="arche-rail-wrap">
            <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-24">
              <div className="mx-auto max-w-3xl text-center">
                <span className="inline-block bg-[#f5f5f6] px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                  TERMS · DRAFT FOR LEGAL REVIEW
                </span>
                <h1 className="arche-h1 mt-5 text-[#1c1c1e]">Terms of Service</h1>
                <p className="arche-body mt-4 text-[#1c1c1e66]">
                  Last updated December 18, 2026
                </p>
              </div>

              <div className="mx-auto mt-16 max-w-2xl space-y-10 border-t border-[#eeeef0] pt-12">
                {TERMS_SECTIONS.map((sec) => (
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
