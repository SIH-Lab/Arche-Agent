import Link from "next/link";
import React from "react";
import { Accordion, AccordionItemData, RevealSection } from "@/components/ui/MotionPrimitives";

const FAQ_ITEMS: AccordionItemData[] = [
  {
    id: "what-is-arche",
    question: "What is Arche?",
    answer:
      "Arche is an AI-powered founder intelligence and decision-support platform that combines company discovery, market and assumption research, structured qualification, deterministic scoring, and mandatory human approval in one workspace.",
  },
  {
    id: "how-uses-ai",
    question: "How does Arche use AI?",
    answer:
      "Arche separates responsibilities across specialized steps: a Research LLM extracts structured company attributes and problem signals from source text, while a Decision Model evaluates criterion sufficiency—never inventing final numerical scores on its own.",
  },
  {
    id: "discover-real-companies",
    question: "Does Arche discover real companies?",
    answer:
      "You can enter companies manually, import public website URLs, or upload structured CSV datasets. Research runs strictly against fetched public pages or user-supplied records—never fabricating companies or scraping private LinkedIn profiles.",
  },
  {
    id: "lead-intelligence-qualify",
    question: "How does Lead Intelligence qualify prospects?",
    answer:
      "Each prospect is evaluated against your saved Ideal Customer Profile criteria (industry, size, geography, problem relevance, buying signals, decision-maker role). Python computes the weighted 0–100 score deterministically and explicitly flags missing criteria as Unknown rather than guessing.",
  },
  {
    id: "what-is-pplx-decider",
    question: "What is PPLX-Decider?",
    answer:
      "PPLX-Decider Flash v1.3 is the structured qualification model integrated through OpenRouter's free endpoint (`perplexity/pplx-decider-flash-v1.3:free`) to output criterion judgments (`Supported`, `Partially supported`, `Unsupported`, `Unknown`), evidence sufficiency, and contradictions.",
  },
  {
    id: "verify-evidence",
    question: "Can I verify the evidence behind recommendations?",
    answer:
      "Yes. Arche checks extracted quotations deterministically against the retrieved or uploaded source text, storing the source URL, document title, excerpt, retrieval score, and verification status alongside every criterion.",
  },
  {
    id: "automatic-outreach",
    question: "Does Arche send outreach automatically?",
    answer:
      "No. Outreach drafting unlocks only after a founder explicitly approves a qualified lead, and automatic sending is permanently blocked in compliance mode so every message requires human review.",
  },
  {
    id: "data-security",
    question: "Is my business information secure?",
    answer:
      "Uploaded records, ICP criteria, and research logs are stored in your application SQLite database under user ownership with authenticated API routes, SSRF guards against internal network URLs, and prompt-injection redaction on untrusted text.",
  },
  {
    id: "challenge-decisions",
    question: "Can I challenge AI decisions?",
    answer:
      "Yes. From the Human Judgment workflow you can Approve, Reject, Challenge, Edit company records, or Request Additional Research. Challenging triggers a preserved reassessment that keeps the original result alongside what changed.",
  },
  {
    id: "models-integrations",
    question: "Which models and integrations are supported?",
    answer:
      "Arche supports free/open-access inference: local Ollama (`qwen3:8b` or `mistral:7b-instruct` explicit fallback) for research and drafting, plus OpenRouter's free endpoint for `perplexity/pplx-decider-flash-v1.3:free`, with zero hidden paid model fallbacks.",
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="border-b border-[#eeeef0] bg-[#f5f5f6]">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#eeeef0] arche-content-pad py-20 lg:py-28">
          <RevealSection>
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5 lg:sticky lg:top-24 lg:self-start space-y-4">
                <h2 className="arche-h2 text-[#1c1c1e]">
                  Questions,
                  <br />
                  <span className="text-[#1c1c1e66]">answered.</span>
                </h2>
                <p className="arche-body max-w-xs text-[#1c1c1ea8]">
                  Anything else?{" "}
                  <Link
                    href="/book-a-demo"
                    className="text-[#1c1c1e] underline decoration-[#cfcfd2] underline-offset-4 hover:decoration-[#1c1c1e]"
                  >
                    Request a walkthrough
                  </Link>{" "}
                  to see your own ICP live.
                </p>
              </div>

              <div className="lg:col-span-7">
                <Accordion items={FAQ_ITEMS} defaultOpenIds={["what-is-arche"]} />
              </div>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
