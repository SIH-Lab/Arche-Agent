"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArcheMark } from "@/components/graphics/ArcheIllustrations";
import { apiFetch, setToken } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { email, password }
          : { email, full_name: fullName, password };
      const res = await apiFetch<{ access_token: string }>(endpoint, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setToken(res.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoMode() {
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch<{ access_token: string }>("/api/auth/demo", {
        method: "POST",
      });
      setToken(res.access_token);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-editorial-grid flex items-center justify-center p-4">
      <div className="bg-white border border-zinc-950 rounded-xl shadow-sm max-w-md w-full p-6 animate-enter">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 text-xl font-medium text-[#1c1c1e] tracking-[-0.035em]">
              <ArcheMark height={18} />
              <span>Arche Lead Intelligence</span>
            </Link>
            <p className="text-[11px] font-medium text-zinc-500 mt-0.5">
              Evidence-Driven B2B Lead Discovery &amp; Qualification
            </p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 border border-zinc-300 rounded">
            Local Mode
          </span>
        </div>

        <button
          onClick={handleDemoMode}
          disabled={loading}
          className="w-full py-2.5 px-4 bg-zinc-950 text-white text-sm font-semibold rounded-md hover:bg-zinc-800 transition-colors mb-5"
        >
          Continue in Local Demo Mode (1-Click)
        </button>

        <div className="relative flex items-center justify-center mb-5">
          <div className="border-t border-zinc-200 w-full" />
          <span className="bg-white px-3 text-xs text-zinc-400">OR</span>
          <div className="border-t border-zinc-200 w-full" />
        </div>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md border transition-colors ${
              mode === "login"
                ? "bg-zinc-950 text-white border-zinc-950"
                : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-950"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-1.5 text-sm font-medium rounded-md border transition-colors ${
              mode === "register"
                ? "bg-zinc-950 text-white border-zinc-950"
                : "bg-white text-zinc-700 border-zinc-300 hover:border-zinc-950"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-zinc-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-zinc-950"
            />
          </div>

          {error && (
            <div className="text-xs text-zinc-950 bg-zinc-100 border border-zinc-950 rounded-md p-2.5">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 px-4 bg-white border border-zinc-950 text-zinc-950 text-sm font-semibold rounded-md hover:bg-zinc-950 hover:text-white transition-colors"
          >
            {mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
