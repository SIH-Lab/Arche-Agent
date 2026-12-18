import React from "react";
import { HeroConveyorAnimation } from "@/components/graphics/HeroConveyorAnimation";
import { RevealSection } from "@/components/ui/MotionPrimitives";

export function WorkflowConveyorSection() {
  return (
    <section
      aria-label="Automated Arche workflow pipeline"
      className="border-b border-[#eeeef0] bg-white"
    >
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner arche-iso-grid-bg border-[#eeeef0] arche-content-pad py-14 sm:py-16">
          <RevealSection>
            <div className="mx-auto max-w-2xl text-center space-y-2.5">
              <span className="inline-block border border-[#eeeef0] bg-white px-2.5 py-1 arche-micro text-[#1c1c1ea8]">
                AUTONOMOUS QUALIFICATION PIPELINE
              </span>
              <h2 className="arche-h2 text-[#1c1c1e]">
                Sources enter. <span className="text-[#1c1c1e66]">Verified decisions exit.</span>
              </h2>
            </div>

            <div className="mt-8">
              <HeroConveyorAnimation />
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
