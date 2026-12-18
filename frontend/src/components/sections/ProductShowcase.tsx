import React from "react";
import { ArcheShowcaseWorkspace } from "@/components/graphics/ArcheIllustrations";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function ProductShowcase() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-24">
          <RevealSection>
            <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-xl">
                <h2 className="arche-h2 text-[#1c1c1e]">
                  Lead Intelligence
                  <br />
                  <span className="text-[#1c1c1e66]">from URL to founder review.</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-[#1c1c1ea8]">
                Click through a synthetic shortlist to see deterministic Python scoring, verified
                source excerpts, and the human approval gate.
              </p>
            </div>

            <ArcheShowcaseWorkspace />
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
