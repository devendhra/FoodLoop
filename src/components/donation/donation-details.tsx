"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, BadgeCheck, CalendarClock, MapPin, Scale, Store, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { FoodThumb } from "./food-thumb";
import { FavoriteButton } from "./favorite-button";
import { ExpiryCountdown } from "./expiry-countdown";
import { RequestFoodButton } from "./request-food-button";
import { DonationsMap } from "@/components/maps/donations-map-dynamic";
import { useDonation } from "@/hooks/use-donations";
import { FetchError } from "@/lib/fetcher";
import { formatDateTime, formatTime } from "@/lib/format";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

function Info({ icon: Icon, label, value }: { icon: typeof Utensils; label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-card p-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

export function DonationDetails({ id }: { id: string }) {
  const { data: d, isPending, isError, error, refetch } = useDonation(id);
  const [active, setActive] = useState(0);

  const back = (
    <Link href="/find-food" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" aria-hidden /> Back to Find Food
    </Link>
  );

  if (isError) {
    return (
      <>
        {back}
        <ErrorState
          message={error instanceof FetchError && error.status === 404 ? "This donation could not be found." : error.message}
          onRetry={error instanceof FetchError && error.status === 404 ? undefined : () => refetch()}
        />
      </>
    );
  }

  if (isPending) {
    return (
      <>
        {back}
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </>
    );
  }

  const images = d.images;
  return (
    <>
      {back}
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <motion.div
            key={active}
            initial={{ clipPath: "inset(0 100% 0 0 round 24px)", scale: 1.08 }}
            animate={{ clipPath: "inset(0 0% 0 0 round 24px)", scale: 1 }}
            transition={{ duration: 0.9, ease: easeOut }}
            className="overflow-hidden rounded-3xl shadow-soft"
          >
            <FoodThumb src={images[active]} alt={d.title} foodType={d.foodType} preload sizes="(min-width:1024px) 50vw, 100vw" className="aspect-[4/3] w-full" />
          </motion.div>
          {images.length > 1 && (
            <ul className="mt-3 flex gap-3">
              {images.map((src, i) => (
                <li key={src}>
                  <button
                    type="button"
                    aria-label={`Show photo ${i + 1}`}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                    className={cn("overflow-hidden rounded-xl border-2", i === active ? "border-primary" : "border-transparent opacity-70")}
                  >
                    <FoodThumb src={src} alt={`${d.title} photo ${i + 1}`} foodType={d.foodType} sizes="96px" className="size-20" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.6, ease: easeOut }} className="space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold md:text-3xl">{d.title}</h1>
              <div className="mt-2 flex flex-wrap gap-2">
                <Badge tone="green">{d.foodType}</Badge>
                <Badge tone="gray">{d.category}</Badge>
                <StatusBadge status={d.status} />
              </div>
            </div>
            <FavoriteButton id={d.id} className="size-10 border" />
          </div>

          {d.description && <p className="text-sm leading-relaxed text-muted-foreground">{d.description}</p>}

          <ExpiryCountdown expiresAt={d.expiresAt} />

          <div className="grid gap-3 sm:grid-cols-2">
            <Info icon={Utensils} label="Quantity" value={`${d.quantityMeals} meals`} />
            <Info icon={Scale} label="Weight" value={d.quantityKg ? `${d.quantityKg} kg` : "Not specified"} />
            <Info icon={CalendarClock} label="Pickup window" value={`${formatTime(d.pickupWindowStart)} – ${formatTime(d.pickupWindowEnd)}`} />
            <Info icon={MapPin} label="Pickup location" value={d.pickupAddress} />
          </div>

          <Card className="flex items-center gap-4 p-4">
            <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
              <Store className="size-6" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-muted-foreground">Donor</p>
              <p className="truncate font-bold">{d.donor.organization ?? d.donor.name}</p>
              {d.donor.isVerified && (
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  <BadgeCheck className="size-3.5" aria-hidden /> Verified Donor
                </p>
              )}
            </div>
            <p className="hidden text-right text-xs text-muted-foreground sm:block">Listed {formatDateTime(d.createdAt)}</p>
          </Card>

          <RequestFoodButton donationId={d.id} status={d.status} size="lg" />
        </motion.div>
      </div>

      <section aria-label="Pickup location map" className="mt-8">
        <h2 className="mb-3 text-lg font-bold">Pickup location</h2>
        <DonationsMap donations={[d]} className="h-72 w-full rounded-2xl" />
      </section>
    </>
  );
}
