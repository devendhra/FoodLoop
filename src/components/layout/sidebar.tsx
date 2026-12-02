"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { useSession } from "next-auth/react";
import { getNav } from "./app-nav";
import { cn } from "@/lib/utils";

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ className }: { className?: string }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  return (
    <aside className={cn("w-64 shrink-0 flex-col bg-forest p-4 text-forest-foreground", className)}>
      <div className="px-2 py-3"><Logo light /></div>
      <nav aria-label="Primary" className="mt-6 flex-1">
        <ul className="space-y-1">
          {getNav(session?.user.role).map(({ href, label, icon: Icon, badge }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active ? "text-white" : "text-forest-foreground/75 hover:text-white",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sidebar-pill"
                      className="absolute inset-0 rounded-xl bg-white/12 ring-1 ring-white/10"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <Icon className={cn("relative size-4 transition-colors", active && "text-lime")} aria-hidden />
                  <span className="relative">{label}</span>
                  {badge && (
                    <span className="relative ml-auto rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                      {badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-2">
        <div className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2 text-sm">
          <span>Dark Mode</span>
          <ThemeToggle />
        </div>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-forest-foreground/75 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4" aria-hidden /> Sign out
        </button>
      </div>
    </aside>
  );
}
