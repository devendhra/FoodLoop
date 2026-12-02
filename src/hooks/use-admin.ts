"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/fetcher";
import type { AdminStats } from "@/lib/admin";
import type { Paginated } from "@/types";

export type AdminResource = "users" | "donations" | "requests";

export interface AdminParams {
  q?: string;
  sort?: string;
  dir?: "asc" | "desc";
  status?: string;
  role?: string;
  page: number;
  limit?: number;
}

export function useAdminList<T>(resource: AdminResource, params: AdminParams) {
  return useQuery({
    queryKey: ["admin", resource, params],
    queryFn: () => {
      const p = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => v !== undefined && v !== "" && p.set(k, String(v)));
      return apiFetch<Paginated<T>>(`/api/admin/${resource}?${p}`);
    },
    placeholderData: keepPreviousData,
  });
}

/** PATCHes one row and optimistically merges `optimistic` into cached lists, rolling back on error. */
export function useAdminPatch<T extends { id: string }>(resource: AdminResource) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: Record<string, string>; optimistic: Partial<T> }) =>
      apiFetch<unknown>(`/api/admin/${resource}/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onMutate: async ({ id, optimistic }) => {
      await qc.cancelQueries({ queryKey: ["admin", resource] });
      const snapshot = qc.getQueriesData<Paginated<T>>({ queryKey: ["admin", resource] });
      qc.setQueriesData<Paginated<T>>({ queryKey: ["admin", resource] }, (old) =>
        old && { ...old, items: old.items.map((r) => (r.id === id ? { ...r, ...optimistic } : r)) },
      );
      return { snapshot };
    },
    onError: (e, _v, ctx) => {
      ctx?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data));
      toast.error(e.message);
    },
    onSuccess: () => toast.success("Updated"),
    onSettled: () => void qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useAdminStats() {
  return useQuery({ queryKey: ["admin", "stats"], queryFn: () => apiFetch<AdminStats>("/api/admin/stats") });
}
