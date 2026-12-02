"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Tab {
  key: string;
  label: string;
  count?: number;
}

interface Props {
  tabs: Tab[];
  value: string;
  onChange: (key: string) => void;
  /** Unique per instance so the shared active-pill animation does not cross between tab groups. */
  layoutId: string;
  label: string;
  className?: string;
}

export function PillTabs({ tabs, value, onChange, layoutId, label, className }: Props) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1", className)}>
      {tabs.map((t) => {
        const active = value === t.key;
        return (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(t.key)}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
            <span className="relative">
              {t.label}
              {t.count !== undefined && <span className="ml-1.5 text-xs opacity-80">{t.count}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
