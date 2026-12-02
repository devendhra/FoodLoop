"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, Phone, Utensils } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { FoodThumb } from "./food-thumb";
import { RequestActions } from "./request-actions";
import { timeAgo } from "@/components/dashboard/recent-activity";
import { fadeUp } from "@/lib/motion";
import type { RequestDTO } from "@/types";

export function RequestRow({ request: r }: { request: RequestDTO }) {
  const counterpart = r.party === "ngo" ? (r.donor.organization ?? r.donor.name) : (r.ngo.organization ?? r.ngo.name);
  const other = r.party === "ngo" ? r.donor.contact : r.party === "donor" ? r.ngo.contact : undefined;
  const latest = r.timestamps.completedAt ?? r.timestamps.pickedUpAt ?? r.timestamps.acceptedAt ?? r.timestamps.declinedAt ?? r.timestamps.requestedAt;
  return (
    <motion.li layout variants={fadeUp} exit={{ opacity: 0, x: -40 }} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4 shadow-soft transition-colors hover:border-primary/30">
      <FoodThumb src={r.donation.images[0]} alt="" foodType={r.donation.foodType} sizes="64px" className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/requests/${r.id}`} className="truncate font-bold hover:text-primary">
            {r.donation.title}
          </Link>
          <StatusBadge status={r.status} />
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {r.code} · {r.party === "ngo" ? "From" : "Requested by"} {counterpart}
        </p>
        <p className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Utensils className="size-3.5" aria-hidden /> {r.donation.quantityMeals} meals
          </span>
          {latest && <span>{timeAgo(latest)}</span>}
          {other?.phone && (
            <a href={`tel:${other.phone.replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
              <Phone className="size-3.5" aria-hidden /> {other.phone}
            </a>
          )}
        </p>
      </div>
      <div className="flex items-center gap-3">
        <RequestActions request={r} />
        <Link href={`/requests/${r.id}`} aria-label={`Track ${r.code}`} className="grid size-9 place-items-center rounded-full border hover:bg-mint">
          <ChevronRight className="size-4" />
        </Link>
      </div>
    </motion.li>
  );
}
