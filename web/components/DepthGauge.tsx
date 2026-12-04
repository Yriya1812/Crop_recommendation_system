"use client";

import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { SECTIONS } from "@/lib/site";
import { useActiveSection } from "@/lib/useActiveSection";

const MAX_DEPTH = 180;

/**
 * Left-edge depth gauge: navigation and scroll progress in one. The page is a
 * core sample, so scrolling down is literally going deeper.
 */
export default function DepthGauge() {
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const depth = useTransform(smooth, (v) => `${Math.round(v * MAX_DEPTH)} cm`);
  const fill = useTransform(smooth, (v) => v);

  return (
    <aside
      aria-label="Page depth"
      className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 min-[1360px]:block"
    >
      <div className="flex flex-col items-center gap-3 rounded-full border border-white/10 bg-[rgba(16,23,20,0.82)] px-3 py-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.7)] backdrop-blur-xl">
        <div className="relative flex flex-col items-center">
          <div className="absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-white/15" />
          <motion.div
            className="absolute inset-y-2 left-1/2 w-[2px] origin-top -translate-x-1/2 rounded-full bg-wheat"
            style={{ scaleY: fill }}
          />
          <ul className="relative flex flex-col gap-9 py-1">
            {SECTIONS.map((s) => {
              const on = active === s.id;
              return (
                <li key={s.id} className="relative">
                  <a
                    href={`#${s.id}`}
                    aria-label={`${s.label}: ${s.nav}`}
                    aria-current={on ? "true" : undefined}
                    className="group relative flex h-4 w-4 items-center justify-center"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        on ? "h-3.5 w-3.5 bg-wheat shadow-[0_0_0_5px_rgba(227,178,60,0.22)]" : "h-2 w-2 bg-straw/40 group-hover:bg-straw"
                      }`}
                    />
                    <span
                      className={`pointer-events-none absolute left-8 whitespace-nowrap rounded-full bg-[rgba(16,23,20,0.9)] px-3 py-1 font-display text-[0.82rem] font-semibold text-straw transition-all duration-300 ${
                        on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                    >
                      {s.label}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <motion.span className="num text-[0.72rem] font-semibold text-wheat-2">{depth}</motion.span>
      </div>
    </aside>
  );
}
