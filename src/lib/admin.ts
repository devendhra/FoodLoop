import { z } from "zod";
import type { Paginated, DonationStatus, RequestStatus, Role } from "@/types";

export const adminQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  sort: z.string().max(30).optional(),
  dir: z.enum(["asc", "desc"]).default("desc"),
  status: z.string().max(20).optional(),
  role: z.enum(["donor", "ngo", "admin"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type AdminQuery = z.infer<typeof adminQuerySchema>;

export const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Returns a Mongo sort object restricted to a whitelist of fields. */
export function sortSpec(query: AdminQuery, allowed: readonly string[], fallback: string): Record<string, 1 | -1> {
  const field = query.sort && allowed.includes(query.sort) ? query.sort : fallback;
  return { [field]: query.dir === "asc" ? 1 : -1 };
}

export function paginated<T>(items: T[], total: number, query: AdminQuery): Paginated<T> {
  return { items, total, page: query.page, pages: Math.max(1, Math.ceil(total / query.limit)) };
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  organization?: string;
  isVerified: boolean;
  verification?: "pending" | "verified" | "rejected";
  createdAt: string;
}

export interface AdminDonationRow {
  id: string;
  title: string;
  donor: string;
  quantityMeals: number;
  status: DonationStatus;
  expiresAt: string;
  createdAt: string;
}

export interface AdminRequestRow {
  id: string;
  code: string;
  donation: string;
  ngo: string;
  status: RequestStatus;
  createdAt: string;
}

export interface AdminPendingNgo {
  id: string;
  name: string;
  organization?: string;
  email: string;
  registrationNumber: string;
  serviceArea: string;
  servesPeople: number;
  createdAt: string;
}

export interface AdminStats {
  totals: { users: number; ngos: number; verifiedNgos: number; donations: number; requests: number; pendingNgos: number };
  donationsByStatus: { status: DonationStatus; count: number }[];
  weekly: { label: string; donations: number; meals: number }[];
  pendingNgos: AdminPendingNgo[];
}
