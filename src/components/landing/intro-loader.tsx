"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const LINES = ["Good food.", "Right hands.", "Zero waste."];
const STORAGE_KEY = "fl-intro-seen";
export const INTRO_DONE_EVENT = "foodloop:intro-done";

function hasSeen(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === "1" || document.documentElement.dataset.introSeen === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(STORAGE_KEY, "1");
  } catch {
    /* storage unavailable */
  }
}

/**
 * Centered intro loader for the home page (GSAP): a bowl with steam draws itself while three taglines reveal
 * line by line. Plays once per browser tab session; repeat visitors and reduced-motion users never see it —
 * the inline script in the root layout and the CSS in globals.css hide #intro-loader before paint.
 *
 * The overlay is always server-rendered so markup matches during hydration; pieces stay hidden by CSS until
 * GSAP takes over. `gone` only flips after the intro (or immediately for skipped visitors), removing the node.
 * Completion is announced synchronously through `foodloop:intro-done` — by then every mount effect has run.
 */
export function IntroLoader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    if (hasSeen() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => setGone(true), 0);
      return () => window.clearTimeout(t);
    }

    const html = document.documentElement;
    html.dataset.intro = "playing";
    document.body.style.overflow = "hidden";
    gsap.registerPlugin(ScrollTrigger);

    const done = () => {
      markSeen();
      document.body.style.overflow = "";
      delete html.dataset.intro;
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      setGone(true);
    };

    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>("[data-draw]");
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, autoAlpha: 0 });
      });
      gsap.set("[data-line]", { yPercent: 115, autoAlpha: 0 });
      gsap.set("[data-bar]", { scaleX: 0, autoAlpha: 0, transformOrigin: "0% 50%" });
      gsap.set(el, { autoAlpha: 0 });

      const tl = gsap.timeline({ defaults: { ease: "power3.out" }, onComplete: done });
      tl.to(el, { autoAlpha: 1, duration: 0.35 })
        .to(paths, { strokeDashoffset: 0, autoAlpha: 1, duration: 0.9, stagger: 0.1, ease: "power2.inOut" }, "<0.1")
        .to("[data-line]", { yPercent: 0, autoAlpha: 1, duration: 0.55, stagger: 0.18 }, "-=0.5")
        .to("[data-bar]", { scaleX: 1, autoAlpha: 1, duration: 1.0, ease: "power1.inOut" }, "<0.1")
        .to({}, { duration: 0.35 })
        .to("[data-line]", { yPercent: -20, autoAlpha: 0, duration: 0.3, stagger: 0.05 })
        .to("[data-draw], [data-bar]", { autoAlpha: 0, duration: 0.25 }, "<")
        .to(el, { autoAlpha: 0, duration: 0.3 });
    }, el);

    return () => {
      ctx.revert();
      document.body.style.overflow = "";
      if (html.dataset.intro === "playing") delete html.dataset.intro;
    };
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      id="intro-loader"
      role="status"
      aria-label="Loading FoodLoop"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/60 px-6 backdrop-blur-sm"
    >
      <noscript>
        <style>{`#intro-loader{display:none!important}`}</style>
      </noscript>

      <div className="flex flex-col items-center text-center">
        <svg viewBox="0 0 120 96" className="h-24 w-28" fill="none" aria-hidden>
          {/* steam */}
          <path data-draw d="M44 40C41 34 47 30 44 24" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />
          <path data-draw d="M60 38C57 32 63 28 60 22" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />
          <path data-draw d="M76 40C73 34 79 30 76 24" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" />
          {/* bowl */}
          <path data-draw d="M18 52H102C102 52 92 80 60 80C28 80 18 52 18 52" stroke="var(--forest)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* foot */}
          <path data-draw d="M46 80H74L70 88H50Z" stroke="var(--forest)" strokeWidth="2.5" strokeLinejoin="round" />
          {/* lime accent dot on rim */}
          <path data-draw d="M96 46C99 46 101 48 101 51" stroke="var(--lime-foreground)" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <p className="mt-6 font-heading text-lg font-extrabold tracking-tight text-foreground" aria-hidden>
          {LINES.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.12em]">
              <span data-line className={`block ${i === LINES.length - 1 ? "text-primary" : ""}`}>
                {line}
              </span>
            </span>
          ))}
        </p>

        <div className="mt-5 h-0.5 w-40 overflow-hidden rounded-full bg-border">
          <div data-bar className="h-full rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
