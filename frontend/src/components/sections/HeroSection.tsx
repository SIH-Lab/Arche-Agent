import React from "react";
import { DiagonalShaderBg } from "@/components/ui/DiagonalShaderBg";
import { SplitButton } from "@/components/ui/SplitButton";

export function HeroSection() {
  return (
    <section className="bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner relative flex min-h-[600px] sm:min-h-[680px] lg:min-h-[750px] flex-col justify-end overflow-hidden border-[#ffffff1f] bg-[#070709]">
          <DiagonalShaderBg />

          {/* Architectural mid-frame horizontal hairline matching Kairox reference */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[54%] hidden h-px bg-white/10 lg:block"
          />

          <div className="relative z-10 arche-content-pad pt-40 pb-14 sm:pb-16 lg:pb-20">
            <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-5">
                <h1 className="arche-h1 font-normal text-white">
                  Build with clarity.
                  <br />
                  Make every decision count.
                </h1>

                <p className="arche-body max-w-lg text-white/70">
                  Research markets, validate assumptions, discover customers, and make better
                  decisions with an AI-powered co-founder built for founders.
                </p>
              </div>

              <div className="shrink-0">
                <SplitButton
                  href="/dashboard"
                  label="Explore Arche"
                  variant="light-on-dark"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
