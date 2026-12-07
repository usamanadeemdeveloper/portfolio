"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

export function useCountUp(target: number, durationSeconds = 2) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView || Number.isNaN(target) || target <= 0) return;

    let current = 0;
    const totalFrames = Math.max(1, Math.round(durationSeconds * 60));
    const increment = target / totalFrames;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 1000 / 60);

    return () => clearInterval(timer);
  }, [inView, target, durationSeconds]);

  return { count, ref };
}
