import React from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { AudienceCards } from "@/components/sections/AudienceCards";
import { FaqSection } from "@/components/sections/FaqSection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { FounderAdvantage } from "@/components/sections/FounderAdvantage";
import { FounderProblem } from "@/components/sections/FounderProblem";
import { HeroSection } from "@/components/sections/HeroSection";
import { LogoMarquee } from "@/components/sections/LogoMarquee";
import { ProcessTimeline } from "@/components/sections/ProcessTimeline";
import { ProductShowcase } from "@/components/sections/ProductShowcase";
import { UseCaseCarousel } from "@/components/sections/UseCaseCarousel";
import { WorkflowCards } from "@/components/sections/WorkflowCards";
import { WorkflowConveyorSection } from "@/components/sections/WorkflowConveyorSection";

export default function HomePage() {
  return (
    <div className="arche-site flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <LogoMarquee />
        <WorkflowConveyorSection />
        <FounderProblem />
        <WorkflowCards />
        <ProductShowcase />
        <FounderAdvantage />
        <ProcessTimeline />
        <AudienceCards />
        <UseCaseCarousel />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <Footer />
    </div>
  );
}
