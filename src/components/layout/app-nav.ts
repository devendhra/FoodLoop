import {
  BarChart3,
  HeartHandshake,
  LayoutDashboard,
  ListChecks,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface AppNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

const ITEMS = {
  dashboard: { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ngoDashboard: { href: "/ngo/dashboard", label: "Dashboard", icon: LayoutDashboard },
  admin: { href: "/admin", label: "Admin", icon: ShieldCheck },
  donate: { href: "/donate", label: "Donate Food", icon: HeartHandshake },
  find: { href: "/find-food", label: "Find Food", icon: Search },
  requests: { href: "/requests", label: "Requests", icon: ListChecks },
  insights: { href: "/insights", label: "AI Insights", icon: Sparkles, badge: "Beta" },
  impact: { href: "/impact", label: "Impact", icon: BarChart3 },
  profile: { href: "/profile", label: "Profile", icon: User },
} satisfies Record<string, AppNavItem>;

const NAV: Record<Role, AppNavItem[]> = {
  donor: [ITEMS.dashboard, ITEMS.donate, ITEMS.find, ITEMS.requests, ITEMS.insights, ITEMS.impact, ITEMS.profile],
  ngo: [ITEMS.ngoDashboard, ITEMS.find, ITEMS.requests, ITEMS.impact, ITEMS.profile],
  admin: [ITEMS.admin, ITEMS.find, ITEMS.requests, ITEMS.insights, ITEMS.impact, ITEMS.profile],
};

export const getNav = (role: Role | undefined): AppNavItem[] => NAV[role ?? "donor"];

/** Items shown in the mobile bottom bar (max 5). */
export const getMobileNav = (role: Role | undefined): AppNavItem[] =>
  getNav(role).filter((i) => i.href !== "/impact" && i.href !== "/insights").slice(0, 5);
