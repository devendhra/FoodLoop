"use client";

import { useSession } from "next-auth/react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { NotificationBell } from "./notification-bell";

const ROLE_LABEL = { donor: "Donor", ngo: "NGO", admin: "Admin" } as const;

export function Topbar() {
  const { data: session } = useSession();
  const user = session?.user;
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur md:px-8">
      <div className="lg:hidden"><Logo /></div>
      <div className="ml-auto flex items-center gap-2">
        <div className="lg:hidden"><ThemeToggle /></div>
        <NotificationBell />
        <div className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3">
          <span className="grid size-7 place-items-center rounded-full bg-forest text-xs font-bold text-lime" aria-hidden>
            {user?.name?.[0]?.toUpperCase() ?? "F"}
          </span>
          <span className="hidden text-xs leading-tight sm:block">
            <span className="block font-semibold">{user?.name ?? "Food Hero"}</span>
            {user && <span className="block text-[10px] text-muted-foreground">{ROLE_LABEL[user.role]}</span>}
          </span>
        </div>
      </div>
    </header>
  );
}
