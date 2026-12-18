import React from "react";
import { AudienceIcon } from "@/components/graphics/ArcheIllustrations";
import { RevealSection } from "@/components/ui/MotionPrimitives";

const AUDIENCE_CARDS = [
  {
    kind: "saas",
    title: "SaaS",
    tags: ["ICP QUALIFICATION", "OUTREACH GATING"],
  },
  {
    kind: "ai",
    title: "AI startups",
    tags: ["MODEL EVALUATION", "EVIDENCE CHECKS"],
  },
  {
    kind: "b2b",
    title: "B2B services",
    tags: ["ACCOUNT BRIEFING", "PROPOSAL FIT"],
  },
  {
    kind: "student",
    title: "Student teams",
    tags: ["ZERO PAID API", "VALIDATION"],
  },
  {
    kind: "accelerator",
    title: "Accelerators",
    tags: ["COHORT REVIEW", "TRACEABILITY"],
  },
  {
    kind: "indie",
    title: "Independent founders",
    tags: ["SOLO WORKFLOW", "CLARITY"],
  },
];

export function AudienceCards() {
  return (
    <section id="use-cases" className="border-b border-white/12 bg-[#1c1c1e] text-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#ffffff1f] arche-content-pad py-20 lg:py-24">
          <RevealSection>
            <div className="max-w-xl">
              <h2 className="arche-h2 text-white">
                Built for founders. Six kinds of
                <br />
                teams, the same research bottleneck.
              </h2>
            </div>

            {/* Compact small cards matching Kairox Image 7 proportions */}
            <div className="mt-12 grid grid-cols-1 gap-px border border-white/[0.08] bg-white/[0.08] md:grid-cols-2 lg:grid-cols-3">
              {AUDIENCE_CARDS.map((item) => (
                <article
                  key={item.title}
                  className="group flex flex-col justify-between bg-[#212123] p-6 sm:p-7 transition-colors hover:bg-[#252528]"
                >
                  <div className="flex h-9 w-9 items-center justify-center border border-white/[0.08] bg-white/[0.04] text-white/85 transition-transform duration-300 group-hover:-translate-y-0.5">
                    <AudienceIcon kind={item.kind} />
                  </div>

                  <div className="mt-7">
                    <h3 className="text-[22px] font-normal tracking-[-0.025em] leading-[1.2] text-white">
                      {item.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tags.map((t) => (
                        <span
                          key={t}
                          className="bg-white/[0.04] px-2 py-1 arche-micro text-white/55"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
