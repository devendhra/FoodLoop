"use client";

import Image, { type StaticImageData } from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "./section-heading";
import { Stagger, StaggerItem } from "@/components/animations/reveal";
import { easeOut, viewportOnce } from "@/lib/motion";
import curry from "@/assets/images/food-curry.jpg";
import bread from "@/assets/images/food-bread.jpg";
import produce from "@/assets/images/food-produce.jpg";
import sandwich from "@/assets/images/food-sandwich.jpg";
import { cn } from "@/lib/utils";

const ITEMS: { src: StaticImageData; alt: string; title: string; note: string; cls: string }[] = [
  { src: curry, alt: "A copper bowl of paneer curry with rice and flatbread", title: "Cooked meals", note: "Restaurants and event kitchens", cls: "sm:row-span-2 aspect-[4/5] sm:aspect-auto" },
  { src: bread, alt: "Rustic loaves of seeded bread", title: "Bakery", note: "Fresh bread and pastries", cls: "aspect-[4/3]" },
  { src: produce, alt: "Bowls of colourful chopped vegetables and legumes", title: "Fresh produce", note: "Vegetables and prepared ingredients", cls: "aspect-[4/3]" },
  { src: sandwich, alt: "Toasted sandwiches on a wooden board", title: "Cafe and deli", note: "Ready-to-eat items", cls: "sm:col-span-2 aspect-[16/9] sm:aspect-[21/8]" },
];

export function Showcase() {
  return (
    <section aria-labelledby="showcase-heading" className="mx-auto max-w-7xl px-4">
      <SectionHeading
        id="showcase-heading"
        eyebrow="What gets rescued"
        title="Good food, wherever it's left over"
        body="Donors list cooked meals, bakery, produce and packaged items. Every listing shows quantity, expiry and pickup window."
      />
      <Stagger gap={0.1} className="mt-12 grid gap-4 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <StaggerItem key={item.title} className={cn("group relative overflow-hidden rounded-3xl", item.cls)}>
            <motion.div
              initial={{ scale: 1.14 }}
              whileInView={{ scale: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 1.15, ease: easeOut }}
              className="absolute inset-0"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 1280px) 620px, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </motion.div>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-forest/75 via-forest/10 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="text-sm text-white/80">{item.note}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}
