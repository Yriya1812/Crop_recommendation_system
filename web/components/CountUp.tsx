"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef } from "react";

type Props = {
  to: number;
  digits?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  /** Wait until scrolled into view before counting. */
  whenInView?: boolean;
  className?: string;
};

export default function CountUp({
  to,
  digits = 0,
  prefix = "",
  suffix = "",
  duration = 1.4,
  whenInView = true,
  className,
}: Props) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const mv = useMotionValue(reduce ? to : 0);
  const text = useTransform(mv, (v) => `${prefix}${v.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}${suffix}`);

  useEffect(() => {
    if (reduce) {
      mv.set(to);
      return;
    }
    if (whenInView && !seen) return;
    const controls = animate(mv, to, { duration, ease: [0.22, 1, 0.36, 1] });
    return () => controls.stop();
  }, [to, seen, whenInView, duration, mv, reduce]);

  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}
