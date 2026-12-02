import type { Metadata } from "next";
import { NgoDashboard } from "@/components/dashboard/ngo-dashboard";

export const metadata: Metadata = { title: "NGO Dashboard" };

export default function NgoDashboardPage() {
  return <NgoDashboard />;
}
