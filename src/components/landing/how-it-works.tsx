"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HandHeart, Route, Utensils } from "lucide-react";
import { SectionHeading } from "./section-heading";
import { Stagger, StaggerItem } from "@/components/animations/reveal";

const STEPS = [
  {
    icon: Utensils,
    title: "List your surplus",
    body: "Add what you have, how much, when it expires and where to collect it. It takes about two minutes.",
  },
  {
    icon: HandHeart,
    title: "A verified NGO requests it",
    body: "Verified NGOs nearby see your listing and send a request. You accept or decline.",
  },
  {
    icon: Route,
    title: "Pick up and track",
    body: "Follow the request from accepted to picked up to completed, with a live timeline and map.",
  },
] as const;

export function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    const path = el?.querySelector<SVGPathElement>("[data-route]");
    if (!el || !path || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const len = path.getTotalLength();
    const ctx = gsap.context(() => {
      gsap.fromTo(
        path,
        { strokeDasharray: len, strokeDashoffset: len },
        {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 70%", end: "center 55%", scrub: 0.6 },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="how-it-works" aria-labelledby="how-heading" className="mx-auto max-w-7xl scroll-mt-24 px-4">
      <SectionHeading
        id="how-heading"
        eyebrow="How FoodLoop works"
        title="From surplus to supper in three steps"
        body="No phone tag, no spreadsheets. Donors, NGOs and admins all work from the same live request."
      />
      <div className="relative mt-14">
        <svg
          aria-hidden
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-[12%] top-6 hidden h-24 w-[76%] lg:block"
        >
          <path
            data-route
            d="M0 60 C 130 0, 230 120, 360 60 S 600 0, 700 60 S 900 120, 1000 60"
            fill="none"
            stroke="var(--lime)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="2 10"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <Stagger gap={0.14} className="relative grid gap-6 lg:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <StaggerItem key={title}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className="relative h-full rounded-3xl border bg-card p-7 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-forest text-lime">
                    <Icon className="size-6" aria-hidden />
                  </span>
                  <span className="font-heading text-5xl font-extrabold text-muted" aria-hidden>
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
