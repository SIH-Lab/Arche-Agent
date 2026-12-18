import Link from "next/link";
import React from "react";

/**
 * Minimalist Swiss architectural wireframe composition inspired cleanly by Aoutive's CTA band.
 */
function SwissGeometryWireframe() {
  return (
    <svg
      viewBox="0 0 320 320"
      className="w-full max-w-[290px] h-auto select-none text-[#d4d4d8]"
      aria-hidden="true"
    >
      {/* Top-left Quarter Circle Arc */}
      <path
        d="M 20 156 A 136 136 0 0 1 156 20 L 156 156 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Top-right Stacked Triangles */}
      <polygon
        points="228,20 296,88 160,88"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <polygon
        points="228,90 296,156 160,156"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Bottom-left Circle */}
      <circle
        cx="88"
        cy="228"
        r="68"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* Bottom-right Twin Facing Half-Circles */}
      <path
        d="M 160 160 A 68 68 0 0 1 160 296 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M 296 160 A 68 68 0 0 0 296 296 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function FinalCtaSection() {
  return (
    <section className="border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0] bg-white">
          <div className="arche-content-pad py-16 sm:py-20 lg:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              {/* Left Typographic Stack matching Aoutive clean light CTA banner */}
              <div className="lg:col-span-7 space-y-6">
                <h2 className="arche-h1 font-medium text-[#1c1c1e]">
                  Stop guessing.
                  <br />
                  Build with evidence.
                </h2>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-11 items-center justify-center rounded-[6px] bg-[#1c1c1e] px-6 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e] focus-visible:ring-offset-2"
                  >
                    Explore Arche
                  </Link>
                  <Link
                    href="/book-a-demo"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-[6px] border border-[#eeeef0] bg-white px-6 text-sm font-medium text-[#1c1c1ea8] transition-colors hover:border-[#cfcfd2] hover:text-[#1c1c1e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e] focus-visible:ring-offset-2"
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" aria-hidden="true">
                      <polygon points="2,1 9,5 2,9" />
                    </svg>
                    <span>Book a demo</span>
                  </Link>
                </div>
              </div>

              {/* Right Swiss Wireframe Vector Composition */}
              <div className="lg:col-span-5 flex justify-start lg:justify-end">
                <SwissGeometryWireframe />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
