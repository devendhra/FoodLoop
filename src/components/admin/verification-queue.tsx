"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, MapPin, ShieldCheck, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminPatch, useAdminStats } from "@/hooks/use-admin";
import { fadeUp, stagger } from "@/lib/motion";
import type { AdminPendingNgo, AdminUserRow } from "@/lib/admin";

type Decision = { ngo: AdminPendingNgo; verification: "verified" | "rejected" };

export function VerificationQueue() {
  const { data, isPending, isError, error, refetch } = useAdminStats();
  const patch = useAdminPatch<AdminUserRow>("users");
  const [decision, setDecision] = useState<Decision | null>(null);
  const [handled, setHandled] = useState<string[]>([]);

  const queue = (data?.pendingNgos ?? []).filter((n) => !handled.includes(n.id));

  function confirm() {
    if (!decision) return;
    const { ngo, verification } = decision;
    setDecision(null);
    setHandled((h) => [...h, ngo.id]);
    patch.mutate(
      { id: ngo.id, body: { verification }, optimistic: { isVerified: verification === "verified", verification } },
      { onError: () => setHandled((h) => h.filter((id) => id !== ngo.id)) },
    );
  }

  if (isError) return <ErrorState message={error.message} onRetry={() => refetch()} />;

  return (
    <>
      {isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : queue.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No NGOs waiting for verification" description="New NGO registrations will appear here for review." />
      ) : (
        <motion.ul variants={stagger(0.08)} initial="hidden" animate="visible" className="grid gap-4 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {queue.map((n) => (
              <motion.li key={n.id} layout variants={fadeUp} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col rounded-2xl border bg-card p-5 shadow-soft">
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-forest text-lime">
                    <ShieldCheck className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-heading text-base font-bold">{n.organization ?? n.name}</h3>
                    <p className="truncate text-xs text-muted-foreground">
                      {n.name} · {n.email}
                    </p>
                  </div>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-muted-foreground">Registration no.</dt>
                    <dd className="font-mono text-xs font-semibold">{n.registrationNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Applied</dt>
                    <dd className="text-xs font-semibold">{new Date(n.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 text-muted-foreground" aria-hidden />
                    <dd className="text-xs font-semibold">{n.serviceArea}</dd>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="size-3.5 text-muted-foreground" aria-hidden />
                    <dd className="text-xs font-semibold">{n.servesPeople > 0 ? `Serves ${n.servesPeople.toLocaleString("en-IN")}` : "Not stated"}</dd>
                  </div>
                </dl>
                <div className="mt-5 flex gap-2 pt-1">
                  <Button className="flex-1" onClick={() => setDecision({ ngo: n, verification: "verified" })}>
                    <BadgeCheck /> Verify
                  </Button>
                  <Button variant="outline" className="flex-1 border-danger/40 text-danger hover:border-danger hover:bg-danger/10" onClick={() => setDecision({ ngo: n, verification: "rejected" })}>
                    <X /> Reject
                  </Button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}

      <ConfirmDialog
        open={!!decision}
        destructive={decision?.verification === "rejected"}
        title={decision?.verification === "verified" ? "Verify this NGO?" : "Reject this NGO?"}
        description={
          decision?.verification === "verified" ? (
            <>
              <strong>{decision.ngo.organization ?? decision.ngo.name}</strong> will be able to request food, and will be notified.
            </>
          ) : (
            <>
              <strong>{decision?.ngo.organization ?? decision?.ngo.name}</strong> will not be able to request food, and will be notified that verification was not approved.
            </>
          )
        }
        confirmLabel={decision?.verification === "verified" ? "Verify NGO" : "Reject NGO"}
        onConfirm={confirm}
        onCancel={() => setDecision(null)}
      />
    </>
  );
}
