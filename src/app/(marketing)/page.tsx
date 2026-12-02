import type { Metadata } from "next";
import { Hero } from "@/components/landing/hero";
import { IntroLoader } from "@/components/landing/intro-loader";
import { ImpactStats } from "@/components/landing/impact-stats";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Showcase } from "@/components/landing/showcase";
import { WhyFoodLoop } from "@/components/landing/why-foodloop";
import { Community } from "@/components/landing/community";
import { Testimonials } from "@/components/landing/testimonials";
import { CtaBanner } from "@/components/landing/cta-banner";
import { connectDB } from "@/lib/db";
import { platformImpact, type PlatformImpact } from "@/lib/impact";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "FoodLoop — Turn Surplus Food Into Someone's Next Meal",
  description:
    "Donate surplus food, connect with verified NGOs and feed communities. FoodLoop reduces food waste with real-time requests, tracking and impact reporting.",
};

async function loadImpact(): Promise<PlatformImpact | null> {
  try {
    await connectDB();
    return await platformImpact();
  } catch {
    return null;
  }
}

export default async function LandingPage() {
  const impact = await loadImpact();
  return (
    <>
      <IntroLoader />
      <div className="space-y-24 pb-8 sm:space-y-32">
        <Hero impact={impact} />
        {impact && <ImpactStats impact={impact} />}
        <HowItWorks />
        <Showcase />
        <WhyFoodLoop />
        <Community partners={impact?.partners ?? []} />
        <Testimonials />
        <CtaBanner />
      </div>
    </>
  );
}
