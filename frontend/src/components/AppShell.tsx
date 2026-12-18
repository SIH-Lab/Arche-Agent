"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { ArcheMark } from "@/components/graphics/ArcheIllustrations";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Target,
  Search,
  ListChecks,
  Mail,
  BarChart3,
  Settings,
  LogOut,
  Cpu,
} from "lucide-react";
import { apiFetch, clearToken, getToken } from "@/lib/api";

interface AppShellProps {
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/icp", label: "ICP Builder", icon: Target },
  { href: "/discovery", label: "Lead Discovery", icon: Search },
  { href: "/leads", label: "Lead Intelligence & Review", icon: ListChecks },
  { href: "/outreach", label: "Outreach Workspace", icon: Mail },
  { href: "/analytics", label: "Analytics & Time Saved", icon: BarChart3 },
  { href: "/settings", label: "Models & Settings", icon: Settings },
];

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;
    async function ensureAuth() {
      const token = getToken();
      if (!token) {
        try {
          const res = await apiFetch<{ access_token: string }>("/api/auth/demo", {
            method: "POST",
          });
          if (active) {
            localStorage.setItem("fm_token", res.access_token);
          }
        } catch {
          if (active) router.push("/login");
        }
      }
    }
    void ensureAuth();
    return () => {
      active = false;
    };
  }, [router]);

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  return (
    <div className="min-h-screen flex bg-white text-[#1c1c1e] antialiased">
      {/* Architectural White Sidebar matching Landing Navbar */}
      <aside className="w-64 bg-white text-[#1c1c1e] flex flex-col shrink-0 border-r border-[#eeeef0]">
        <div className="h-16 px-6 border-b border-[#eeeef0] flex items-center">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <ArcheMark height={18} />
            <div className="flex items-baseline gap-2">
              <span className="text-[19px] font-medium tracking-[-0.04em] leading-none text-[#1c1c1e]">
                Arche
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-[#1c1c1e66]">
                WORKSPACE
              </span>
            </div>
          </Link>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === "/leads" && pathname.startsWith("/leads/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 text-[13.5px] tracking-[-0.01em] transition-colors ${
                  active
                    ? "bg-[#1c1c1e] text-white font-medium"
                    : "text-[#1c1c1ea8] hover:bg-[#f5f5f6] hover:text-[#1c1c1e] font-normal"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#eeeef0] space-y-2">
          <div className="px-3 py-2.5 bg-[#f5f5f6] border border-[#eeeef0] text-[11px] font-medium text-[#1c1c1ea8] flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-[#1c1c1e] shrink-0" />
            <span>Ollama + PPLX-Decider (:free)</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-[13.5px] text-[#1c1c1ea8] hover:bg-[#f5f5f6] hover:text-[#1c1c1e] transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#fafafa]">
        <header className="h-16 bg-white border-b border-[#eeeef0] px-8 flex items-center justify-between shrink-0 sticky top-0 z-20">
          <div className="text-[13.5px] font-normal tracking-[-0.01em] text-[#1c1c1ea8]">
            Arche Lead Intelligence — Evidence-Backed B2B Discovery &amp; Qualification
          </div>
          <div className="hidden md:flex items-center gap-2 bg-[#f5f5f6] border border-[#eeeef0] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.04em] text-[#1c1c1ea8]">
            Founder Approval Required · Auto-Send Disabled
          </div>
        </header>
        <main className="flex-1 px-6 py-8 sm:px-10 sm:py-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
