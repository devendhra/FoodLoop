"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/fetcher";
import type { DonationDTO, Paginated } from "@/types";
import type { CreateRequestInput } from "@/lib/validators/request";

export interface DonationFilters {
  q?: string;
  foodType?: string;
  category?: string;
  expiringWithinHours?: number;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  /** "1" lists only the signed-in donor's own donations (supported by GET /api/donations). */
  mine?: "1";
  page?: number;
  limit?: number;
}

function toQuery(f: DonationFilters) {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v !== undefined && v !== "" && p.set(k, String(v)));
  return p.toString();
}

export function useDonations(filters: DonationFilters) {
  return useQuery({
    queryKey: ["donations", filters],
    queryFn: () => apiFetch<Paginated<DonationDTO>>(`/api/donations?${toQuery(filters)}`),
    placeholderData: keepPreviousData,
  });
}

export function useDonation(id: string) {
  return useQuery({ queryKey: ["donation", id], queryFn: () => apiFetch<DonationDTO>(`/api/donations/${id}`) });
}

/** Requests a donation. Optimistically flips the donation to "requested" in both caches. */
export function useRequestFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRequestInput) =>
      apiFetch<{ id: string }>("/api/requests", { method: "POST", body: JSON.stringify(input) }),
    onMutate: async ({ donationId }) => {
      await qc.cancelQueries({ queryKey: ["donations"] });
      const lists = qc.getQueriesData<Paginated<DonationDTO>>({ queryKey: ["donations"] });
      const detail = qc.getQueryData<DonationDTO>(["donation", donationId]);
      qc.setQueriesData<Paginated<DonationDTO>>({ queryKey: ["donations"] }, (old) =>
        old && { ...old, items: old.items.filter((d) => d.id !== donationId), total: Math.max(0, old.total - 1) },
      );
      if (detail) qc.setQueryData<DonationDTO>(["donation", donationId], { ...detail, status: "requested" });
      return { lists, detail };
    },
    onError: (e, { donationId }, ctx) => {
      ctx?.lists.forEach(([key, data]) => qc.setQueryData(key, data));
      if (ctx?.detail) qc.setQueryData(["donation", donationId], ctx.detail);
      toast.error(e.message);
    },
    onSuccess: () => toast.success("Request sent! The donor has been notified."),
    onSettled: (_d, _e, { donationId }) => {
      void qc.invalidateQueries({ queryKey: ["donations"] });
      void qc.invalidateQueries({ queryKey: ["donation", donationId] });
      void qc.invalidateQueries({ queryKey: ["requests"] });
    },
  });
}
