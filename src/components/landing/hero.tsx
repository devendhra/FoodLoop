"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ArrowRight, BadgeCheck, MapPin, Search, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { Floating } from "@/components/animations/floating";
import { Magnetic } from "@/components/animations/magnetic";
import heroImage from "@/assets/images/hero-packing.jpg";
import { INTRO_DONE_EVENT } from "./intro-loader";
import type { PlatformImpact } from "@/lib/impact";

const LINES = [
  { text: "Turn surplus food", accent: false },
  { text: "into someone's", accent: false },
  { text: "next meal.", accent: true },
] as const;

type HeroImpact = Pick<PlatformImpact, "mealsServed" | "partnerNgos" | "donors"> | null;

export function Hero({ impact }: { impact: HeroImpact }) {
  const root = useRef<HTMLElement>(null);

  // A passive effect, so it runs after the sibling IntroLoader's effect has set `data-intro="playing"` on <html>.
  // While the intro plays, the reveal waits for `foodloop:intro-done`; ScrollTrigger is refreshed first so
  // positions are measured without the overlay.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let revert: (() => void) | undefined;

    const start = () => {
      if (reduced) {
        el.removeAttribute("data-reveal-pending");
        return;
      }
      gsap.registerPlugin(ScrollTrigger, SplitText);
      const ctx = gsap.context(() => {
        const lines: HTMLElement[] = [];
        const words: HTMLElement[] = [];

        // Split each heading line separately so per-line styling (the lime accent) survives the split.
        gsap.utils.toArray<HTMLElement>("[data-hero-line]").forEach((group) => {
          const split = SplitText.create(group, {
            type: "lines,words",
            linesClass: "hero-line",
            wordsClass: "hero-word",
            // Split per line-span: keep the words readable so the h1's accessible name survives the split.
            aria: "none",
          });
          split.lines.forEach((line) => {
            const mask = document.createElement("div");
            mask.className = "hero-line-mask";
            line.parentNode?.insertBefore(mask, line);
            mask.appendChild(line);
            lines.push(line as HTMLElement);
          });
          words.push(...(split.words as HTMLElement[]));
        });

        const fades = gsap.utils.toArray<HTMLElement>("[data-fade]");
        gsap.set(lines, { yPercent: 112 });
        gsap.set(words, { autoAlpha: 0 });
        gsap.set(fades, { y: 18, opacity: 0 });
        // Plain inset() so GSAP interpolates reliably; rounded corners come from the frame's overflow-hidden.
        // Wiping upward matches the direction the heading lines rise.
        gsap.set("[data-clip]", { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set("[data-zoom]", { scale: 1.12 });
        el.removeAttribute("data-reveal-pending");

        // One timeline: the image wipe and the heading lines start on the same beat and land together.
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.15 });
        tl.to("[data-clip]", { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "power3.out" }, 0)
          .to(lines, { yPercent: 0, duration: 1.05, stagger: 0.12 }, 0)
          .to(words, { autoAlpha: 1, duration: 0.45, stagger: 0.015 }, 0.35)
          .to(fades, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08 }, 0.6);

        gsap.to("[data-zoom]", { scale: 1, duration: 1.6, ease: "power3.out", delay: 0.2 });
        gsap.to("[data-parallax]", {
          yPercent: 9,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      }, el);
      revert = () => ctx.revert();
    };

    const html = document.documentElement;
    if (html.dataset.intro !== "playing") {
      start();
      return () => revert?.();
    }
    const onDone = () => {
      ScrollTrigger.refresh();
      start();
    };
    window.addEventListener(INTRO_DONE_EVENT, onDone, { once: true });
    return () => {
      window.removeEventListener(INTRO_DONE_EVENT, onDone);
      revert?.();
    };
  }, []);

  return (
    <section ref={root} data-reveal-pending="true" className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-16">
      <noscript>
        <style>{`[data-reveal-pending] .hero-title,[data-reveal-pending] [data-fade],[data-reveal-pending] [data-clip]{opacity:1!important}`}</style>
      </noscript>
      <div aria-hidden className="pointer-events-none absolute -left-24 top-0 -z-10 size-[28rem] rounded-full bg-lime/20 blur-3xl" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[radial-gradient(55%_45%_at_72%_8%,rgb(145_201_75/0.16),transparent_70%)]"
      />
      <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-8">
        <div>
          <span
            data-fade
            className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3.5 py-1.5 text-xs font-semibold text-primary shadow-soft"
          >
            <span className="size-1.5 rounded-full bg-lime" aria-hidden /> Food rescue, made simple
          </span>
          <h1 className="hero-title mt-6 text-[2.6rem] font-extrabold leading-[1.05] text-forest dark:text-white sm:text-6xl lg:text-[4.25rem]">
            {LINES.map(({ text, accent }) => (
              <span key={text} data-hero-line className={`block ${accent ? "text-primary" : ""}`}>
                {text}
              </span>
            ))}
          </h1>
          <p data-fade className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            FoodLoop connects restaurants, event organizers and individuals with verified NGOs, so surplus food reaches
            people who need it instead of the bin.
          </p>
          <div data-fade className="mt-8 flex flex-wrap gap-3">
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="forest" className="group">
                <Link href="/donate">
                  Donate Surplus Food
                  <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="outline">
                <Link href="/find-food">
                  <Search /> Find Food Nearby
                </Link>
              </Button>
            </Magnetic>
          </div>
          {impact && impact.donors > 0 && (
            <p data-fade className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
              <BadgeCheck className="size-4 text-primary" aria-hidden />
              <span>
                <strong className="font-semibold text-foreground">{impact.donors.toLocaleString("en-IN")}</strong> donors
                and <strong className="font-semibold text-foreground">{impact.partnerNgos.toLocaleString("en-IN")}</strong>{" "}
                verified NGOs on the platform
              </span>
            </p>
          )}
        </div>

        <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
          <div data-clip className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-lift sm:aspect-[5/5] lg:aspect-[4/4.6]">
            <div data-parallax className="absolute -inset-y-[5%] inset-x-0">
              <div data-zoom className="absolute inset-0 will-change-transform">
                <Image
                  src={heroImage}
                  alt="Volunteers packing donated food into bags for distribution"
                  fill
                  preload
                  placeholder="blur"
                  sizes="(min-width: 1024px) 560px, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest/55 via-transparent to-transparent" />
          </div>

          {impact && (
            <Floating delay={0.9} className="absolute -left-2 bottom-8 z-10 sm:-left-8">
              <div className="rounded-2xl border bg-card px-4 py-3 shadow-lift">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Utensils className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xl font-extrabold leading-tight">
                      <AnimatedCounter value={impact.mealsServed} />
                    </p>
                    <p className="text-xs text-muted-foreground">Meals rescued</p>
                  </div>
                </div>
              </div>
            </Floating>
          )}
          <Floating delay={1.2} distance={6} duration={6} className="absolute -right-2 top-10 z-10 sm:-right-6">
            <div className="flex items-center gap-2.5 rounded-2xl border bg-card px-3.5 py-2.5 shadow-lift">
              <span className="grid size-8 place-items-center rounded-full bg-lime text-lime-foreground">
                <MapPin className="size-4" aria-hidden />
              </span>
              <p className="text-xs font-semibold leading-tight">
                Nearby NGOs
                <span className="block font-normal text-muted-foreground">matched by distance</span>
              </p>
            </div>
          </Floating>
          {impact && impact.partnerNgos > 0 && (
            <Floating delay={1.5} distance={7} duration={5.5} className="absolute -bottom-5 right-6 z-10 hidden sm:block">
              <div className="flex items-center gap-2.5 rounded-2xl bg-forest px-4 py-2.5 text-forest-foreground shadow-lift">
                <BadgeCheck className="size-5 text-lime" aria-hidden />
                <p className="text-xs font-semibold">
                  <AnimatedCounter value={impact.partnerNgos} /> verified NGOs
                </p>
              </div>
            </Floating>
          )}
        </div>
      </div>
    </section>
  );
}
