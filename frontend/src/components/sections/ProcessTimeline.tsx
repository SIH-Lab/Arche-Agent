import React from "react";
import { RevealSection } from "@/components/ui/MotionPrimitives";

const PROCESS_STEPS = [
  {
    badge: "STEP 01",
    title: "Define",
    description:
      "Describe your startup, target customer, exclusion rules, and weighted Ideal Customer Profile criteria.",
  },
  {
    badge: "STEP 02",
    title: "Research",
    description:
      "Arche collects company profiles, buying signals, and exact source excerpts from public or supplied sources.",
  },
  {
    badge: "STEP 03",
    title: "Evaluate",
    description:
      "AI qualifies evidence against criteria while deterministic Python scoring keeps recommendations transparent.",
  },
  {
    badge: "STEP 04",
    title: "Decide",
    description:
      "The founder reviews evidence gaps, challenges disagreements, and approves next actions before outreach unlocks.",
  },
];

export function ProcessTimeline() {
  return (
    <section id="how-it-works" className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-28">
          <RevealSection>
            <div className="max-w-xl">
              <h2 className="arche-h2 text-[#1c1c1e]">
                From uncertainty
                <br />
                <span className="text-[#1c1c1e66]">to a validated decision.</span>
              </h2>
              <p className="arche-body mt-4 max-w-md text-[#1c1c1ea8]">
                One workflow at a time, grounded in your source documents, with a founder signing
                off where it matters.
              </p>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step) => (
                <div key={step.badge} className="flex flex-col">
                  <div>
                    <span className="inline-block bg-[#f5f5f6] px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                      {step.badge}
                    </span>
                  </div>
                  <div className="my-5 h-px w-full bg-[#eeeef0]" />
                  <h3 className="arche-h3 text-[#1c1c1e]">{step.title}</h3>
                  <p className="arche-body mt-3 text-sm text-[#1c1c1ea8]">{step.description}</p>
                </div>
              ))}
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
