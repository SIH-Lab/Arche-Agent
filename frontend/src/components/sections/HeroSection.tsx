import React from "react";
import { HeroConveyorAnimation } from "@/components/graphics/HeroConveyorAnimation";
import { SplitButton } from "@/components/ui/SplitButton";

export function HeroSection() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner arche-iso-grid-bg relative flex min-h-[600px] lg:min-h-[660px] flex-col justify-between overflow-hidden border-[#eeeef0]">
          {/* Animated Isometric Conveyor Pipeline in main upper/center canvas */}
          <div className="relative z-10 arche-content-pad pt-6 sm:pt-8">
            <HeroConveyorAnimation />
          </div>

          {/* Bottom-left Hero Text & Bottom-right Split CTA fixed in Kairox Hero positions */}
          <div className="relative z-10 border-t border-[#eeeef0]/80 arche-content-pad pt-8 pb-10 sm:pt-10 sm:pb-12">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-4">
                <h1 className="text-[34px] sm:text-[46px] lg:text-[56px] font-normal leading-[1.08] tracking-[-0.04em] text-[#1c1c1e]">
                  Build with clarity.
                  <br />
                  Make every decision count.
                </h1>

                <p className="arche-body max-w-lg text-[#1c1c1ea8]">
                  Research markets, validate assumptions, discover customers, and make better
                  decisions with an AI-powered co-founder built for founders.
                </p>
              </div>

              <div className="shrink-0">
                <SplitButton
                  href="/dashboard"
                  label="Explore Arche"
                  variant="dark-on-light"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
