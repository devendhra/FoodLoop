"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Clock, MapPin, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FoodThumb } from "./food-thumb";
import { FavoriteButton } from "./favorite-button";
import { RequestFoodButton } from "./request-food-button";
import { expiryInfo } from "@/lib/format";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { DonationDTO } from "@/types";

interface Props {
  donation: DonationDTO;
  distanceKm?: number;
}

const EXPIRY_PILL = {
  green: "bg-card/95 text-primary",
  amber: "bg-warning text-black",
  red: "bg-danger text-white",
} as const;

export function DonationCard({ donation: d, distanceKm }: Props) {
  const exp = expiryInfo(d.expiresAt);
  const expired = exp.tone === "red" && exp.ms <= 0;
  return (
    <motion.article
      layout
      variants={fadeUp}
      exit={{ opacity: 0, scale: 0.92 }}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-lift"
    >
      <div className="relative overflow-hidden">
        <Link href={`/find-food/${d.id}`} aria-label={`View ${d.title}`} className="block">
          <FoodThumb src={d.images[0]} alt={d.title} foodType={d.foodType} className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105" />
        </Link>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent" />
        <Badge tone="gray" className="absolute left-3 top-3 bg-card/95 text-foreground">
          {d.category}
        </Badge>
        <FavoriteButton id={d.id} className="absolute right-3 top-3" />
        <span className={cn("absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm", EXPIRY_PILL[exp.tone === "green" ? "green" : exp.tone === "amber" ? "amber" : "red"])}>
          <Clock className="size-3" aria-hidden /> {expired ? "Expired" : `Expires in ${exp.label}`}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <Link href={`/find-food/${d.id}`} className="line-clamp-1 font-heading text-base font-bold hover:text-primary">
            {d.title}
          </Link>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <span className="line-clamp-1">{d.donor.organization ?? d.donor.name}</span>
            {d.donor.isVerified && <BadgeCheck className="size-3.5 shrink-0 text-primary" aria-label="Verified donor" />}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Utensils className="size-3.5" aria-hidden /> {d.quantityMeals} meals
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden /> {distanceKm !== undefined ? `${distanceKm.toFixed(1)} km away` : d.pickupAddress.split(",").slice(-1)[0].trim()}
          </span>
        </div>
        <div className="mt-auto pt-1">
          <RequestFoodButton donationId={d.id} status={d.status} />
        </div>
      </div>
    </motion.article>
  );
}

export function DonationCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <div className="aspect-[16/10] animate-pulse bg-muted" />
      <div className="space-y-3 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
