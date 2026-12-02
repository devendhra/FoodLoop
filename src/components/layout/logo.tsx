import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-8 text-primary", className)} fill="none" aria-hidden>
      <path d="M16 28C8 23 3 18 3 11.5 3 7.5 6 5 9.5 5c2.8 0 5 1.6 6.5 4C17.500 6.600 19.700 5 22.500 5 26 5 29 7.500 29 11.500 29 18 24 23 16 28Z" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M16 24c-5-3.500-8-7-8-11" stroke="var(--lime)" strokeWidth="2.500" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <Link href="/" aria-label="FoodLoop home" className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className={cn("text-xl font-extrabold tracking-tight", light ? "text-white" : "text-forest dark:text-white")}>
        FoodLoop
      </span>
    </Link>
  );
}
