"use client";

import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  AVERAGE_PROFILE,
  CATEGORIES,
  CROPS,
  FACTS,
  FEATURES,
  FEATURE_ORDER,
  STATS,
  cropMeta,
  fmt,
  profile,
  signature,
  typicalReading,
  unitSuffix,
  type Category,
} from "@/lib/crops";
import { clamp } from "@/lib/scene";
import { loadIntoAdvisor, lockScroll } from "@/lib/scroll";
import CropMark from "./CropMark";
import StrataEdge from "./StrataEdge";
import Words from "./Words";

const EASE = [0.22, 1, 0.36, 1] as const;
const SHORT = ["N", "P", "K", "Temp", "Humidity", "pH", "Rain"];

type Filter = "All" | Category;

export default function CropLibrary() {
  const [filter, setFilter] = useState<Filter>("All");
  const [openId, setOpenId] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  // false on the server and during hydration, true afterwards (portals need document)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const crops = useMemo(
    () => CROPS.filter((c) => filter === "All" || c.category === filter),
    [filter],
  );
  const count = (f: Filter) => (f === "All" ? CROPS.length : CROPS.filter((c) => c.category === f).length);

  const open = useCallback((id: string) => {
    opener.current = document.activeElement as HTMLElement | null;
    setOpenId(id);
  }, []);
  const close = useCallback(() => {
    setOpenId(null);
    setTimeout(() => opener.current?.focus?.(), 50);
  }, []);

  useEffect(() => {
    const onOpen = (e: WindowEventMap["library:open"]) => {
      setFilter("All");
      open(e.detail.id);
    };
    window.addEventListener("library:open", onOpen);
    return () => window.removeEventListener("library:open", onOpen);
  }, [open]);

  useEffect(() => {
    lockScroll(openId !== null);
    return () => lockScroll(false);
  }, [openId]);

  return (
    <section id="crops" className="grain grain-dark relative bg-sage pb-36 pt-24 text-ink md:pt-32">
      <StrataEdge fill="#cdd7c5" band="#b79b63" seed={9} />

      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-10">
        <header className="max-w-[46rem]">
          <h2 className="display-lg text-[clamp(2.8rem,6vw,5.2rem)]">
            <Words lines={["Twenty-two crops,", "seven readings each."]} />
          </h2>
          <p className="mt-6 max-w-[38rem] text-[1.24rem] leading-[1.55] text-ink-2">
            Every tile carries the crop&rsquo;s average conditions as seven bars: nitrogen,
            phosphorus, potassium, temperature, humidity, pH and rainfall. Open one to see
            its usual ranges, then test them in the advisor.
          </p>
        </header>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter crops by type">
          {(["All", ...CATEGORIES] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full px-5 py-2.5 font-display text-[0.98rem] font-semibold transition-colors ${
                filter === f ? "bg-ink text-mist" : "bg-white/55 text-ink hover:bg-white/90"
              }`}
            >
              {f === "Cash crop" ? "Cash crops" : f === "All" ? "All crops" : `${f}s`}
              <span className="num ml-2 text-[0.85rem] opacity-60">{count(f)}</span>
            </button>
          ))}
        </div>

        <LayoutGroup>
          <motion.ul layout className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {crops.map((c, i) => (
                <motion.li
                  key={c.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: EASE, delay: Math.min(i * 0.025, 0.4) }}
                >
                  <Tile id={c.id} onOpen={open} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          {/* Portalled: every section is its own stacking context, so a modal
              rendered inside this one would sit underneath the sections below. */}
          {mounted &&
            createPortal(
              <AnimatePresence>
                {openId && <CropDialog key="dialog" id={openId} onClose={close} />}
              </AnimatePresence>,
              document.body,
            )}
        </LayoutGroup>
      </div>
    </section>
  );
}

function Tile({ id, onOpen }: { id: string; onOpen: (id: string) => void }) {
  const m = cropMeta(id);
  const bars = profile(id);
  const traits = signature(id, 1)[0];
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.button
      layoutId={`crop-${id}`}
      type="button"
      onClick={() => onOpen(id)}
      onPointerMove={onMove}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 340, damping: 26 }}
      className="spot group block h-full w-full rounded-[20px] bg-white/60 p-4 text-left shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_14px_30px_-22px_rgba(21,34,27,0.5)] ring-1 ring-white/70 transition-colors hover:bg-white/90 sm:p-5"
      aria-label={`${m.name}, ${m.category}. Open details.`}
    >
      <div className="flex items-start justify-between gap-3">
        <CropMark id={id} className="h-14 w-14 shadow-[0_6px_16px_-8px_rgba(0,0,0,0.45)]" />
        <span className="pt-1 text-[0.92rem] italic text-ink-2">{m.category}</span>
      </div>
      <h3 className="mt-4 font-display text-[1.55rem] font-bold leading-none tracking-tight">{m.name}</h3>
      <p className="mt-2 min-h-[2.9rem] text-[0.98rem] leading-snug text-ink-2">Does best with {traits}.</p>

      <div className="mt-3 flex h-12 items-end gap-[5px] border-b border-ink/20 pb-px" aria-hidden="true">
        {bars.map((b, i) => (
          <motion.span
            key={i}
            className="w-full rounded-t-[3px]"
            style={{
              height: `${Math.max(b * 48, 3)}px`,
              background: `hsl(${m.hue} 55% ${38 + i * 2}%)`,
              transformOrigin: "bottom",
            }}
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 + i * 0.04 }}
          />
        ))}
      </div>
    </motion.button>
  );
}

function CropDialog({ id, onClose }: { id: string; onClose: () => void }) {
  const m = cropMeta(id);
  const s = STATS[id];
  const traits = signature(id, 2);
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("button, a[href]");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const test = () => {
    onClose();
    setTimeout(() => loadIntoAdvisor(typicalReading(id)), 120);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[60] overflow-y-auto"
      data-lenis-prevent
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${m.name} details`}
    >
      <button
        type="button"
        aria-label="Close details"
        tabIndex={-1}
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-[rgba(16,24,19,0.72)] backdrop-blur-md"
      />

      <div className="relative flex min-h-full items-center justify-center p-3 pt-20 sm:p-6 sm:pt-24">
      <motion.div
        ref={panel}
        layoutId={`crop-${id}`}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        className="relative w-full max-w-[980px] overflow-hidden rounded-[28px] bg-[#f3ead5] p-6 text-ink shadow-[0_60px_120px_-30px_rgba(0,0,0,0.8)] sm:p-9"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.5, ease: EASE }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <CropMark id={id} className="h-[4.5rem] w-[4.5rem] sm:h-24 sm:w-24" />
              <div>
                <p className="text-[1.05rem] italic text-ink-2">
                  {m.category}, {s._count} samples in the data
                </p>
                <h3 className="display-lg text-[clamp(2.6rem,6vw,4.4rem)]">{m.name}</h3>
              </div>
            </div>
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/8 text-ink transition-colors hover:bg-ink hover:text-mist"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2 2 L14 14 M14 2 L2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <p className="mt-5 max-w-[36rem] text-[1.18rem] leading-snug">
            Does best with {traits.join(" and ")}. Its seven readings, compared with the average
            crop in the dataset:
          </p>

          <div className="mt-6 grid items-center gap-8 md:grid-cols-[300px_1fr]">
            <Radar id={id} hue={m.hue} />
            <ul className="divide-y divide-ink/10">
              {FEATURES.map((f, i) => {
                const st = s[f.key];
                const g = FACTS.global[f.key];
                const pos = (v: number) => clamp((v - g.min) / (g.max - g.min)) * 100;
                const unit = unitSuffix(f);
                return (
                  <li key={f.key} className="grid grid-cols-[5.6rem_1fr] items-center gap-x-3 py-2.5 sm:grid-cols-[6.4rem_1fr_9.6rem]">
                    <span className="font-display text-[0.98rem] font-semibold">{f.label}</span>
                    <div className="relative h-5" aria-hidden="true">
                      <div className="absolute inset-x-0 top-1/2 h-[4px] -translate-y-1/2 rounded-full bg-ink/12" />
                      <motion.div
                        className="absolute top-1/2 h-[10px] -translate-y-1/2 rounded-full"
                        style={{
                          left: `${pos(st.p10)}%`,
                          width: `${Math.max(pos(st.p90) - pos(st.p10), 2)}%`,
                          background: `hsl(${m.hue} 55% 45% / 0.75)`,
                          transformOrigin: "left",
                        }}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.7, ease: EASE, delay: 0.3 + i * 0.05 }}
                      />
                      <span
                        className="absolute top-1/2 h-4 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink"
                        style={{ left: `${pos(st.mean)}%` }}
                      />
                    </div>
                    <span className="num col-span-2 text-[0.92rem] text-ink-2 sm:col-span-1">
                      {fmt(st.p10, f.digits)} to {fmt(st.p90, f.digits)}
                      {unit}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5">
            <p className="max-w-[28rem] text-[0.95rem] italic text-ink-2">
              Bars show the middle 80% of samples across each reading&rsquo;s full range. The tick marks the average.
            </p>
            <button type="button" onClick={test} className="btn btn-ink !px-7">
              Test these conditions
            </button>
          </div>
        </motion.div>
      </motion.div>
      </div>
    </motion.div>
  );
}

function Radar({ id, hue }: { id: string; hue: number }) {
  const C = 150;
  const R = 96;
  const angle = (i: number) => -Math.PI / 2 + (i / FEATURE_ORDER.length) * Math.PI * 2;
  const point = (i: number, v: number) => {
    const a = angle(i);
    return [C + Math.cos(a) * R * v, C + Math.sin(a) * R * v] as const;
  };
  const poly = (vals: number[]) =>
    vals.map((v, i) => point(i, Math.max(v, 0.04)).map((n) => n.toFixed(1)).join(",")).join(" L");
  const path = (vals: number[]) => `M${poly(vals)} Z`;

  const crop = profile(id);
  const rings = [0.25, 0.5, 0.75, 1];

  return (
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[300px]" role="img" aria-label={`Radar chart of ${cropMeta(id).name} against the average crop`}>
      <g fill="none" stroke="#15221b" strokeOpacity="0.14">
        {rings.map((r) => (
          <path key={r} d={path(FEATURE_ORDER.map(() => r))} />
        ))}
        {FEATURE_ORDER.map((_, i) => {
          const [x, y] = point(i, 1);
          return <line key={i} x1={C} y1={C} x2={x} y2={y} />;
        })}
      </g>
      <path d={path(AVERAGE_PROFILE)} fill="none" stroke="#15221b" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="4 4" />
      <motion.path
        d={path(crop)}
        fill={`hsl(${hue} 60% 48% / 0.32)`}
        stroke={`hsl(${hue} 60% 36%)`}
        strokeWidth="2.6"
        strokeLinejoin="round"
        initial={{ d: path(FEATURE_ORDER.map(() => 0)), opacity: 0 }}
        animate={{ d: path(crop), opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
      />
      {crop.map((v, i) => {
        const [x, y] = point(i, Math.max(v, 0.04));
        return <circle key={i} cx={x} cy={y} r="3.6" fill={`hsl(${hue} 60% 32%)`} />;
      })}
      {FEATURE_ORDER.map((_, i) => {
        const [x, y] = point(i, 1.2);
        return (
          <text
            key={i}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="12.5"
            fontWeight="650"
            fill="#3c4a42"
            style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
          >
            {SHORT[i]}
          </text>
        );
      })}
    </svg>
  );
}
