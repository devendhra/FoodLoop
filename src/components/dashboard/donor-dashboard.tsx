"use client";

import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { CheckCircle2, Cloud, HandHeart, Leaf, Timer, Utensils } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { StatCard, StatCardSkeleton } from "./stat-card";
import { WelcomeBanner } from "./welcome-banner";
import { FoodHeroCard } from "./food-hero-card";
import { RecentActivity } from "./recent-activity";
import { RecentDonations } from "./recent-donations";
import { WeeklyImpactChart } from "@/components/charts/weekly-impact-chart";
import { useDashboard } from "@/hooks/use-dashboard";
import { useRequests } from "@/hooks/use-requests";
import { stagger } from "@/lib/motion";

const ACTIVE = ["requested", "accepted", "picked_up"];

export function DonorDashboard() {
  const { data: session } = useSession();
  const { data, isPending, isError, error, refetch } = useDashboard();
  const requests = useRequests();

  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const active = requests.data ? requests.data.filter((r) => ACTIVE.includes(r.status)).length : null;
  const completed = requests.data ? requests.data.filter((r) => r.status === "completed").length : null;

  return (
    <>
      <WelcomeBanner name={data?.name ?? session?.user.name ?? undefined} email={session?.user.email} pending={isPending} />

      {isPending || requests.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div variants={stagger(0.08)} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total donations" icon={HandHeart} value={data.stats.donationsMade.value} growth={data.stats.donationsMade.growth} />
          <StatCard label="Meals rescued" icon={Utensils} tone="lime" value={data.stats.mealsServed.value} growth={data.stats.mealsServed.growth} />
          <StatCard label="Active requests" icon={Timer} tone="amber" value={active} />
          <StatCard label="Completed pickups" icon={CheckCircle2} tone="blue" value={completed} />
        </motion.div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {isPending ? (
            <Skeleton className="h-80 w-full" />
          ) : (
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Donation analytics</CardTitle>
                <p className="text-xs text-muted-foreground">Meals you listed per week, last 4 weeks</p>
              </CardHeader>
              <div className="px-3 pb-2">
                <WeeklyImpactChart data={data.weekly} />
              </div>
              <dl className="grid grid-cols-2 gap-4 border-t px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Leaf className="size-4" aria-hidden /></span>
                  <div>
                    <dd className="font-heading text-lg font-extrabold leading-none">
                      <AnimatedCounter value={data.stats.kgSaved.value} suffix=" kg" />
                    </dd>
                    <dt className="mt-1 text-xs text-muted-foreground">Food saved (est.)</dt>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary"><Cloud className="size-4" aria-hidden /></span>
                  <div>
                    <dd className="font-heading text-lg font-extrabold leading-none">
                      <AnimatedCounter value={data.stats.co2Reduced.value} suffix=" kg" />
                    </dd>
                    <dt className="mt-1 text-xs text-muted-foreground">CO₂ reduced (est.)</dt>
                  </div>
                </div>
              </dl>
            </Card>
          )}
        </div>
        <div className="lg:col-span-2">{isPending ? <Skeleton className="h-80 w-full" /> : <FoodHeroCard data={data} />}</div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3"><RecentDonations /></div>
        <div className="lg:col-span-2">
          {isPending ? <Skeleton className="h-80 w-full" /> : <RecentActivity items={data.activity} />}
        </div>
      </div>
    </>
  );
}
