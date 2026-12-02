"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { useDonations } from "@/hooks/use-donations";
import { fadeUp, stagger } from "@/lib/motion";

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

export function RecentDonations() {
  const { data, isPending, isError, error, refetch } = useDonations({ mine: "1", limit: 6 });

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent donations</CardTitle>
        {data && data.total > 0 && (
          <span className="text-xs text-muted-foreground">{data.total} total</span>
        )}
      </CardHeader>
      <div className="px-5 pb-5">
        {isError ? (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        ) : isPending ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No donations yet"
            description="List your first surplus food donation to see it here."
            action={
              <Button asChild size="sm">
                <Link href="/donate">Donate Food</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] text-sm">
              <caption className="sr-only">Your most recent donations</caption>
              <thead>
                <tr className="border-b text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="pb-3 pr-3 font-semibold">Food</th>
                  <th scope="col" className="pb-3 pr-3 font-semibold">Meals</th>
                  <th scope="col" className="pb-3 pr-3 font-semibold">Listed</th>
                  <th scope="col" className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <motion.tbody variants={stagger(0.05)} initial="hidden" animate="visible">
                {data.items.map((d) => (
                  <motion.tr key={d.id} variants={fadeUp} className="border-b last:border-0">
                    <td className="py-3 pr-3">
                      <Link href={`/find-food/${d.id}`} className="font-semibold hover:text-primary hover:underline">
                        {d.title}
                      </Link>
                      <span className="block text-xs text-muted-foreground">{d.foodType}</span>
                    </td>
                    <td className="py-3 pr-3 tabular-nums">{d.quantityMeals}</td>
                    <td className="py-3 pr-3 text-muted-foreground">{dateFmt.format(new Date(d.createdAt))}</td>
                    <td className="py-3"><StatusBadge status={d.status} /></td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
