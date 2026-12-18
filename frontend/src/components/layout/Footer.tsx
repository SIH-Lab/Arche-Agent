import Link from "next/link";
import React from "react";
import { ArcheLogo } from "@/components/graphics/ArcheIllustrations";

export function Footer() {
  return (
    <footer className="border-t border-[#eeeef0] bg-white text-[#1c1c1e]">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0]">
          {/* Upper Columns + Right Inquiry Prompt matching Kairox Image 11 */}
          <div className="arche-content-pad grid grid-cols-1 gap-12 py-16 md:grid-cols-12">
            <div className="grid grid-cols-2 gap-10 md:col-span-6">
              <div>
                <p className="arche-micro text-[#1c1c1e66]">MENU</p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link href="/#platform" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      Platform
                    </Link>
                  </li>
                  <li>
                    <Link href="/#how-it-works" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      How it works
                    </Link>
                  </li>
                  <li>
                    <Link href="/#use-cases" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      Use cases
                    </Link>
                  </li>
                  <li>
                    <Link href="/#faq" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      FAQ
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <p className="arche-micro text-[#1c1c1e66]">PRODUCT</p>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <Link href="/book-a-demo" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      Book a demo
                    </Link>
                  </li>
                  <li>
                    <Link href="/dashboard" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      Live Workspace
                    </Link>
                  </li>
                  <li>
                    <Link href="/leads" className="text-[#1c1c1e] hover:text-[#1c1c1ea8]">
                      Lead Intelligence
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="md:col-span-6 md:text-right flex flex-col justify-between">
              <div>
                <p className="arche-h3 text-[#1c1c1e66]">
                  Have a workflow in
                  <br />
                  mind? Tell us about it.
                </p>
                <Link
                  href="/book-a-demo"
                  className="mt-2 inline-block arche-h3 text-[#1c1c1e] hover:opacity-75"
                >
                  Book a demo
                </Link>
              </div>
            </div>
          </div>

          {/* Giant Brand Wordmark + Short Blurb Row */}
          <div className="arche-content-pad flex flex-col gap-8 pt-10 pb-14 md:flex-row md:items-end md:justify-between">
            <ArcheLogo large />
            <p className="max-w-xs text-sm leading-relaxed text-[#1c1c1ea8] md:text-right">
              AI founder intelligence platform. Turn scattered research into evidence-backed,
              founder-approved decisions.
            </p>
          </div>

          {/* Bottom Legal Row */}
          <div className="arche-content-pad flex flex-col gap-3 border-t border-[#eeeef0] py-6 text-xs uppercase tracking-wider text-[#1c1c1e66] sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 ARCHE</span>
            <div className="flex items-center gap-3">
              <Link href="/privacy" className="hover:text-[#1c1c1e]">
                PRIVACY
              </Link>
              <span>·</span>
              <Link href="/terms" className="hover:text-[#1c1c1e]">
                TERMS
              </Link>
            </div>
            <span>EVIDENCE-FIRST AI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
