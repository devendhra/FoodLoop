"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import type { DonationStatus, RequestStatus } from "@/types";

type Tone = "green" | "amber" | "red" | "blue" | "gray";

const MAP: Record<DonationStatus | RequestStatus, { label: string; tone: Tone }> = {
  available: { label: "Available", tone: "green" },
  requested: { label: "Requested", tone: "amber" },
  accepted: { label: "Accepted", tone: "blue" },
  picked_up: { label: "Picked Up", tone: "blue" },
  completed: { label: "Completed", tone: "green" },
  expired: { label: "Expired", tone: "red" },
  cancelled: { label: "Cancelled", tone: "gray" },
  declined: { label: "Declined", tone: "red" },
};

export function StatusBadge({ status }: { status: DonationStatus | RequestStatus | string }) {
  const entry = MAP[status as DonationStatus] ?? { label: status, tone: "gray" as Tone };
  return (
    <motion.span key={status} layout initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="inline-flex">
      <Badge tone={entry.tone}>{entry.label}</Badge>
    </motion.span>
  );
}
