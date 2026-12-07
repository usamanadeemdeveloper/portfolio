"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";

type MotionFadeProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export default function MotionFade({
  children,
  className,
  delay = 0.1,
}: MotionFadeProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.section>
  );
}
