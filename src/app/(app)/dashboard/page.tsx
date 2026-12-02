import type { Metadata } from "next";
import { DonorDashboard } from "@/components/dashboard/donor-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <DonorDashboard />;
}
