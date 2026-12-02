"use client";

import { motion } from "framer-motion";
import { HandHeart, HeartHandshake, ShieldQuestion, Users } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { AdminWeeklyChart } from "@/components/charts/admin-weekly-chart";
import { useAdminStats } from "@/hooks/use-admin";
import { stagger } from "@/lib/motion";

export function AdminOverview() {
  const { data, isPending, isError, error, refetch } = useAdminStats();

  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  const total = data?.donationsByStatus.reduce((n, s) => n + s.count, 0) ?? 0;

  return (
    <div className="space-y-6">
      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div variants={stagger(0.08)} initial="hidden" animate="visible" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total users" icon={Users} value={data.totals.users} />
          <StatCard label="Registered NGOs" icon={HeartHandshake} tone="blue" value={data.totals.ngos} />
          <StatCard label="Total donations" icon={HandHeart} tone="lime" value={data.totals.donations} />
          <StatCard label="Pending verification" icon={ShieldQuestion} tone="amber" value={data.totals.pendingNgos} />
        </motion.div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Donation analytics</CardTitle>
            <p className="text-xs text-muted-foreground">Donations listed and meals offered per week, last 8 weeks</p>
          </CardHeader>
          <div className="px-3 pb-4">{isPending ? <Skeleton className="h-64 w-full" /> : <AdminWeeklyChart data={data.weekly} />}</div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Donations by status</CardTitle>
            <p className="text-xs text-muted-foreground">{isPending ? "Loading" : `${total.toLocaleString("en-IN")} donations in total`}</p>
          </CardHeader>
          <div className="space-y-4 px-5 pb-5">
            {isPending
              ? Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-8 w-full" />)
              : data.donationsByStatus.length === 0
                ? <p className="text-sm text-muted-foreground">No donations yet.</p>
                : [...data.donationsByStatus]
                    .sort((a, b) => b.count - a.count)
                    .map((s) => {
                      const pct = total ? Math.round((s.count / total) * 100) : 0;
                      return (
                        <div key={s.status}>
                          <div className="mb-1.5 flex items-center justify-between text-sm">
                            <StatusBadge status={s.status} />
                            <span className="tabular-nums text-muted-foreground">
                              {s.count.toLocaleString("en-IN")} · {pct}%
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-label={`${s.status} donations`}
                            aria-valuenow={pct}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-2 overflow-hidden rounded-full bg-muted"
                          >
                            <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
                          </div>
                        </div>
                      );
                    })}
          </div>
        </Card>
      </div>
    </div>
  );
}
