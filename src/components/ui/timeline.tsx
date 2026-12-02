"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TimelineStep {
  label: string;
  at?: string;
}

interface TimelineProps {
  steps: TimelineStep[];
  /** Index of the current step. Steps before it are complete. Use steps.length when everything is done. */
  current: number;
  className?: string;
}

const fmt = (iso?: string) =>
  iso ? new Date(iso).toLocaleString("en-IN", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "Pending";

export function Timeline({ steps, current, className }: TimelineProps) {
  const completed = Math.min(current, steps.length - 1);
  const pct = (completed / (steps.length - 1)) * 100;
  return (
    <div className={cn("relative", className)}>
      <div className="absolute inset-x-[12.5%] top-5 h-1 rounded-full bg-border" aria-hidden>
        <motion.div
          className="h-full origin-left rounded-full bg-primary"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: pct / 100 }}
          transition={{ duration: 1.2, ease: "easeInOut", delay: 0.2 }}
        />
      </div>
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
        {steps.map((s, i) => {
          const done = i < current || (i === steps.length - 1 && current >= steps.length);
          const active = i === current && current < steps.length;
          return (
            <li key={s.label} className="flex flex-col items-center text-center" aria-current={active ? "step" : undefined}>
              <div className="relative">
                {active && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full bg-primary/40"
                    animate={{ scale: [1, 1.7], opacity: [0.6, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15 * i + 0.1, type: "spring", stiffness: 300, damping: 18 }}
                  className={cn(
                    "relative grid size-10 place-items-center rounded-full border-4 border-card text-sm font-bold shadow",
                    done ? "bg-primary text-white" : active ? "bg-primary text-white" : "bg-muted text-muted-foreground ring-1 ring-border",
                  )}
                >
                  {done ? <Check className="size-5" aria-hidden /> : i + 1}
                </motion.span>
              </div>
              <p className={cn("mt-2 text-sm font-bold", !done && !active && "text-muted-foreground")}>{s.label}</p>
              <p className="text-xs text-muted-foreground">{fmt(s.at)}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
