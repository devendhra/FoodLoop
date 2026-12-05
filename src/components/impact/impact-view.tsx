"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { Cloud, HeartHandshake, Info, Leaf, Users, Utensils, type LucideIcon } from "lucide-react";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { ImpactAreaChart } from "@/components/charts/impact-area-chart";
import { apiFetch } from "@/lib/fetcher";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";
import type { PlatformImpact } from "@/lib/impact";

function Counter({ icon: Icon, label, value, suffix }: { icon: LucideIcon; label: string; value: number; suffix?: string }) {
  return (
    <motion.div variants={fadeUp} whileHover={{ y: -4 }}>
      <Card className="flex flex-col items-center p-5 text-center">
        <span className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
          <Icon className="size-6" aria-hidden />
        </span>
        <p className="mt-3 text-3xl font-extrabold">
          <AnimatedCounter value={value} suffix={suffix} />
        </p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </Card>
    </motion.div>
  );
}

export function ImpactView() {
  const { status } = useSession();
  const { data, isPending, isError, error, refetch } = useQuery({
    queryKey: ["impact"],
    queryFn: () => apiFetch<PlatformImpact>("/api/stats"),
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-12">
      <motion.div variants={stagger(0.1)} initial="hidden" animate="visible" className="text-center">
        <motion.span variants={fadeUp} className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <HeartHandshake className="size-3.5" aria-hidden /> Our Collective Impact
        </motion.span>
        <motion.h1 variants={fadeUp} className="mt-4 text-4xl font-extrabold tracking-tight text-forest sm:text-5xl dark:text-white">
          Real Change, <span className="text-primary">One Meal</span> at a Time
        </motion.h1>
        <motion.p variants={fadeUp} className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Together, we&apos;re reducing food waste, feeding communities, and building a more sustainable future.
        </motion.p>
      </motion.div>

      {isError ? (
        <ErrorState className="mt-10" message={error.message} onRetry={() => refetch()} />
      ) : isPending ? (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      ) : (
        <>
          <motion.div variants={stagger(0.12)} initial="hidden" whileInView="visible" viewport={viewportOnce} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Counter icon={Utensils} label="Meals Served" value={data.mealsServed} />
            <Counter icon={Leaf} label="Food Saved (est.)" value={data.kgSaved} suffix=" kg" />
            <Counter icon={Cloud} label="CO₂ Reduced (est.)" value={data.co2Reduced} suffix=" kg" />
            <Counter icon={Users} label="Partner NGOs" value={data.partnerNgos} />
          </motion.div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce} className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Food Saved Over Time</CardTitle>
                </CardHeader>
                <div className="px-3 pb-4">
                  <ImpactAreaChart data={data.timeline} />
                </div>
              </Card>
            </motion.div>
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewportOnce}>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle>Our Partner NGOs</CardTitle>
                </CardHeader>
                <div className="px-5 pb-5">
                  {data.partners.length === 0 ? (
                    <EmptyState title="No partners yet" description="Verified NGOs will be listed here." />
                  ) : (
                    <ul className="space-y-2">
                      {data.partners.map((p) => (
                        <li key={p.name} className="flex items-center justify-between rounded-xl bg-muted px-3 py-2.5 text-sm">
                          <span className="font-semibold">{p.name}</span>
                          {p.servesPeople > 0 && <span className="text-xs text-muted-foreground">serves {p.servesPeople.toLocaleString("en-IN")}</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {data.partnerNgos > data.partners.length && (
                    <p className="mt-3 text-center text-xs text-muted-foreground">+ {data.partnerNgos - data.partners.length} more partners</p>
                  )}
                </div>
              </Card>
            </motion.div>
          </div>

          <p className="mt-6 flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              Figures count completed donations from {data.donors} donors. Food saved and CO₂ are estimates: where a donor did not enter a weight we assume{" "}
              {data.estimates.kgPerMeal} kg per meal, and we assume {data.estimates.kgCo2ePerKg} kg CO₂e avoided per kg of food diverted from landfill.
            </span>
          </p>
        </>
      )}

      <div className="mt-10 text-center">
        <Button asChild size="lg">
          <Link href={status === "authenticated" ? "/dashboard" : "/register"}>
            {status === "authenticated" ? "Go to your dashboard" : "Join the movement"}
          </Link>
        </Button>
      </div>
    </div>
  );
}
