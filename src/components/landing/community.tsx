"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, HeartHandshake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/animations/magnetic";
import { Reveal, Stagger, StaggerItem } from "@/components/animations/reveal";
import { SectionHeading } from "./section-heading";
import { easeOut, viewportOnce } from "@/lib/motion";
import communityImage from "@/assets/images/community-distribution.jpg";
import type { PlatformImpact } from "@/lib/impact";

export function Community({ partners }: { partners: PlatformImpact["partners"] }) {
  return (
    <section aria-labelledby="community-heading" className="mx-auto max-w-7xl px-4">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ clipPath: "inset(0 0 100% 0 round 2rem)" }}
          whileInView={{ clipPath: "inset(0 0 0% 0 round 2rem)" }}
          viewport={viewportOnce}
          transition={{ duration: 1.1, ease: easeOut }}
          className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lift"
        >
          <motion.div
            initial={{ scale: 1.12 }}
            whileInView={{ scale: 1 }}
            viewport={viewportOnce}
            transition={{ duration: 1.4, ease: easeOut }}
            className="absolute inset-0"
          >
            <Image
              src={communityImage}
              alt="Volunteers unloading boxes of food from a truck on a neighbourhood street"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
            />
          </motion.div>
        </motion.div>
        <div>
          <SectionHeading
            id="community-heading"
            align="left"
            eyebrow="Community impact"
            title="Neighbourhood kitchens, shelters and volunteer groups"
            body="Verified NGOs on FoodLoop turn a donor's surplus into meals for the communities they already serve."
          />
          {partners.length > 0 ? (
            <Stagger gap={0.08} className="mt-7 space-y-3">
              {partners.slice(0, 4).map((p) => (
                <StaggerItem key={p.name} className="flex items-center gap-3 rounded-2xl border bg-card p-4 shadow-soft">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <HeartHandshake className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    {p.servesPeople > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Serves about {p.servesPeople.toLocaleString("en-IN")} people
                      </p>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          ) : null}
          <Reveal className="mt-8">
            <Magnetic strength={0.25} className="group">
              <Button asChild variant="forest" size="lg">
                <Link href="/impact">
                  See the full impact <ArrowRight className="transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
