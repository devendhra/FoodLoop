import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { DonateForm } from "@/components/donation/donate-form";

export const metadata: Metadata = { title: "Donate Food" };

const TIPS = [
  "Only list food that is fresh, covered and safe to eat.",
  "Be honest about the expiry time. Expired listings are removed automatically.",
  "Mention common allergens in the description.",
  "Make the pickup window long enough for an NGO to arrive.",
];

export default function DonatePage() {
  return (
    <>
      <PageHeader title="Donate Food" description="Share your surplus food with those in need." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <DonateForm />
        <aside className="rounded-2xl border bg-forest p-6 text-forest-foreground xl:sticky xl:top-24" aria-labelledby="tips-heading">
          <ShieldCheck className="size-6 text-lime" aria-hidden />
          <h2 id="tips-heading" className="mt-3 font-heading text-lg font-extrabold">
            Food safety first
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-forest-foreground/80">
            {TIPS.map((t) => (
              <li key={t} className="flex gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-lime" />
                {t}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
