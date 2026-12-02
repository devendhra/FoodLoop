"use client";

import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import type { DashboardData } from "@/hooks/use-dashboard";

export function FoodHeroCard({ data }: { data: DashboardData }) {
  const { hero, stats } = data;
  return (
    <Card className="relative flex h-full flex-col justify-between overflow-hidden bg-forest p-6 text-forest-foreground">
      <div aria-hidden className="absolute -right-12 -top-16 size-56 rounded-full bg-lime/15 blur-3xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-lime">Level {hero.level}</p>
          <h2 className="mt-2 font-heading text-2xl font-extrabold">You&apos;re a Food Hero</h2>
          <p className="mt-2 text-sm leading-relaxed text-forest-foreground/75">
            You&apos;ve helped serve {formatNumber(stats.mealsServed.value)} meals and avoided about{" "}
            {formatNumber(stats.co2Reduced.value)} kg of CO₂ (estimated).
          </p>
        </div>
        <motion.span
          animate={{ rotate: [0, -8, 8, 0] }}
          transition={{ duration: 3, repeat: Infinity, repeatDelay: 3 }}
          className="grid size-14 shrink-0 place-items-center rounded-2xl bg-lime text-lime-foreground"
        >
          <Award className="size-7" aria-hidden />
        </motion.span>
      </div>
      <div className="relative mt-8">
        <div className="flex justify-between text-xs font-semibold">
          <span>{hero.name}</span>
          <span className="text-forest-foreground/70">
            {hero.nextTarget ? `${formatNumber(stats.mealsServed.value)} / ${formatNumber(hero.nextTarget)} meals` : "Max level"}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={hero.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress to next level"
          className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/15"
        >
          <motion.div className="h-full rounded-full bg-lime" initial={{ width: 0 }} animate={{ width: `${hero.progress}%` }} transition={{ duration: 1, ease: "easeOut" }} />
        </div>
      </div>
    </Card>
  );
}
