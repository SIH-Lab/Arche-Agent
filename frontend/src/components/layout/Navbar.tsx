"use client";

import Link from "next/link";
import React, { useState } from "react";
import { ArcheLogo } from "@/components/graphics/ArcheIllustrations";
import { SplitButton } from "@/components/ui/SplitButton";

const NAV_ITEMS = [
  { label: "Platform", href: "/#platform" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Use cases", href: "/#use-cases" },
  { label: "FAQ", href: "/#faq" },
  { label: "Workspace", href: "/dashboard" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#eeeef0] bg-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0]">
          <nav
            aria-label="Primary navigation"
            className="flex h-[64px] md:h-[66px] items-center justify-between px-5 sm:px-8 lg:px-16"
          >
            <Link
              href="/"
              aria-label="Arche homepage"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e]"
              onClick={() => setMenuOpen(false)}
            >
              <ArcheLogo />
            </Link>

            <div className="hidden min-[810px]:flex items-center gap-7 lg:gap-8">
              <div className="flex items-center gap-6 lg:gap-7">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="arche-nav-text text-[#1c1c1e] transition-colors hover:text-[#1c1c1ea8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <Link
                href="/book-a-demo"
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#f5f5f6] px-5 arche-nav-text text-[#1c1c1e] transition-colors hover:bg-[#eaeaed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e]"
              >
                Book a demo
              </Link>
            </div>

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="arche-mobile-menu"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex min-[810px]:hidden h-10 w-10 items-center justify-center border border-[#eeeef0] bg-white text-[#1c1c1e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1c1e]"
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M2.5 6H15.5M2.5 12H15.5" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              )}
            </button>
          </nav>
        </div>
      </div>

      {menuOpen && (
        <div id="arche-mobile-menu" className="min-[810px]:hidden border-t border-[#eeeef0] bg-white">
          <div className="arche-rail-wrap">
            <div className="arche-rail-inner border-[#eeeef0] divide-y divide-[#eeeef0]">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-5 py-4 arche-nav-text text-[#1c1c1e] hover:bg-[#f5f5f6]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="p-5">
                <SplitButton
                  href="/book-a-demo"
                  label="Book a demo"
                  variant="dark-on-light"
                  fullWidth
                  onClick={() => setMenuOpen(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
