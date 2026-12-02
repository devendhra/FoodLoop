"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/** Card that fades in, then gently floats on the Y axis. Framer owns opacity + y here; nothing else animates this element. */
export function Floating({
  children,
  className,
  delay = 0,
  distance = 8,
  duration = 5,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1, y: [0, -distance, 0] }}
      transition={{
        opacity: { delay, duration: 0.6 },
        scale: { delay, duration: 0.6 },
        y: { delay: delay + 0.6, duration, repeat: Infinity, ease: "easeInOut" },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}
