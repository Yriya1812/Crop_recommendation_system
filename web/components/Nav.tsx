"use client";

import { motion } from "motion/react";
import { SECTIONS } from "@/lib/site";
import { useActiveSection } from "@/lib/useActiveSection";

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="16" fill="#e3b23c" />
      <path d="M16 25 V15" stroke="#241912" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M16 17 C 9 17 7 12 7 9 C 12 9 16 11 16 17 Z" fill="#241912" />
      <path d="M16 14 C 16 9 19 7 24 7 C 24 12 21 15 16 14 Z" fill="#241912" />
    </svg>
  );
}

export default function Nav() {
  const active = useActiveSection();
  const links = SECTIONS.filter((s) => s.id !== "top");

  return (
    <motion.header
      className="fixed inset-x-0 top-3 z-50 flex justify-center px-3"
      initial={{ y: -90, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.1, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <nav
        aria-label="Main"
        className="flex h-14 w-full max-w-[1080px] items-center justify-between rounded-full border border-ink/10 bg-[rgba(244,249,245,0.74)] pl-3 pr-2 shadow-[0_14px_40px_-18px_rgba(16,28,22,0.55)] backdrop-blur-xl"
      >
        <a href="#top" className="flex items-center gap-2.5 font-display text-[1.02rem] font-bold tracking-tight text-ink">
          <Logo />
          <span className="hidden sm:inline">Crop Recommendation System</span>
          <span className="sm:hidden">Crop Advisor</span>
        </a>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {links.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={active === s.id ? "true" : undefined}
                className={`rounded-full px-3.5 py-2 font-display text-[0.95rem] font-semibold transition-colors ${
                  active === s.id ? "bg-ink text-mist" : "text-ink-2 hover:bg-ink/8"
                }`}
              >
                {s.nav}
              </a>
            </li>
          ))}
        </ul>

        <a href="#advisor" className="btn btn-ink !px-5 !py-2.5 !text-[0.95rem]">
          Try the advisor
        </a>
      </nav>
    </motion.header>
  );
}
