"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/animations/magnetic";
import { SplitLines } from "@/components/animations/split-lines";
import marketImage from "@/assets/images/food-market.jpg";

export function CtaBanner() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.registerPlugin(ScrollTrigger);
      gsap.fromTo(
        "[data-cta-bg]",
        { scale: 1.14 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className="mx-auto max-w-7xl px-4">
      <div className="relative overflow-hidden rounded-[2rem] px-6 py-16 text-center text-white sm:py-20">
        <div data-cta-bg className="absolute inset-0 will-change-transform">
          <Image src={marketImage} alt="" fill placeholder="blur" sizes="(min-width: 1280px) 1216px, 100vw" className="object-cover" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-forest/85" />
        <div className="relative">
          <SplitLines
            as="h2"
            words
            stagger={0.1}
            className="mx-auto max-w-2xl text-3xl font-extrabold sm:text-5xl"
          >
            Ready to close the loop on food waste?
          </SplitLines>
          <p className="mx-auto mt-4 max-w-xl text-base text-white/80">
            Whether you have surplus to share or a community to feed, FoodLoop makes it simple, safe and fast.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="lime" className="group">
                <Link href="/register">
                  Get started free <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Magnetic strength={0.25}>
              <Button asChild size="lg" variant="outline" className="border-white/40 bg-transparent text-white hover:border-white hover:bg-white/10">
                <Link href="/impact">See our impact</Link>
              </Button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
