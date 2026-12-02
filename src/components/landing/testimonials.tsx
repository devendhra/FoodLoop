import { SectionHeading } from "./section-heading";
import { Stagger, StaggerItem } from "@/components/animations/reveal";
import { TESTIMONIALS } from "@/data/testimonials";
import { Quote } from "lucide-react";

export function Testimonials() {
  return (
    <section aria-labelledby="voices-heading" className="mx-auto max-w-7xl px-4">
      <SectionHeading id="voices-heading" eyebrow="Voices" title="What donors and NGOs tell us" />
      <Stagger gap={0.12} className="mt-12 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map(({ icon: Icon, quote, role }) => (
          <StaggerItem key={role}>
            <figure className="group flex h-full flex-col rounded-3xl border bg-card p-7 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/25 hover:shadow-lift">
              <Quote className="size-7 text-lime transition-transform duration-300 group-hover:-rotate-6" aria-hidden />
              <blockquote className="mt-4 flex-1 text-base leading-relaxed">{quote}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 text-sm font-semibold">
                <span className="grid size-9 place-items-center rounded-full bg-forest text-lime">
                  <Icon className="size-4" aria-hidden />
                </span>
                {role}
              </figcaption>
            </figure>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
