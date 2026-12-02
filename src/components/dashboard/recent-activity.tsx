"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { HandHeart, Inbox, Utensils } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { fadeUp, stagger } from "@/lib/motion";
import type { DashboardData } from "@/hooks/use-dashboard";

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function timeAgo(iso: string) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}

export function RecentActivity({ items }: { items: DashboardData["activity"] }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>Recent Activity</CardTitle>
        <Link href="/requests" className="text-xs font-semibold text-primary hover:underline">
          View All
        </Link>
      </CardHeader>
      <div className="px-5 pb-5">
        {items.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No activity yet"
            description="List your first surplus food donation to get started."
            action={
              <Button asChild size="sm">
                <Link href="/donate">Donate Food</Link>
              </Button>
            }
          />
        ) : (
          <motion.ul variants={stagger(0.07)} initial="hidden" animate="visible" className="space-y-3">
            {items.map((a) => (
              <motion.li key={a.id} variants={fadeUp} className="flex items-center gap-3 rounded-xl bg-muted p-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
                  {a.kind === "donation" ? <HandHeart className="size-4" aria-hidden /> : <Utensils className="size-4" aria-hidden />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{a.text}</p>
                  <p className="text-xs text-muted-foreground">{timeAgo(a.at)}</p>
                </div>
                <StatusBadge status={a.status} />
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </Card>
  );
}
