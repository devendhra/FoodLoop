"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { fadeUp, stagger, viewportOnce } from "@/lib/motion";

type DivProps = Omit<HTMLMotionProps<"div">, "variants" | "initial" | "whileInView" | "viewport">;

/** Fade-up reveal when scrolled into view. Reduced motion is handled globally by MotionConfig. */
export function Reveal({ delay = 0, ...props }: DivProps & { delay?: number }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={viewportOnce}
      transition={delay ? { delay } : undefined}
      {...props}
    />
  );
}

/** Container that staggers its <StaggerItem> children when scrolled into view. */
export function Stagger({ gap = 0.1, delay = 0, ...props }: DivProps & { gap?: number; delay?: number }) {
  return <motion.div variants={stagger(gap, delay)} initial="hidden" whileInView="visible" viewport={viewportOnce} {...props} />;
}

export function StaggerItem(props: DivProps) {
  return <motion.div variants={fadeUp} {...props} />;
}
