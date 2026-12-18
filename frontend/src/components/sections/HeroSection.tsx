import Link from "next/link";
import React from "react";
import { HeroConveyorAnimation } from "@/components/graphics/HeroConveyorAnimation";

export function HeroSection() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner arche-iso-grid-bg relative overflow-hidden border-[#eeeef0]">
          <div className="arche-content-pad pt-10 pb-8 sm:pt-14 sm:pb-10">
            {/* Centered Hero Text & Buttons ON TOP matching Aoutive reference */}
            <div className="mx-auto max-w-2xl text-center space-y-4">
              <h1 className="text-[34px] sm:text-[42px] lg:text-[48px] font-medium leading-[1.1] tracking-[-0.035em] text-[#1c1c1e]">
                Build with clarity.
                <br />
                Make every decision count.
              </h1>

              <p className="mx-auto max-w-lg text-[14px] sm:text-[15px] leading-[1.5] tracking-[-0.01em] text-[#1c1c1ea8]">
                Research markets, validate assumptions, discover customers, and make better
                decisions with an AI-powered co-founder built for founders.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Link
                  href="/dashboard"
                  className="inline-flex h-10 items-center justify-center rounded-[6px] bg-[#1c1c1e] px-5 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e] focus-visible:ring-offset-2"
                >
                  Explore Arche
                </Link>
                <Link
                  href="/book-a-demo"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[6px] border border-[#eeeef0] bg-white px-5 text-sm font-medium text-[#1c1c1ea8] transition-colors hover:border-[#cfcfd2] hover:text-[#1c1c1e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e] focus-visible:ring-offset-2"
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                    <polygon points="2,1 9,5 2,9" />
                  </svg>
                  <span>Book a demo</span>
                </Link>
              </div>
            </div>

            {/* Animated Isometric Conveyor Pipeline BELOW Hero text & CTA */}
            <div className="mt-6 sm:mt-8">
              <HeroConveyorAnimation />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
