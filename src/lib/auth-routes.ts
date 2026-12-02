import type { Role } from "@/types";

export const ROLE_HOME: Record<Role, string> = {
  donor: "/dashboard",
  ngo: "/ngo/dashboard",
  admin: "/admin",
};

export const PROTECTED_PREFIXES = [
  "/dashboard",
  "/donate",
  "/find-food",
  "/requests",
  "/insights",
  "/profile",
  "/ngo",
  "/admin",
] as const;

export const AUTH_PAGES = ["/login", "/register"] as const;

export const matches = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);
