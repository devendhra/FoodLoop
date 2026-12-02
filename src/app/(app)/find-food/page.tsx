import type { Metadata } from "next";
import { FindFoodView } from "@/components/donation/find-food-view";

export const metadata: Metadata = { title: "Find Food" };

export default function FindFoodPage() {
  return <FindFoodView />;
}
