import React from "react";
import {
  AssumptionIsoSvg,
  LeadIntelIsoSvg,
  MarketIntelIsoSvg,
  SimulatorIsoSvg,
} from "@/components/graphics/ArcheIllustrations";
import { RevealSection } from "@/components/ui/MotionPrimitives";

const CAPABILITY_CARDS = [
  {
    title: "Lead Intelligence",
    description:
      "Prospect URLs and CSV lists are researched and scored against your ICP in minutes.",
    tags: ["DISCOVERY", "ICP"],
    renderSvg: () => <LeadIntelIsoSvg />,
  },
  {
    title: "Evidence Verifier",
    description:
      "Every extracted claim is checked against exact source text, surfacing contradictions and gaps.",
    tags: ["SOURCES", "VERIFY"],
    renderSvg: () => <AssumptionIsoSvg />,
  },
  {
    title: "Decision Review",
    description:
      "Review transparent scores, challenge AI conclusions, and preserve every historical revision.",
    tags: ["JUDGMENT", "AUDIT"],
    renderSvg: () => <MarketIntelIsoSvg />,
  },
  {
    title: "Outreach & Export",
    description:
      "Personalized drafts and evidence reports unlock only after explicit founder approval.",
    tags: ["DRAFTS", "PDF"],
    renderSvg: () => <SimulatorIsoSvg />,
  },
];

export function WorkflowCards() {
  return (
    <section id="platform" className="border-b border-white/12 bg-[#1c1c1e] text-white">
      <div className="arche-rail-wrap">
        <div className="arche-rail-inner border-[#ffffff1f] arche-content-pad py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left Intro matching Kairox Image 4 exactly */}
            <div className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start space-y-5">
              <h2 className="arche-h2 text-white">
                How Arche powers
                <br />
                your decisions.
              </h2>
              <p className="arche-body max-w-xs text-white/65">
                Four core stages working together. Each one keeps evidence traceable and puts human
                judgment first.
              </p>
            </div>

            {/* Strictly 4 Cards in a seamless 2x2 grid matching Kairox Image 4 */}
            <div className="lg:col-span-8">
              <RevealSection>
                <div className="grid grid-cols-1 gap-px border border-white/[0.08] bg-white/[0.08] md:grid-cols-2">
                  {CAPABILITY_CARDS.map((card) => (
                    <article
                      key={card.title}
                      className="arche-workflow-card flex flex-col justify-between bg-[#212123] p-7 transition-colors hover:bg-[#252528]"
                    >
                      <div>
                        <div className="pt-1 pb-5">{card.renderSvg()}</div>
                        <h3 className="arche-body-medium mt-2 text-white">{card.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/60">
                          {card.description}
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {card.tags.map((tag) => (
                          <span
                            key={tag}
                            className="bg-white/[0.04] px-2 py-1 arche-micro text-white/55"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </RevealSection>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
