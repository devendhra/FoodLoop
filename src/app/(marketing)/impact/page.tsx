import type { Metadata } from "next";
import { ImpactView } from "@/components/impact/impact-view";

export const metadata: Metadata = {
  title: "Our Impact",
  description:
    "See how FoodLoop is reducing food waste and feeding communities: meals served, food saved, CO₂ reduced and partner NGOs, computed from real donations.",
  openGraph: { title: "FoodLoop Impact", description: "Real Change, One Meal at a Time." },
};

export default function ImpactPage() {
  return <ImpactView />;
}
