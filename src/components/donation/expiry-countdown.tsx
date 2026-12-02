"use client";

import { useEffect, useState } from "react";
import { Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const pad = (n: number) => String(n).padStart(2, "0");

export function ExpiryCountdown({ expiresAt, className }: { expiresAt: string; className?: string }) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const ms = now === null ? null : new Date(expiresAt).getTime() - now;
  const expired = ms !== null && ms <= 0;
  const total = Math.max(0, Math.floor((ms ?? 0) / 1000));
  const h = Math.floor(total / 3600);
  const urgent = ms !== null && ms < 2 * 3_600_000;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold tabular-nums",
        expired ? "bg-danger/10 text-danger" : urgent ? "bg-warning/15 text-amber-700 dark:text-warning" : "bg-primary/10 text-primary",
        className,
      )}
      role="timer"
      aria-label={expired ? "Expired" : "Time remaining until expiry"}
    >
      <Timer className="size-4" aria-hidden />
      {ms === null ? "--:--:--" : expired ? "Expired" : `${pad(h)}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)} left`}
    </div>
  );
}
