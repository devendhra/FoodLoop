"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

interface SplitLinesProps {
  children: ReactNode;
  className?: string;
  id?: string;
  /** Rendered element — headings keep their semantics. */
  as?: "div" | "h1" | "h2" | "h3" | "h4" | "p" | "span";
  /** Animate on mount (above the fold) instead of when scrolled into view. */
  immediate?: boolean;
  /** Seconds to wait before the reveal starts. */
  delay?: number;
  /** Seconds between each line's reveal. */
  stagger?: number;
  /** Fade words in with a micro-stagger for extra depth. */
  words?: boolean;
}

/**
 * Premium masked line-by-line text reveal powered by GSAP SplitText. Each detected line is wrapped in an
 * overflow-hidden mask and rises from below with a soft power4 ease; optionally words fade in underneath.
 * Reduced-motion users and no-JS visitors see the plain text.
 */
export function SplitLines({
  children,
  className,
  id,
  as = "div",
  immediate = false,
  delay = 0,
  stagger = 0.12,
  words = false,
}: SplitLinesProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);

      const split = SplitText.create(el, {
        type: "lines,words",
        linesClass: "gs-lines",
        wordsClass: "gs-words",
        aria: "auto",
      });

      split.lines.forEach((line) => {
        const mask = document.createElement("div");
        mask.className = "gsap-line-mask";
        line.parentNode?.insertBefore(mask, line);
        mask.appendChild(line);
      });

      gsap.set(split.lines, { yPercent: 112 });
      if (words) gsap.set(split.words, { autoAlpha: 0 });

      const tl = gsap.timeline({
        delay,
        defaults: { ease: "power4.out" },
        scrollTrigger: immediate ? undefined : { trigger: el, start: "top 88%", once: true },
      });
      tl.to(split.lines, { yPercent: 0, duration: 1, stagger });
      if (words) {
        tl.to(split.words, { autoAlpha: 1, duration: 0.55, stagger: 0.02 }, "-=0.55");
      }
    },
    { scope: ref },
  );

  const Tag = as;
  return (
    <Tag ref={ref as never} id={id} className={className}>
      {children}
    </Tag>
  );
}
