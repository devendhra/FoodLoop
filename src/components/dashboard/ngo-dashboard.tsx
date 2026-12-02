"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Inbox, Leaf, ShieldAlert, Truck, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PillTabs } from "@/components/ui/pill-tabs";
import { StatCard, StatCardSkeleton } from "./stat-card";
import { WelcomeBanner } from "./welcome-banner";
import { RequestRow } from "@/components/donation/request-row";
import { DonationCard, DonationCardSkeleton } from "@/components/donation/donation-card";
import { useNgoStats } from "@/hooks/use-dashboard";
import { useRequests } from "@/hooks/use-requests";
import { useDonations } from "@/hooks/use-donations";
import { haversineKm } from "@/lib/format";
import { stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/types";

const TABS: { key: string; label: string; match: RequestStatus[]; empty: string }[] = [
  { key: "pending", label: "Pending", match: ["requested", "accepted", "picked_up"], empty: "No open requests. Find surplus food to request." },
  { key: "received", label: "Received", match: ["completed"], empty: "Completed deliveries will appear here." },
  { key: "declined", label: "Declined", match: ["declined"], empty: "No declined requests." },
];

function NearbyFood({ location }: { location: { lat: number; lng: number } | null }) {
  const { data, isPending, isError, refetch } = useDonations({ lat: location?.lat, lng: location?.lng, radiusKm: 50, limit: 3 });
  return (
    <section aria-labelledby="nearby-heading" className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="nearby-heading" className="font-heading text-xl font-extrabold">
          {location ? "Nearby Available Food" : "Available Food"}
        </h2>
        <Link href="/find-food" className="text-sm font-semibold text-primary hover:underline">
          Browse all
        </Link>
      </div>
      {isError ? (
        <ErrorState message="Could not load nearby food." onRetry={() => refetch()} />
      ) : isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <DonationCardSkeleton key={i} />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState icon={Utensils} title="Nothing nearby right now" description="New donations are listed all the time. Check back soon." />
      ) : (
        <motion.div variants={stagger(0.08)} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((d) => (
            <DonationCard key={d.id} donation={d} distanceKm={location ? haversineKm(location, d.location) : undefined} />
          ))}
        </motion.div>
      )}
    </section>
  );
}

export function NgoDashboard() {
  const [tab, setTab] = useState("pending");
  const { data: session } = useSession();
  const statsQ = useNgoStats();
  const reqQ = useRequests();
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const items = reqQ.data?.filter((r) => current.match.includes(r.status)) ?? [];

  if (statsQ.isError) return <ErrorState message={statsQ.error.message} onRetry={() => statsQ.refetch()} />;

  const s = statsQ.data;

  return (
    <>
      <WelcomeBanner
        name={session?.user.name ?? undefined}
        email={session?.user.email}
        pending={!session}
        roleLabel="NGO partner"
        status={
          s && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                s.verification === "verified" ? "bg-lime/20 text-lime" : s.verification === "rejected" ? "bg-danger/20 text-red-200" : "bg-warning/20 text-amber-200",
              )}
            >
              {s.verification === "verified" ? "Verified" : s.verification === "rejected" ? "Verification declined" : "Verification pending"}
            </span>
          )
        }
        action={
          <Button asChild size="lg" variant="lime">
            <Link href="/find-food">
              <Utensils /> Find Food
            </Link>
          </Button>
        }
      />

      {s && s.verification !== "verified" && (
        <div role="status" className="mb-5 flex items-start gap-3 rounded-2xl border border-warning/40 bg-warning/10 p-4 text-sm">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />
          <p>
            <span className="font-bold">{s.verification === "rejected" ? "Verification was not approved." : "Your NGO is awaiting verification."}</span>{" "}
            You can browse food now, but you can&apos;t send requests until an admin verifies your organization.
          </p>
        </div>
      )}

      {!s ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div variants={stagger(0.1)} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Requests made" icon={Inbox} value={s.stats.requestsMade.value} growth={s.stats.requestsMade.growth} />
          <StatCard label="Pending requests" icon={Clock} tone="amber" value={s.stats.pending.value} />
          <StatCard label="Active pickups" icon={Truck} tone="blue" value={s.stats.inProgress.value} />
          <StatCard label="Meals received" icon={Leaf} tone="lime" value={s.stats.mealsReceived.value} growth={s.stats.mealsReceived.growth} />
        </motion.div>
      )}

      <Card className="mt-6">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>Requests</CardTitle>
          <PillTabs
            label="Request tabs"
            layoutId="ngo-tab"
            value={tab}
            onChange={setTab}
            tabs={TABS.map((t) => ({ key: t.key, label: t.label, count: reqQ.data?.filter((r) => t.match.includes(r.status)).length }))}
          />
        </CardHeader>
        <div className="px-5 pb-5">
          {reqQ.isError ? (
            <ErrorState message={reqQ.error.message} onRetry={() => reqQ.refetch()} />
          ) : reqQ.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState icon={Inbox} title="Nothing here yet" description={current.empty} />
          ) : (
            <motion.ul key={tab} variants={stagger(0.07)} initial="hidden" animate="visible" className="space-y-3">
              <AnimatePresence mode="popLayout">
                {items.map((r) => (
                  <RequestRow key={r.id} request={r} />
                ))}
              </AnimatePresence>
            </motion.ul>
          )}
        </div>
      </Card>

      {s && <NearbyFood location={s.location} />}
    </>
  );
}
