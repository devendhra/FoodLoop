"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Logo } from "./logo";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";

const COLUMNS = [
  {
    title: "Platform",
    links: [
      { href: "/donate", label: "Donate Food" },
      { href: "/find-food", label: "Find Food" },
      { href: "/impact", label: "Our Impact" },
      { href: "/#how-it-works", label: "How It Works" },
    ],
  },
  {
    title: "Get involved",
    links: [
      { href: "/register", label: "Become a donor" },
      { href: "/register", label: "Register your NGO" },
      { href: "/login", label: "Log in" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer id="about" className="mt-24 bg-forest text-forest-foreground sm:mt-32">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <Reveal>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-forest-foreground/75">
            FoodLoop is a food waste redistribution platform that connects surplus food donors with verified NGOs and
            communities. Share food. End hunger.
          </p>
        </Reveal>
        <Stagger gap={0.08} className="grid grid-cols-1 gap-10 md:col-span-2 md:grid-cols-2">
          {COLUMNS.map((col) => (
            <StaggerItem key={col.title}>
              <nav aria-label={col.title}>
                <h2 className="text-sm font-bold text-lime">{col.title}</h2>
                <ul className="mt-4 space-y-2.5 text-sm text-forest-foreground/75">
                  {col.links.map((l) => (
                    <motion.li
                      key={l.label}
                      whileHover={{ x: 4 }}
                      transition={{ type: "spring", stiffness: 400, damping: 22 }}
                    >
                      <Link href={l.href} className="transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-forest-foreground/60">
        <p>© {new Date().getFullYear()} FoodLoop. Impact figures are estimates.</p>
        <p className="mt-1.5 flex items-center justify-center gap-4">
          <Link href="/privacy" className="transition-colors hover:text-white">Privacy</Link>
          <span aria-hidden>·</span>
          <Link href="/terms" className="transition-colors hover:text-white">Terms</Link>
        </p>
      </div>
    </footer>
  );
}
