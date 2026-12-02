"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, ArrowUpDown, Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Paginated } from "@/types";

export interface Column<T> {
  key: string;
  header: string;
  sortKey?: string;
  className?: string;
  cell: (row: T) => React.ReactNode;
}

interface Props<T extends { id: string }> {
  label: string;
  columns: Column<T>[];
  result?: Paginated<T>;
  isPending: boolean;
  isFetching: boolean;
  error?: Error | null;
  onRetry: () => void;
  search: string;
  onSearch: (v: string) => void;
  searchPlaceholder: string;
  sort?: string;
  dir: "asc" | "desc";
  onSort: (key: string) => void;
  page: number;
  onPage: (p: number) => void;
  filters?: React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  label,
  columns,
  result,
  isPending,
  isFetching,
  error,
  onRetry,
  search,
  onSearch,
  searchPlaceholder,
  sort,
  dir,
  onSort,
  page,
  onPage,
  filters,
}: Props<T>) {
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <label htmlFor={`${label}-search`} className="sr-only">
            Search {label}
          </label>
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            id={`${label}-search`}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-10 pl-9"
          />
        </div>
        {filters}
        {result && <p className="text-sm text-muted-foreground">{result.total.toLocaleString("en-IN")} total</p>}
      </div>

      {error && !result ? (
        <ErrorState message={error.message} onRetry={onRetry} />
      ) : isPending ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : result && result.items.length === 0 ? (
        <EmptyState icon={Inbox} title={`No ${label} found`} description="Try a different search or filter." />
      ) : (
        <div className={cn("overflow-x-auto rounded-2xl border bg-card shadow-soft transition-opacity", isFetching && "opacity-70")}>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{label}</caption>
            <thead className="border-b bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {columns.map((c) => {
                  const active = c.sortKey && sort === c.sortKey;
                  return (
                    <th key={c.key} scope="col" className={cn("px-4 py-3 font-semibold", c.className)} aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : undefined}>
                      {c.sortKey ? (
                        <button type="button" onClick={() => onSort(c.sortKey!)} className="inline-flex items-center gap-1 uppercase hover:text-foreground">
                          {c.header}
                          {active ? dir === "asc" ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" /> : <ArrowUpDown className="size-3 opacity-50" />}
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false} mode="popLayout">
                {result?.items.map((row) => (
                  <motion.tr key={row.id} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-b last:border-0 hover:bg-mint/60">
                    {columns.map((c) => (
                      <td key={c.key} className={cn("px-4 py-3 align-middle", c.className)}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      )}

      {result && result.pages > 1 && (
        <nav aria-label={`${label} pagination`} className="mt-4 flex items-center justify-end gap-3">
          <span className="text-sm text-muted-foreground">
            Page {result.page} of {result.pages}
          </span>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={page >= result.pages} onClick={() => onPage(page + 1)}>
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
