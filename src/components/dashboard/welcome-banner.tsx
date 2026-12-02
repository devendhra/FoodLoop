"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BadgeCheck, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fadeUp } from "@/lib/motion";

interface Props {
  name?: string;
  email?: string | null;
  pending?: boolean;
  roleLabel?: string;
  /** Short status chip shown next to the role, e.g. verification state. */
  status?: React.ReactNode;
  /** Replaces the default "Donate Food" call to action. */
  action?: React.ReactNode;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function WelcomeBanner({ name, email, pending, roleLabel = "Food donor", status, action }: Props) {
  const first = name?.split(" ")[0];
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      aria-label="Welcome"
      className="relative mb-6 overflow-hidden rounded-3xl bg-forest p-6 text-forest-foreground sm:p-8"
    >
      <div aria-hidden className="absolute -right-16 -top-20 size-72 rounded-full bg-lime/15 blur-3xl" />
      <div className="relative flex flex-wrap items-center justify-between gap-6">
        <div className="flex min-w-0 items-center gap-4">
          {pending || !name ? (
            <Skeleton className="size-14 rounded-2xl bg-white/10" />
          ) : (
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-lime font-heading text-lg font-extrabold text-lime-foreground" aria-hidden>
              {initials(name)}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">
              {pending || !first ? "Welcome back" : `Welcome back, ${first}`}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-forest-foreground/75">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-4 shrink-0 text-lime" aria-hidden />
                {roleLabel}
              </span>
              {status}
              {email && <span className="truncate">· {email}</span>}
            </p>
          </div>
        </div>
        <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
          {action ?? (
            <Button asChild size="lg" variant="lime">
              <Link href="/donate">
                <Plus /> Donate Food
              </Link>
            </Button>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
