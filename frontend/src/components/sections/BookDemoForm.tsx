"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { SplitButton } from "@/components/ui/SplitButton";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const HASH_TO_INTEREST: Record<string, string> = {
  "#leads": "Lead Intelligence",
  "#assumptions": "Assumption Validation",
  "#platform": "Full Arche Platform",
};

interface DemoSubmissionSuccess {
  id: number;
  full_name: string;
  work_email: string;
  product_interest: string;
  status: string;
  created_at: string;
}

export function BookDemoForm() {
  const [fullName, setFullName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [founderRole, setFounderRole] = useState("");
  const [industry, setIndustry] = useState("");
  const [productInterest, setProductInterest] = useState("");
  const [startupStage, setStartupStage] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<DemoSubmissionSuccess | null>(null);

  useEffect(() => {
    const applyHash = () => {
      const mapped = HASH_TO_INTEREST[window.location.hash.toLowerCase()];
      if (mapped) {
        setProductInterest(mapped);
      }
    };
    const id = window.requestAnimationFrame(applyHash);
    window.addEventListener("hashchange", applyHash);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("hashchange", applyHash);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!workEmail.includes("@") || !workEmail.split("@")[1]?.includes(".")) {
      setErrorMsg("Please enter a valid work email address.");
      return;
    }
    if (!privacyConsent) {
      setErrorMsg("Please confirm the Privacy Policy acknowledgment before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/demo-requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          work_email: workEmail.trim(),
          company_name: companyName.trim(),
          founder_role: founderRole.trim(),
          industry,
          product_interest: productInterest || "Not sure yet",
          startup_stage: startupStage,
          problem_statement: problemStatement.trim(),
          privacy_consent: privacyConsent,
          website_honeypot: honeypot,
        }),
      });

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        const detail =
          typeof body?.detail === "string"
            ? body.detail
            : Array.isArray(body?.detail)
              ? body.detail.map((d: { msg?: string }) => d.msg).filter(Boolean).join("; ")
              : `Submission failed (${res.status})`;
        setErrorMsg(detail);
        return;
      }

      setSubmittedRecord(body as DemoSubmissionSuccess);
    } catch {
      setErrorMsg(
        "Unable to reach the Arche backend server. Please verify the API service is running and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div
        role="status"
        className="border border-[#eeeef0] bg-white p-8 sm:p-10 space-y-6"
      >
        <span className="inline-block bg-[#1c1c1e] px-2.5 py-1 arche-micro text-white">
          REQUEST LOGGED · #{submittedRecord.id}
        </span>
        <h2 className="arche-h2 text-[#1c1c1e]">Your demo request is saved.</h2>
        <p className="arche-body text-[#1c1c1ea8]">
          Thank you, <strong className="font-medium text-[#1c1c1e]">{submittedRecord.full_name}</strong>.
          Your walkthrough inquiry for{" "}
          <strong className="font-medium text-[#1c1c1e]">
            {submittedRecord.product_interest || "Arche Platform"}
          </strong>{" "}
          has been recorded in the backend database under{" "}
          <span className="arche-mono text-xs">{submittedRecord.work_email}</span>.
        </p>

        <div className="border border-[#eeeef0] bg-[#f5f5f6] p-4 text-xs text-[#1c1c1ea8] space-y-1">
          <p>
            Status: <strong className="text-[#1c1c1e]">{submittedRecord.status}</strong>
          </p>
          <p>
            Want to test the live workspace immediately? Sign in with demo mode directly inside
            the Arche app.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <SplitButton href="/dashboard" label="Open live workspace" variant="dark-on-light" />
          <button
            type="button"
            onClick={() => {
              setSubmittedRecord(null);
              setProblemStatement("");
            }}
            className="text-sm font-medium text-[#1c1c1ea8] underline underline-offset-4 hover:text-[#1c1c1e]"
          >
            Submit another request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#eeeef0] bg-white p-6 sm:p-8 space-y-5"
    >
      {/* Offscreen spam trap */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website_honeypot">Leave this empty</label>
        <input
          id="website_honeypot"
          name="website_honeypot"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="border border-[#b1715b] bg-[#fdf5f2] px-4 py-3 text-sm text-[#7f3c26]"
        >
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-[#1c1c1ea8]">
            Full name <span className="text-[#b1715b]">*</span>
          </label>
          <input
            id="full_name"
            name="full_name"
            type="text"
            required
            autoComplete="name"
            placeholder="Your full name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3.5 text-sm text-[#1c1c1e] placeholder:text-[#1c1c1e66] focus:border-[#1c1c1e] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="work_email" className="block text-sm font-medium text-[#1c1c1ea8]">
            Work email <span className="text-[#b1715b]">*</span>
          </label>
          <input
            id="work_email"
            name="work_email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={workEmail}
            onChange={(e) => setWorkEmail(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3.5 text-sm text-[#1c1c1e] placeholder:text-[#1c1c1e66] focus:border-[#1c1c1e] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="company_name" className="block text-sm font-medium text-[#1c1c1ea8]">
            Company or startup name
          </label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            autoComplete="organization"
            placeholder="Startup name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3.5 text-sm text-[#1c1c1e] placeholder:text-[#1c1c1e66] focus:border-[#1c1c1e] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="founder_role" className="block text-sm font-medium text-[#1c1c1ea8]">
            Founder role
          </label>
          <input
            id="founder_role"
            name="founder_role"
            type="text"
            autoComplete="organization-title"
            placeholder="e.g. Founder & CEO"
            value={founderRole}
            onChange={(e) => setFounderRole(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3.5 text-sm text-[#1c1c1e] placeholder:text-[#1c1c1e66] focus:border-[#1c1c1e] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="industry" className="block text-sm font-medium text-[#1c1c1ea8]">
            Industry
          </label>
          <select
            id="industry"
            name="industry"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3 text-sm text-[#1c1c1e] focus:border-[#1c1c1e] focus:outline-none"
          >
            <option value="">Select industry</option>
            <option value="SaaS">SaaS</option>
            <option value="AI / Developer Tools">AI / Developer Tools</option>
            <option value="EdTech">EdTech</option>
            <option value="B2B Services">B2B Services</option>
            <option value="FinTech">FinTech</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="product_interest" className="block text-sm font-medium text-[#1c1c1ea8]">
            Product interest
          </label>
          <select
            id="product_interest"
            name="product_interest"
            value={productInterest}
            onChange={(e) => setProductInterest(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3 text-sm text-[#1c1c1e] focus:border-[#1c1c1e] focus:outline-none"
          >
            <option value="">Select workflow</option>
            <option value="Lead Intelligence">Lead Intelligence</option>
            <option value="Assumption Validation">Assumption &amp; Experiment Engine</option>
            <option value="Full Arche Platform">Full Arche Platform</option>
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </div>

        <div>
          <label htmlFor="startup_stage" className="block text-sm font-medium text-[#1c1c1ea8]">
            Startup stage
          </label>
          <select
            id="startup_stage"
            name="startup_stage"
            value={startupStage}
            onChange={(e) => setStartupStage(e.target.value)}
            className="mt-2 h-12 w-full border border-[#eeeef0] bg-white px-3 text-sm text-[#1c1c1e] focus:border-[#1c1c1e] focus:outline-none"
          >
            <option value="">Select stage</option>
            <option value="Idea / Student">Idea / Student</option>
            <option value="Pre-seed">Pre-seed</option>
            <option value="Seed">Seed</option>
            <option value="Series A+">Series A+</option>
            <option value="Accelerator / Studio">Accelerator / Studio</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="problem_statement" className="block text-sm font-medium text-[#1c1c1ea8]">
          What problem are you trying to solve?
        </label>
        <textarea
          id="problem_statement"
          name="problem_statement"
          rows={4}
          placeholder="Tell us about your ICP, prospect research workflow, or key startup assumptions."
          value={problemStatement}
          onChange={(e) => setProblemStatement(e.target.value)}
          className="mt-2 w-full resize-none border border-[#eeeef0] bg-white p-3.5 text-sm text-[#1c1c1e] placeholder:text-[#1c1c1e66] focus:border-[#1c1c1e] focus:outline-none"
        />
      </div>

      <div className="flex items-start gap-3 pt-1">
        <input
          id="privacy_consent"
          name="privacy_consent"
          type="checkbox"
          required
          checked={privacyConsent}
          onChange={(e) => setPrivacyConsent(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#1c1c1e]"
        />
        <label htmlFor="privacy_consent" className="text-xs leading-relaxed text-[#1c1c1ea8]">
          I agree that Arche may store my submission details to respond to this walkthrough inquiry
          in accordance with the{" "}
          <Link href="/privacy" className="text-[#1c1c1e] underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </label>
      </div>

      <div className="pt-2">
        <SplitButton
          type="submit"
          disabled={submitting}
          label={submitting ? "Sending request..." : "Send request"}
          variant="dark-on-light"
          fullWidth
        />
      </div>
    </form>
  );
}
