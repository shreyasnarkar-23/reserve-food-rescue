import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { LiveImpactStats } from "@/components/landing/LiveImpactStats";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { BenefitsSection } from "@/components/landing/BenefitsSection";
import { ServingsCalculatorPreview } from "@/components/landing/ServingsCalculatorPreview";
import { FoodSafetySection } from "@/components/landing/FoodSafetySection";
import { TestimonialsSection } from "@/components/landing/TestimonialsSection";
import { FaqSection } from "@/components/landing/FaqSection";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <LiveImpactStats />
        <HowItWorks />
        <BenefitsSection />
        <ServingsCalculatorPreview />
        <FoodSafetySection />
        <TestimonialsSection />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
