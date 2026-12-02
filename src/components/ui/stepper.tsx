"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface StepperProps {
  steps: string[];
  current: number;
  className?: string;
}

export function Stepper({ steps, current, className }: StepperProps) {
  const pct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 0;
  return (
    <nav aria-label="Progress" className={cn("relative", className)}>
      <div className="absolute inset-x-[calc(100%/(var(--n)*2))] top-4 h-0.5 bg-border" style={{ "--n": steps.length } as React.CSSProperties}>
        <motion.div className="h-full bg-primary" initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.4, ease: "easeOut" }} />
      </div>
      <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, 1fr)` }}>
        {steps.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="flex flex-col items-center gap-2" aria-current={active ? "step" : undefined}>
              <motion.span
                animate={{ scale: active ? 1.12 : 1 }}
                className={cn(
                  "grid size-8 place-items-center rounded-full border-2 text-sm font-bold transition-colors",
                  done && "border-primary bg-primary text-primary-foreground",
                  active && "border-primary bg-card text-primary ring-4 ring-primary/15",
                  !done && !active && "border-border bg-card text-muted-foreground",
                )}
              >
                {done ? <Check className="size-4" aria-hidden /> : i + 1}
              </motion.span>
              <span className={cn("text-center text-xs font-semibold", active ? "text-foreground" : "hidden text-muted-foreground sm:block")}>
                {label}
                <span className="sr-only">{done ? " (completed)" : active ? " (current step)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
