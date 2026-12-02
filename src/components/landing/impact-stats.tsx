"use client";

import { Cloud, Info, Leaf, Users, Utensils } from "lucide-react";
import { motion } from "framer-motion";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { easeOut, viewportOnce } from "@/lib/motion";
import type { PlatformImpact } from "@/lib/impact";

export function ImpactStats({ impact }: { impact: PlatformImpact }) {
  const items = [
    { icon: Utensils, label: "Meals rescued", value: impact.mealsServed, suffix: "" },
    { icon: Leaf, label: "Food saved (est.)", value: impact.kgSaved, suffix: " kg" },
    { icon: Cloud, label: "CO₂ avoided (est.)", value: impact.co2Reduced, suffix: " kg" },
    { icon: Users, label: "Verified NGOs", value: impact.partnerNgos, suffix: "" },
  ];
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <section aria-labelledby="impact-heading" className="mx-auto max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-12 text-forest-foreground sm:px-12 sm:py-14">
        <div aria-hidden className="absolute -right-20 -top-24 size-80 rounded-full bg-lime/15 blur-3xl" />
        <Reveal className="relative max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-lime">Live platform impact</p>
          <h2 id="impact-heading" className="mt-3 text-3xl font-extrabold sm:text-4xl">
            Every listing adds up
          </h2>
        </Reveal>
        <Stagger gap={0.1} className="relative mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, label, value, suffix }) => (
            <StaggerItem key={label}>
              <Icon className="size-6 text-lime" aria-hidden />
              <p className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                <AnimatedCounter value={value} suffix={suffix} />
              </p>
              <p className="mt-1 text-sm text-forest-foreground/75">{label}</p>
              <motion.div
                aria-hidden
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: value / max }}
                viewport={viewportOnce}
                transition={{ duration: 1.1, ease: easeOut, delay: 0.2 }}
                className="mt-4 h-1 origin-left rounded-full bg-lime/60"
              />
            </StaggerItem>
          ))}
        </Stagger>
        <p className="relative mt-10 flex items-start gap-2 text-xs text-forest-foreground/65">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          Counted from completed donations. Weight and CO₂ are estimates ({impact.estimates.kgPerMeal} kg per meal when no
          weight is entered; {impact.estimates.kgCo2ePerKg} kg CO₂e per kg of food).
        </p>
      </div>
    </section>
  );
}
