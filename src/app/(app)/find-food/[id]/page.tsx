import type { Metadata } from "next";
import { DonationDetails } from "@/components/donation/donation-details";

export const metadata: Metadata = { title: "Donation Details" };

export default async function DonationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DonationDetails id={id} />;
}
