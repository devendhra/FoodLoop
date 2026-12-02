"use client";

import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/fetcher";
import type { DonorDashboardStats } from "@/lib/stats";

export type DashboardData = { name: string } & DonorDashboardStats;

export interface NgoStats {
  stats: {
    requestsMade: { value: number; growth: number };
    pending: { value: number };
    inProgress: { value: number };
    mealsReceived: { value: number; growth: number };
    kgReceived: { value: number };
    co2Avoided: { value: number };
  };
  servesPeople: number;
  verification: "pending" | "verified" | "rejected";
  location: { lat: number; lng: number } | null;
}

export function useNgoStats() {
  return useQuery({ queryKey: ["dashboard", "ngo"], queryFn: () => apiFetch<NgoStats>("/api/stats/ngo") });
}

export function useDashboard() {
  return useQuery({ queryKey: ["dashboard", "donor"], queryFn: () => apiFetch<DashboardData>("/api/stats/dashboard") });
}
