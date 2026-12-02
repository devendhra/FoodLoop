"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { timeAgo } from "@/components/dashboard/recent-activity";
import { useMarkNotificationsRead, useNotifications } from "@/hooks/use-requests";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { data, isPending, isError } = useNotifications();
  const markRead = useMarkNotificationsRead();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const unread = data?.unread ?? 0;

  return (
    <div ref={ref} className="relative">
      <Button variant="ghost" size="icon" className="relative size-9" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Bell />
        {unread > 0 && <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-white">{unread > 9 ? "9+" : unread}</span>}
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            className="absolute right-0 top-11 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border bg-card shadow-soft"
          >
            <div className="flex items-center justify-between border-b px-4 py-3">
              <h2 className="text-sm font-bold">Notifications</h2>
              {unread > 0 && (
                <button className="text-xs font-semibold text-primary hover:underline" onClick={() => markRead.mutate()}>
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {isPending ? (
                <div className="space-y-2 p-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : isError ? (
                <p className="p-4 text-sm text-danger">Could not load notifications.</p>
              ) : data.items.length === 0 ? (
                <p className="flex flex-col items-center gap-2 p-6 text-sm text-muted-foreground">
                  <BellOff className="size-6" aria-hidden /> You&apos;re all caught up
                </p>
              ) : (
                <ul>
                  {data.items.map((n) => {
                    const body = (
                      <>
                        <p className="text-sm">{n.message}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{timeAgo(n.createdAt)}</p>
                      </>
                    );
                    return (
                      <li key={n.id} className={cn("border-b px-4 py-3 last:border-0", !n.read && "bg-primary/5")}>
                        {n.link ? (
                          <Link href={n.link} onClick={() => setOpen(false)} className="block hover:text-primary">
                            {body}
                          </Link>
                        ) : (
                          body
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
