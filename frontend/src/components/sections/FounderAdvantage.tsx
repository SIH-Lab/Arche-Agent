import React from "react";
import { RevealSection } from "@/components/ui/MotionPrimitives";
import { SplitButton } from "@/components/ui/SplitButton";

export function FounderAdvantage() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Clean Visual Split */}
            <div className="lg:col-span-6 border-b lg:border-b-0 lg:border-r border-[#eeeef0] bg-[#f5f5f6] p-8 sm:p-12 lg:p-16 flex items-center justify-center">
              <div className="w-full max-w-lg border border-[#eeeef0] bg-white p-7 space-y-5">
                {[
                  {
                    field: "ai_recommendation",
                    value: "Strong fit (84.2 / 100)",
                    note: "Deterministic Python weighting over structured criteria.",
                  },
                  {
                    field: "evidence_verification_status",
                    value: "Verified (exact passage match)",
                    note: "Stays independent from founder approval—no silent inflation.",
                  },
                  {
                    field: "founder_review_status",
                    value: "Approved / Challenged / Rejected",
                    note: "Required human gate before any outreach draft unlocks.",
                  },
                ].map((row) => (
                  <div key={row.field} className="border-b last:border-b-0 border-[#eeeef0] pb-4 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <code className="arche-mono text-xs text-[#1c1c1e]">{row.field}</code>
                      <span className="text-xs font-medium text-[#b1715b]">{row.value}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#1c1c1ea8]">{row.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Editorial Split matching Kairox Image 5 */}
            <div className="lg:col-span-6 p-8 sm:p-12 lg:p-16 flex flex-col justify-center">
              <RevealSection>
                <h2 className="arche-h2 text-[#1c1c1e]">
                  Built for clarity.
                  <br />
                  <span className="text-[#1c1c1e66]">Not another dashboard.</span>
                </h2>
                <p className="arche-body mt-5 max-w-md text-[#1c1c1ea8]">
                  Arche brings research, structured reasoning, validation, and founder judgment into
                  one workflow—keeping AI inference strictly separate from verified truth.
                </p>

                <div className="mt-10 grid grid-cols-2 gap-8">
                  <div>
                    <p className="text-[40px] font-normal leading-none tracking-tight text-[#1c1c1e]">
                      100%
                    </p>
                    <p className="mt-2 text-xs text-[#1c1c1e66]">
                      citations matched to source text
                    </p>
                  </div>
                  <div>
                    <p className="text-[40px] font-normal leading-none tracking-tight text-[#1c1c1e]">
                      0
                    </p>
                    <p className="mt-2 text-xs text-[#1c1c1e66]">
                      outreach sends without approval
                    </p>
                  </div>
                </div>

                <div className="mt-10">
                  <SplitButton
                    href="/book-a-demo"
                    label="Book a demo"
                    variant="dark-on-light"
                  />
                </div>
              </RevealSection>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
