"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Info, Lightbulb, Recycle, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/layout/page-header";
import { SurplusTrendChart, WeekdayChart } from "@/components/charts/surplus-charts";
import { apiFetch } from "@/lib/fetcher";
import { easeOut } from "@/lib/motion";
import type { Insights } from "@/lib/insights";

/** Progressive reveal: each card appears after the previous one. */
const reveal = (i: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.25 * i, duration: 0.6, ease: easeOut },
});

function AiBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(110deg,#237a42,45%,#c7e6a0,55%,#237a42)] bg-[length:200%_100%] px-2.5 py-0.5 text-xs font-bold text-forest animate-shimmer">
      <Sparkles className="size-3" aria-hidden /> AI
    </span>
  );
}

const WINDOWS = [
  { days: 7, label: "7 days" },
  { days: 14, label: "2 weeks" },
  { days: 28, label: "4 weeks" },
  { days: 90, label: "3 months" },
] as const;

export function InsightsView() {
  const [days, setDays] = useState<number>(28);
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["insights", days],
    queryFn: () => apiFetch<Insights>(`/api/insights?days=${days}`),
  });

  const header = (
    <PageHeader
      title={
        <span className="flex items-center gap-3">
          AI Insights <span className="rounded-full bg-warning/20 px-2.5 py-0.5 text-xs font-bold text-amber-700 dark:text-warning">Beta</span>
        </span>
      }
      description="Smart suggestions to reduce food waste and improve impact."
      actions={
        <div className="flex rounded-xl border bg-card p-1" role="group" aria-label="Time range">
          {WINDOWS.map((w) => (
            <button
              key={w.days}
              type="button"
              onClick={() => setDays(w.days)}
              aria-pressed={days === w.days}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                days === w.days ? "bg-forest text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      }
    />
  );

  if (isError) {
    return (
      <>
        {header}
        <ErrorState message={error.message} onRetry={() => refetch()} />
      </>
    );
  }

  if (isPending) {
    return (
      <>
        {header}
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
        <Skeleton className="mt-4 h-72 w-full" />
      </>
    );
  }

  const { predictedWeekend: p, reductionPotential: r, recommendation } = data;

  return (
    <>
      {header}

      {!data.hasData && (
        <EmptyState
          className="mb-4"
          icon={Sparkles}
          title="Not enough data yet"
          description="Once you list surplus food, insights and predictions appear here."
          action={
            <Button asChild size="sm">
              <Link href="/donate">Donate Food</Link>
            </Button>
          }
        />
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <motion.div {...reveal(0)}>
          <Card className="h-full border-primary/30 bg-gradient-to-br from-mint to-card p-5">
            <div className="flex items-center gap-2">
              <Lightbulb className="size-5 text-warning" aria-hidden />
              <h2 className="font-bold">AI Recommendation</h2>
              <AiBadge />
            </div>
            <p className="mt-3 text-sm font-semibold">{recommendation.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{recommendation.body}</p>
          </Card>
        </motion.div>

        <motion.div {...reveal(1)}>
          <Card className="h-full p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <TrendingUp className="size-4 text-primary" aria-hidden /> Predicted Surplus (next weekend)
            </div>
            <p className="mt-3 text-4xl font-extrabold">
              ~{p.meals} <span className="text-lg font-bold text-muted-foreground">meals</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Sat ~{p.saturday} + Sun ~{p.sunday}
            </p>
            {p.changePct !== null && (
              <p className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${p.changePct >= 0 ? "text-primary" : "text-danger"}`}>
                {p.changePct >= 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
                {p.changePct >= 0 ? "+" : ""}
                {p.changePct}% vs last weekend
              </p>
            )}
          </Card>
        </motion.div>

        <motion.div {...reveal(2)}>
          <Card className="h-full p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
              <Recycle className="size-4 text-primary" aria-hidden /> Waste Reduction Potential
            </div>
            <p className="mt-3 text-4xl font-extrabold">{r.pct}%</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {r.expiredMeals} of {r.totalMeals} listed meals expired unclaimed in the last {data.windowDays} days.
            </p>
          </Card>
        </motion.div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <motion.div {...reveal(3)}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Surplus Trend (Last {data.windowDays} Days)</CardTitle>
            </CardHeader>
            <div className="px-3 pb-4">
              <SurplusTrendChart data={data.weekly} />
            </div>
          </Card>
        </motion.div>
        <motion.div {...reveal(4)}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Average Surplus by Weekday</CardTitle>
            </CardHeader>
            <div className="px-3 pb-4">
              <WeekdayChart data={data.weekdayAverages} />
            </div>
          </Card>
        </motion.div>
      </div>

      <motion.p {...reveal(5)} className="mt-4 flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {data.methodology}
      </motion.p>
    </>
  );
}
