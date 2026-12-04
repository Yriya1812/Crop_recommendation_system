"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";

type Props = {
  /** Lines render on their own row; words rise out of a mask one by one. */
  lines: string[];
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount (hero) instead of when scrolled into view. */
  immediate?: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Words({ lines, className = "", delay = 0, stagger = 0.07, immediate }: Props) {
  // Watch the wrapper, not the words: each word starts clipped by its own mask,
  // so an observer on the word itself would never see it enter the viewport.
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const show = immediate || seen;
  let index = 0;

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{lines.join(" ")}</span>
      <span aria-hidden="true">
        {lines.map((line, li) => {
          const words = line.split(" ");
          return (
            <span key={li} className="block">
              {words.map((word, wi) => {
                const i = index++;
                return (
                  <span
                    key={wi}
                    className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom"
                  >
                    <motion.span
                      className="inline-block"
                      initial={{ y: "115%" }}
                      animate={{ y: show ? "0%" : "115%" }}
                      transition={{ duration: 0.9, ease: EASE, delay: show ? delay + i * stagger : 0 }}
                    >
                      {word}
                      {wi < words.length - 1 ? " " : ""}
                    </motion.span>
                  </span>
                );
              })}
            </span>
          );
        })}
      </span>
    </span>
  );
}
