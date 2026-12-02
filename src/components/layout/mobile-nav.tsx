"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import { getMobileNav } from "./app-nav";
import { isActive } from "./sidebar";
import { cn } from "@/lib/utils";


export function MobileNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  return (
    <nav aria-label="Primary mobile" className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur lg:hidden">
      <ul className="flex justify-around">
        {getMobileNav(session?.user.role).map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-w-16 flex-col items-center gap-0.5 px-2 py-2.5 text-[11px] font-medium",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                {active && <motion.span layoutId="mobile-nav-indicator" aria-hidden className="absolute inset-x-3 top-0 h-0.5 rounded-full bg-primary" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                <Icon className="size-5" aria-hidden />
                {label.split(" ")[0]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
