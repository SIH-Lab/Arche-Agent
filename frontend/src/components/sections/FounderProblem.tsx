import React from "react";
import { FounderProblemStackSvg } from "@/components/graphics/ArcheIllustrations";
import { AnimatedCounter, RevealSection } from "@/components/ui/MotionPrimitives";

const ILLUSTRATIVE_FRICTION_ROWS = [
  { task: "Market research", hours: 6 },
  { task: "Lead discovery", hours: 8 },
  { task: "Assumption validation", hours: 4 },
  { task: "Decision preparation", hours: 4 },
];

export function FounderProblem() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0]">
          <div className="arche-content-pad pt-20 pb-14">
            <RevealSection>
              <h2 className="arche-h2 text-[#1c1c1e]">
                Founders spend too much time guessing.
              </h2>
              <p className="arche-body mt-4 max-w-lg text-[#1c1c1ea8]">
                Research scattered across tabs. Customer assumptions without evidence. Leads that
                never get qualified. Decisions made without a clear picture.
              </p>
            </RevealSection>
          </div>

          <div className="border-t border-[#eeeef0] grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-[#eeeef0] bg-white px-6 py-14">
              <FounderProblemStackSvg />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between divide-y divide-[#eeeef0]">
              {ILLUSTRATIVE_FRICTION_ROWS.map((row) => (
                <div
                  key={row.task}
                  className="flex items-center justify-between px-6 sm:px-10 py-6"
                >
                  <span className="arche-body text-[#1c1c1e]">{row.task}</span>
                  <div className="arche-body text-[#1c1c1e]">
                    −<AnimatedCounter target={row.hours} suffix=" h" />{" "}
                    <span className="text-[#1c1c1e66]">/ week</span>
                  </div>
                </div>
              ))}

              <div className="bg-[#1c1c1e] px-6 sm:px-10 py-9 text-white">
                <span className="block text-[40px] font-normal leading-none tracking-tight text-white">
                  ≈<AnimatedCounter target={22} suffix=" h" />
                </span>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/65">
                  Illustrative weekly hours lost by early-stage teams on manual prospect lookup
                  and research Arche turns into evidence-backed workflows.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
