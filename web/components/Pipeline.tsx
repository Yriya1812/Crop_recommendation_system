"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { PIPELINE, type Step } from "@/lib/results";
import StrataEdge from "./StrataEdge";
import Words from "./Words";

const ICONS: Record<string, React.ReactNode> = {
  data: (
    <>
      <rect x="4" y="6" width="24" height="20" rx="3" />
      <path d="M4 12 H28 M4 18 H28 M12 6 V26 M20 6 V26" />
    </>
  ),
  notebook: (
    <>
      <rect x="7" y="4" width="18" height="24" rx="3" />
      <path d="M11 11 H21 M11 16 H21 M11 21 H17" />
      <path d="M4 9 H7 M4 15 H7 M4 21 H7" />
    </>
  ),
  model: (
    <>
      <path d="M16 3 L28 9.5 V22.5 L16 29 L4 22.5 V9.5 Z" />
      <path d="M4 9.5 L16 16 L28 9.5 M16 16 V29" />
    </>
  ),
  api: (
    <>
      <path d="M18 3 L8 17 H15 L13 29 L24 14 H17 Z" />
    </>
  ),
  ui: (
    <>
      <rect x="3" y="6" width="26" height="20" rx="3" />
      <path d="M3 12 H29" />
      <circle cx="7.5" cy="9" r="0.9" fill="currentColor" />
      <circle cx="11" cy="9" r="0.9" fill="currentColor" />
      <path d="M9 19 H14 M9 22 H20" />
    </>
  ),
};

export default function Pipeline() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-20% 0px -20% 0px" });

  useEffect(() => {
    if (reduce || pinned || !inView) return;
    const id = setInterval(() => setActive((a) => (a + 1) % PIPELINE.length), 4200);
    return () => clearInterval(id);
  }, [reduce, pinned, inView]);

  const step = PIPELINE[active];

  return (
    <section id="pipeline" className="grain relative bg-bed pb-32 pt-24 text-straw md:pt-32">
      <StrataEdge fill="#101714" band="#2b3d33" seed={27} />

      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-10">
        <header className="max-w-[46rem]">
          <h2 className="display-lg text-[clamp(2.8rem,6vw,5.2rem)]">
            <Words lines={["From a CSV to", "a recommendation."]} />
          </h2>
          <p className="mt-6 max-w-[38rem] text-[1.24rem] leading-[1.6] text-straw-2">
            Every part of the project feeds the next one. Pick a stage to see the real code that
            hands its output on.
          </p>
        </header>

        <div ref={ref} className="mt-14">
          <ol className="grid gap-0 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] lg:items-stretch">
            {PIPELINE.map((s, i) => (
              <Fragment key={s.id}>
                <li>
                  <Node
                    step={s}
                    index={i}
                    active={i === active}
                    done={i < active}
                    onSelect={() => {
                      setActive(i);
                      setPinned(true);
                    }}
                  />
                </li>
                {i < PIPELINE.length - 1 && <Connector state={i < active ? "done" : i === active ? "live" : "idle"} />}
              </Fragment>
            ))}
          </ol>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-[26px] bg-white/[0.045] p-6 ring-1 ring-white/10 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  <h3 className="font-display text-[1.9rem] font-bold leading-none tracking-tight">{step.title}</h3>
                  <p className="mt-4 text-[1.14rem] leading-[1.55] text-straw-2">{step.blurb}</p>
                  <p className="mt-6 break-all rounded-xl bg-black/30 px-4 py-3 text-[0.9rem] text-wheat-2" style={{ fontFamily: "ui-monospace, 'Cascadia Code', Consolas, monospace" }}>
                    {step.where}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="overflow-hidden rounded-[26px] bg-[#0a0f0d] ring-1 ring-white/10">
              <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
                <i className="h-2.5 w-2.5 rounded-full bg-[#c9763f]" />
                <i className="h-2.5 w-2.5 rounded-full bg-wheat" />
                <i className="h-2.5 w-2.5 rounded-full bg-leaf-2" />
                <span className="ml-3 truncate text-[0.82rem] text-straw-2/80" style={{ fontFamily: "ui-monospace, Consolas, monospace" }}>
                  {step.where.split("  ")[0]}
                </span>
              </div>
              <AnimatePresence mode="wait">
                <motion.pre
                  key={step.id}
                  className="thin-scroll m-0 min-h-[17.5rem] overflow-x-auto px-5 py-5 text-[0.88rem] leading-[1.7] text-straw"
                  style={{ fontFamily: "ui-monospace, 'Cascadia Code', Consolas, monospace" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <code>{highlight(step.code)}</code>
                </motion.pre>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


function Node({
  step,
  index,
  active,
  done,
  onSelect,
}: {
  step: Step;
  index: number;
  active: boolean;
  done: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 24 }}
      className={`relative flex h-full w-full items-center gap-4 rounded-[22px] p-4 text-left ring-1 transition-colors lg:flex-col lg:items-start lg:gap-5 lg:p-5 ${
        active
          ? "bg-wheat/[0.12] ring-wheat"
          : done
            ? "bg-white/[0.06] ring-white/20"
            : "bg-white/[0.03] ring-white/10 hover:bg-white/[0.07]"
      }`}
    >
      {active && (
        <span className="pointer-events-none absolute -right-1 -top-1 h-3 w-3">
          <span className="absolute inset-0 rounded-full bg-wheat" />
          <span className="absolute inset-0 rounded-full bg-wheat" style={{ animation: "pulse-ring 1.6s ease-out infinite" }} />
        </span>
      )}
      <span
        className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl transition-colors ${
          active ? "bg-wheat text-humus" : "bg-white/[0.08] text-straw"
        }`}
      >
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {ICONS[step.id]}
        </svg>
      </span>
      <span>
        <span className="block font-display text-[1.2rem] font-bold leading-tight">{step.title}</span>
        <span className="mt-1 block text-[0.9rem] italic leading-snug text-straw-2/85">
          {["6,000 rows", "Train and tune", "Two files", "POST /predict", "Streamlit and Next.js"][index]}
        </span>
      </span>
    </motion.button>
  );
}

function Connector({ state }: { state: "done" | "live" | "idle" }) {
  const stroke = state === "idle" ? "rgba(241,232,211,0.18)" : "#e3b23c";
  return (
    <li aria-hidden="true" className="flex items-center justify-center py-1 lg:px-1 lg:py-0">
      <svg className="h-9 w-4 lg:h-4 lg:w-12" viewBox="0 0 48 16" preserveAspectRatio="none">
        <line
          x1="0"
          y1="8"
          x2="48"
          y2="8"
          stroke={stroke}
          strokeWidth="2.4"
          strokeLinecap="round"
          className={state === "live" ? "flow hidden lg:block" : "hidden lg:block"}
          style={state === "done" ? { strokeDasharray: "none" } : undefined}
        />
        <path d="M40 3 L47 8 L40 13" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="hidden lg:block" />
      </svg>
      <svg className="h-9 w-4 lg:hidden" viewBox="0 0 16 36">
        <line x1="8" y1="0" x2="8" y2="30" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" className={state === "live" ? "flow" : ""} style={state === "done" ? { strokeDasharray: "none" } : undefined} />
        <path d="M3 24 L8 31 L13 24" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </li>
  );
}

/* A deliberately small highlighter: enough to make real snippets readable. */
const TOKEN =
  /(#.*$|\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d[\d.,]*\b)|\b(const|await|from|import|def|return|async|new|True|False|None)\b/gm;

function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const [text, comment, str, num, kw] = m;
    const cls = comment
      ? "text-straw-2/55 italic"
      : str
        ? "text-wheat-2"
        : num
          ? "text-leaf-2"
          : kw
            ? "text-[#e0956a]"
            : "";
    out.push(
      <span key={i++} className={cls}>
        {text}
      </span>,
    );
    last = at + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
