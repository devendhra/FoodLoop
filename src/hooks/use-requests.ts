"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiFetch } from "@/lib/fetcher";
import { TRANSITIONS, type RequestAction } from "@/lib/request-transitions";
import type { NotificationDTO, RequestDTO } from "@/types";

export function useRequests() {
  return useQuery({ queryKey: ["requests"], queryFn: () => apiFetch<RequestDTO[]>("/api/requests") });
}

export function useRequest(id: string) {
  return useQuery({
    queryKey: ["request", id],
    queryFn: () => apiFetch<RequestDTO>(`/api/requests/${id}`),
    refetchInterval: (q) => (q.state.data && ["requested", "accepted", "picked_up"].includes(q.state.data.status) ? 15_000 : false),
  });
}

/** Applies a status transition with an optimistic update and rollback on failure. */
export function useUpdateRequest() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, otp }: { id: string; action: RequestAction; otp?: string }) =>
      apiFetch<RequestDTO>(`/api/requests/${id}`, { method: "PATCH", body: JSON.stringify({ action, otp }) }),
    onMutate: async ({ id, action }) => {
      await qc.cancelQueries({ queryKey: ["requests"] });
      await qc.cancelQueries({ queryKey: ["request", id] });
      const list = qc.getQueryData<RequestDTO[]>(["requests"]);
      const one = qc.getQueryData<RequestDTO>(["request", id]);
      const to = TRANSITIONS[action].to;
      const stamp = (r: RequestDTO): RequestDTO => ({ ...r, status: to });
      qc.setQueryData<RequestDTO[]>(["requests"], (old) => old?.map((r) => (r.id === id ? stamp(r) : r)));
      if (one) qc.setQueryData<RequestDTO>(["request", id], stamp(one));
      return { list, one };
    },
    onError: (e, { id }, ctx) => {
      if (ctx?.list) qc.setQueryData(["requests"], ctx.list);
      if (ctx?.one) qc.setQueryData(["request", id], ctx.one);
      toast.error(e.message);
    },
    onSuccess: (data, { action }) => {
      qc.setQueryData(["request", data.id], data);
      toast.success(
        { accept: "Request accepted", decline: "Request declined", withdraw: "Request withdrawn", pick_up: "Marked as picked up", complete: "Marked as completed" }[action],
      );
    },
    onSettled: (_d, _e, { id }) => {
      void qc.invalidateQueries({ queryKey: ["requests"] });
      void qc.invalidateQueries({ queryKey: ["request", id] });
      void qc.invalidateQueries({ queryKey: ["notifications"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
      void qc.invalidateQueries({ queryKey: ["donations"] });
    },
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => apiFetch<{ items: NotificationDTO[]; unread: number }>("/api/notifications"),
    refetchInterval: 30_000,
  });
}

export function useMarkNotificationsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiFetch<{ updated: boolean }>("/api/notifications", { method: "PATCH", body: JSON.stringify({}) }),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: ["notifications"] });
      const prev = qc.getQueryData<{ items: NotificationDTO[]; unread: number }>(["notifications"]);
      qc.setQueryData<{ items: NotificationDTO[]; unread: number }>(["notifications"], (o) =>
        o && { items: o.items.map((n) => ({ ...n, read: true })), unread: 0 },
      );
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(["notifications"], ctx.prev),
    onSettled: () => void qc.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
