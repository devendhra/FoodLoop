import type { Metadata } from "next";
import { RequestTracking } from "@/components/donation/request-tracking";

export const metadata: Metadata = { title: "Request Tracking" };

export default async function RequestTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestTracking id={id} />;
}
