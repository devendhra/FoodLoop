"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ListChecks, Search } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { PillTabs } from "@/components/ui/pill-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { RequestRow } from "./request-row";
import { useRequests } from "@/hooks/use-requests";
import { useDebounced } from "@/hooks/use-debounced";
import { stagger } from "@/lib/motion";
import type { RequestDTO, RequestStatus } from "@/types";

const TABS: { key: string; label: string; match: RequestStatus[] }[] = [
  { key: "all", label: "All", match: ["requested", "accepted", "picked_up", "completed", "declined"] },
  { key: "pending", label: "Pending", match: ["requested"] },
  { key: "accepted", label: "Accepted", match: ["accepted", "picked_up"] },
  { key: "rejected", label: "Rejected", match: ["declined"] },
  { key: "completed", label: "Completed", match: ["completed"] },
];

function matchesSearch(r: RequestDTO, q: string) {
  if (!q) return true;
  const hay = [r.donation.title, r.code, r.donor.name, r.donor.organization, r.ngo.name, r.ngo.organization].filter(Boolean).join(" ").toLowerCase();
  return hay.includes(q.toLowerCase());
}

export function RequestsView() {
  const [tab, setTab] = useState("all");
  const [search, setSearch] = useState("");
  const q = useDebounced(search).trim();
  const { data, isPending, isError, error, refetch } = useRequests();
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const items = useMemo(() => data?.filter((r) => current.match.includes(r.status) && matchesSearch(r, q)) ?? [], [data, current, q]);

  return (
    <>
      <PageHeader title="Requests" description="Track the progress of your food requests in real time." />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Request status"
          layoutId="req-tab"
          value={tab}
          onChange={setTab}
          tabs={TABS.map((t) => ({ key: t.key, label: t.label, count: data?.filter((r) => t.match.includes(r.status)).length }))}
        />
        <div className="relative w-full sm:w-72">
          <label htmlFor="req-search" className="sr-only">
            Search requests
          </label>
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input id="req-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by food, code or name" className="pl-10" />
        </div>
      </div>

      {isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title={q ? "No matching requests" : "No requests here"}
          description={q ? "Try a different search or tab." : "Requests will show up here as soon as they are made."}
        />
      ) : (
        <motion.ul key={`${tab}-${q}`} variants={stagger(0.06)} initial="hidden" animate="visible" className="space-y-3">
          <AnimatePresence mode="popLayout">
            {items.map((r) => (
              <RequestRow key={r.id} request={r} />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </>
  );
}
