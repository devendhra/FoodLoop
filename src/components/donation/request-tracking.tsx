"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Building2, Clock, MapPin, XCircle } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { Timeline } from "@/components/ui/timeline";
import { RequestActions } from "./request-actions";
import { ContactCard } from "./contact-card";
import { TrackingMap } from "@/components/maps/tracking-map-dynamic";
import { useRequest } from "@/hooks/use-requests";
import { FetchError } from "@/lib/fetcher";
import { formatDateTime, haversineKm } from "@/lib/format";
import { fadeUp, stagger } from "@/lib/motion";
import type { RequestDTO, RequestStatus } from "@/types";

const ORDER: RequestStatus[] = ["requested", "accepted", "picked_up", "completed"];
const AVG_SPEED_KMH = 25;

function etaText(r: RequestDTO, km?: number) {
  if (r.status === "declined") return "This request was declined.";
  if (r.status === "requested") return "Waiting for the donor to accept your request.";
  if (r.status === "completed") return `Delivered on ${r.timestamps.completedAt ? formatDateTime(r.timestamps.completedAt) : "—"}.`;
  if (km === undefined) return "Delivery location not available for this NGO.";
  const mins = Math.max(5, Math.round((km / AVG_SPEED_KMH) * 60));
  return `Estimated time ~${mins} min (${km.toFixed(1)} km, straight-line estimate)`;
}

export function RequestTracking({ id }: { id: string }) {
  const { data: r, isPending, isError, error, refetch } = useRequest(id);

  const back = (
    <Link href="/requests" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
      <ArrowLeft className="size-4" aria-hidden /> Back to Requests
    </Link>
  );

  if (isError) {
    const notFound = error instanceof FetchError && error.status === 404;
    return (
      <>
        {back}
        <ErrorState message={notFound ? "This request could not be found." : error.message} onRetry={notFound ? undefined : () => refetch()} />
      </>
    );
  }
  if (isPending) {
    return (
      <>
        {back}
        <Skeleton className="mb-4 h-24 w-full" />
        <div className="grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-80 lg:col-span-3" />
          <Skeleton className="h-80 lg:col-span-2" />
        </div>
      </>
    );
  }

  const km = r.ngo.location ? haversineKm(r.donation.location, r.ngo.location) : undefined;
  const idx = ORDER.indexOf(r.status);
  const steps = [
    { label: "Requested", at: r.timestamps.requestedAt },
    { label: "Accepted", at: r.timestamps.acceptedAt },
    { label: "Picked Up", at: r.timestamps.pickedUpAt },
    { label: "Completed", at: r.timestamps.completedAt },
  ];
  const ngoName = r.ngo.organization ?? r.ngo.name;
  const donorName = r.donor.organization ?? r.donor.name;

  const details: [string, React.ReactNode][] = [
    ["Donation", r.donation.title],
    ["Quantity", `${r.donation.quantityMeals} meals`],
    ["Donor", donorName],
    ["NGO", ngoName],
    ["Mode", r.deliveryMode === "delivery" ? "Delivery" : "Pickup by NGO"],
    ["Status", <StatusBadge key="s" status={r.status} />],
  ];

  return (
    <>
      {back}
      <motion.div variants={stagger(0.1)} initial="hidden" animate="visible" className="space-y-4">
        <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold">Request #{r.code}</h1>
            <p className="text-sm text-muted-foreground">{r.donation.title} · {r.donation.quantityMeals} meals</p>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={r.status} />
            <RequestActions request={r} size="default" />
          </div>
        </motion.div>

        <motion.div variants={fadeUp}>
          <Card className="p-5 md:p-8">
            {r.status === "declined" ? (
              <div className="flex items-center gap-3 text-danger">
                <XCircle className="size-6" aria-hidden />
                <p className="font-semibold">
                  Declined{r.timestamps.declinedAt ? ` on ${formatDateTime(r.timestamps.declinedAt)}` : ""}. The donation is available for other NGOs again.
                </p>
              </div>
            ) : (
              <Timeline steps={steps} current={idx + 1} />
            )}
          </Card>
        </motion.div>

        <div className="grid gap-4 lg:grid-cols-5">
          <motion.div variants={fadeUp} className="lg:col-span-3">
            <Card className="h-full overflow-hidden">
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Live Tracking</CardTitle>
                <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="size-3.5" aria-hidden /> {etaText(r, km)}
                </p>
              </CardHeader>
              <div className="p-3 pt-0">
                <TrackingMap
                  pickup={r.donation.location}
                  pickupLabel={r.donation.pickupAddress}
                  delivery={r.ngo.location}
                  deliveryLabel={ngoName}
                  className="h-80 w-full rounded-xl"
                />
              </div>
              <ul className="space-y-3 px-5 pb-5 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <span className="block font-semibold">Pickup · {donorName}</span>
                    <span className="text-xs text-muted-foreground">{r.donation.pickupAddress}</span>
                  </span>
                </li>
                <li className="flex gap-3">
                  <Building2 className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                  <span>
                    <span className="block font-semibold">Delivery · {ngoName}</span>
                    <span className="text-xs text-muted-foreground">{r.ngo.address ?? "Address not provided"}</span>
                  </span>
                </li>
              </ul>
            </Card>
          </motion.div>

          <motion.div variants={fadeUp} className="space-y-4 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Request Details</CardTitle>
              </CardHeader>
              <dl className="divide-y px-5 pb-4 text-sm">
                {details.map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              {r.note && (
                <p className="mx-5 mb-5 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Note: </span>
                  {r.note}
                </p>
              )}
            </Card>
            <ContactCard request={r} />
          </motion.div>
        </div>
      </motion.div>
    </>
  );
}
