import { DeveloperSection } from "@/components/marketing/developer-section";
import { ControlRoomShowcase } from "@/components/marketing/control-room-showcase";
import { FaqSection } from "@/components/marketing/faq-section";
import { FeatureGrid } from "@/components/marketing/feature-grid";
import { FinalCta } from "@/components/marketing/final-cta";
import { Hero } from "@/components/marketing/hero";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PricingSection } from "@/components/marketing/pricing-section";
import { ProblemSection } from "@/components/marketing/problem-section";
import { QieSection } from "@/components/marketing/qie-section";
import { ToolMarquee } from "@/components/marketing/tool-marquee";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ControlRoomShowcase />
      <ToolMarquee />
      <ProblemSection />
      <FeatureGrid />
      <HowItWorks />
      <DeveloperSection />
      <QieSection />
      <PricingSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}
