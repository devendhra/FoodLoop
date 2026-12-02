import { BadgeCheck, BarChart3, BellRing, MapPinned, ShieldCheck, Timer } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Stagger, StaggerItem } from "@/components/animations/reveal";

const FEATURES = [
  { icon: BadgeCheck, title: "Verified NGOs only", body: "Admins review every NGO before it can request food, so donations go to real organisations." },
  { icon: MapPinned, title: "Find food nearby", body: "Search by distance with Near Me, then switch between list and map." },
  { icon: Timer, title: "Expiry-aware", body: "Countdowns and automatic expiry keep unsafe or stale listings out of circulation." },
  { icon: BellRing, title: "Notified at every step", body: "Donors and NGOs are alerted the moment a request is made, accepted, collected or completed." },
  { icon: ShieldCheck, title: "One request, one NGO", body: "A listing is claimed atomically, so two NGOs can never be promised the same food." },
  { icon: BarChart3, title: "Honest impact numbers", body: "Meals, kg and CO₂ are computed from completed donations and labelled as estimates." },
];

export function WhyFoodLoop() {
  return (
    <section aria-labelledby="why-heading" className="mx-auto max-w-7xl px-4">
      <SectionHeading
        id="why-heading"
        eyebrow="Why FoodLoop"
        title="Built for trust, speed and clarity"
        body="The details that make surplus food actually move."
      />
      <Stagger gap={0.07} className="mt-12 grid gap-px overflow-hidden rounded-3xl border bg-border sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, body }) => (
          <StaggerItem key={title} className="group bg-card p-7 transition-colors hover:bg-muted/60">
            <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
            <h3 className="mt-5 text-lg font-bold">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
