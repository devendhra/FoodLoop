"use client";

import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeUp } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Tone = "green" | "lime" | "amber" | "blue";

const TONES: Record<Tone, string> = {
  green: "bg-primary/10 text-primary",
  lime: "bg-lime/25 text-forest dark:text-lime",
  amber: "bg-warning/15 text-warning",
  blue: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
};

interface StatCardProps {
  label: string;
  /** `null` renders an em dash (data unavailable). */
  value: number | null;
  suffix?: string;
  growth?: number;
  icon: LucideIcon;
  tone?: Tone;
  className?: string;
}

export function StatCard({ label, value, suffix, growth, icon: Icon, tone = "green", className }: StatCardProps) {
  const up = (growth ?? 0) >= 0;
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
      <Card className={cn("h-full p-5", className)}>
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", TONES[tone])}>
            <Icon className="size-5" aria-hidden />
          </span>
        </div>
        <p className="mt-3 font-heading text-3xl font-extrabold leading-none tracking-tight">
          {value === null ? "—" : <AnimatedCounter value={value} suffix={suffix} />}
        </p>
        {growth !== undefined && (
          <p className={cn("mt-3 inline-flex items-center gap-0.5 text-xs font-semibold", up ? "text-primary" : "text-danger")}>
            {up ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
            {up ? "+" : ""}
            {growth}% <span className="font-normal text-muted-foreground">vs previous 30 days</span>
          </p>
        )}
      </Card>
    </motion.div>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-10" />
      </div>
      <Skeleton className="mt-4 h-8 w-20" />
      <Skeleton className="mt-4 h-3 w-32" />
    </Card>
  );
}
