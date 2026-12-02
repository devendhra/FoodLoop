import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Stagger, StaggerItem } from "@/components/animations/reveal";
import panelImage from "@/assets/images/food-produce.jpg";

const POINTS = [
  "Donate surplus food in two minutes",
  "Find food from verified donors nearby",
  "Track every request, step by step",
  "Join a community working toward zero waste",
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen flex-1 lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-forest-foreground lg:flex">
        <Image src={panelImage} alt="" fill placeholder="blur" sizes="50vw" className="object-cover opacity-25" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-forest/70 via-forest/85 to-forest" />
        <div aria-hidden className="absolute -bottom-24 -right-24 size-96 rounded-full bg-lime/20 blur-3xl" />
        <div className="relative"><Logo light /></div>
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-widest text-lime">Share food. End hunger.</p>
          <p className="mt-4 font-heading text-4xl font-extrabold leading-tight xl:text-5xl">
            Surplus food belongs on a plate, not in a bin.
          </p>
          <Stagger gap={0.1} delay={0.2} className="mt-10 space-y-4">
            {POINTS.map((p) => (
              <StaggerItem key={p} className="flex items-center gap-3 text-sm text-forest-foreground/90">
                <CheckCircle2 className="size-5 shrink-0 text-lime" aria-hidden /> {p}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
        <p className="relative text-xs text-forest-foreground/60">Impact figures on FoodLoop are estimates.</p>
      </aside>
      <main id="main" className="flex items-center justify-center bg-background px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {children}
        </div>
      </main>
    </div>
  );
}
