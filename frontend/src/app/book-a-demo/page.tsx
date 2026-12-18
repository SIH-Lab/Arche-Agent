import type { Metadata } from "next";
import React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { BookDemoForm } from "@/components/sections/BookDemoForm";
import { DiagonalShaderBg } from "@/components/ui/DiagonalShaderBg";

export const metadata: Metadata = {
  title: "Book a Demo",
  description:
    "Schedule an Arche Lead Intelligence walkthrough and explore how evidence-backed AI research accelerates B2B qualification.",
};

export default function BookADemoPage() {
  return (
    <div className="arche-site flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-white">
        <section className="border-b border-[#eeeef0]">
          <div className="arche-rail-wrap">
            <div className="arche-rail-inner border-[#eeeef0] grid grid-cols-1 lg:grid-cols-12">
              {/* Left Shader Column matching Kairox /book-a-call composition */}
              <div className="relative overflow-hidden bg-[#0b0b0d] p-8 sm:p-12 lg:col-span-5 lg:p-14 text-white flex flex-col justify-between">
                <DiagonalShaderBg />
                <div className="relative z-10 space-y-6">
                  <span className="inline-block border border-white/15 bg-white/[0.04] px-2.5 py-1 arche-micro text-white/80">
                    WALKTHROUGH REQUEST
                  </span>
                  <h1 className="arche-h1 text-white">
                    Book a demo.
                    <br />
                    Qualify with evidence.
                  </h1>
                  <p className="arche-body text-white/75">
                    Walk through Arche Lead Intelligence end-to-end with your ICP criteria and
                    sample target accounts.
                  </p>
                </div>

                <ul className="relative z-10 mt-12 space-y-4 border-t border-white/15 pt-8 text-sm text-white/85">
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#9fd0de]" aria-hidden="true" />
                    <span>Inspect Research LLM extraction and PPLX-Decider outputs side-by-side</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#b1715b]" aria-hidden="true" />
                    <span>Review deterministic Python scoring and exact source citation matching</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-white" aria-hidden="true" />
                    <span>Run locally with zero paid API dependency</span>
                  </li>
                </ul>
              </div>

              {/* Right Form Card Column */}
              <div className="bg-[#f5f5f6] p-6 sm:p-10 lg:col-span-7 lg:p-14 flex items-center">
                <div className="w-full max-w-[644px] mx-auto">
                  <BookDemoForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
