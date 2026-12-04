"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { FACTS, FEATURE_BY_KEY, FEATURE_ORDER } from "@/lib/crops";
import { AXIS, FIGURES, SCORECARD } from "@/lib/results";
import { clamp } from "@/lib/scene";
import CountUp from "./CountUp";
import StrataEdge from "./StrataEdge";
import Words from "./Words";

const EASE = [0.22, 1, 0.36, 1] as const;
const axisPos = (v: number) => clamp((v - AXIS.min) / (AXIS.max - AXIS.min)) * 100;
const TICKS = [98.5, 99, 99.5, 100];

export default function Evidence() {
  return (
    <section id="evidence" className="grain relative bg-sub pb-36 pt-24 text-straw md:pt-32">
      <StrataEdge fill="#17211c" band="#55664d" seed={15} />

      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-10">
        <header className="max-w-[48rem]">
          <h2 className="display-lg text-[clamp(2.8rem,6vw,5.2rem)]">
            <Words lines={["Tested before", "it is trusted."]} />
          </h2>
          <p className="mt-6 max-w-[40rem] text-[1.24rem] leading-[1.6] text-straw-2">
            The model learned from{" "}
            <b className="num font-semibold text-wheat-2">
              <CountUp to={FACTS.dataset.rows} />
            </b>{" "}
            field samples across{" "}
            <b className="num font-semibold text-wheat-2">
              <CountUp to={FACTS.dataset.classes} />
            </b>{" "}
            crops, seven readings each and none missing. Every crop has {FACTS.dataset.per_class_min} or{" "}
            {FACTS.dataset.per_class_max} samples, so no crop needed special weighting.
          </p>
        </header>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <Scorecard />
          <Importance />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <Correlation />
          <Gallery />
        </div>
      </div>
    </section>
  );
}

function Panel({
  title,
  lede,
  children,
  className = "",
}: {
  title: string;
  lede?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col rounded-[26px] bg-white/[0.045] p-6 ring-1 ring-white/10 sm:p-8 ${className}`}>
      <h3 className="font-display text-[1.6rem] font-bold leading-tight tracking-tight">{title}</h3>
      {lede && <p className="mt-2 max-w-[34rem] text-[1.02rem] leading-snug text-straw-2">{lede}</p>}
      <div className="mt-7 flex flex-1 flex-col">{children}</div>
    </div>
  );
}

function Scorecard() {
  return (
    <Panel
      title="Random Forest against XGBoost"
      lede="Both were trained and tuned on the same split. The bars start at 98.5% so the small gaps stay visible."
    >
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 font-display text-[0.95rem] font-semibold">
        <span className="flex items-center gap-2">
          <i className="h-3 w-3 rounded-full bg-wheat" /> Random Forest
        </span>
        <span className="flex items-center gap-2 text-straw-2">
          <i className="h-3 w-3 rounded-full bg-[#8fb7a0]" /> XGBoost
        </span>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 right-0 sm:left-[11rem]" aria-hidden="true">
          {TICKS.map((t) => (
            <div key={t} className="absolute inset-y-0 border-l border-dashed border-white/10" style={{ left: `${axisPos(t)}%` }}>
              <span className="num absolute -bottom-6 -translate-x-1/2 text-[0.72rem] text-straw-2/70">{t}%</span>
            </div>
          ))}
        </div>

        <ul className="space-y-6 pb-7">
          {SCORECARD.map((row, i) => (
            <li key={row.metric} className="grid items-center gap-x-4 gap-y-2 sm:grid-cols-[11rem_1fr]">
              <div>
                <div className="font-display text-[1.02rem] font-semibold leading-tight">{row.metric}</div>
                <div className="mt-0.5 text-[0.86rem] leading-snug text-straw-2/80">{row.detail}</div>
              </div>
              <div className="relative space-y-1.5">
                <Bar value={row.rf} color="#e3b23c" delay={i * 0.06} />
                <Bar value={row.xgb} color="#8fb7a0" delay={i * 0.06 + 0.08} />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-9 border-l-[5px] border-wheat pl-4 text-[1.08rem] leading-snug">
        Tuned Random Forest scored 99.50% against XGBoost&rsquo;s 99.00%, so the notebook saved the forest: {FACTS.rf.n_estimators} trees, no depth limit, min_samples_split of {FACTS.rf.min_samples_split}.
      </p>
    </Panel>
  );
}

function Bar({ value, color, delay }: { value: number; color: string; delay: number }) {
  return (
    <div className="relative h-[18px] rounded-full bg-white/[0.06]">
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        whileInView={{ width: `${axisPos(value)}%` }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1.1, ease: EASE, delay }}
      />
      <motion.span
        className="num absolute top-1/2 -translate-y-1/2 pl-2 text-[0.82rem] font-semibold text-humus"
        style={{ right: `calc(${100 - axisPos(value)}% + 6px)` }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: delay + 0.7 }}
      >
        {value.toFixed(2)}
      </motion.span>
    </div>
  );
}

function Importance() {
  const rows = useMemo(
    () =>
      FEATURE_ORDER.map((k) => ({ k, v: FACTS.rf.importance[k] })).sort((a, b) => b.v - a.v),
    [],
  );
  const top = rows[0].v;
  const water = (FACTS.rf.importance.rainfall + FACTS.rf.importance.humidity) * 100;

  return (
    <Panel
      title="What the forest looks at"
      lede="Share of the final model's decisions that each reading drives, read from its 200 trees."
    >
      <ul className="space-y-7">
        {rows.map((r, i) => (
          <li key={r.k} className="grid grid-cols-[6.6rem_1fr_3.4rem] items-center gap-3">
            <span className="font-display text-[1rem] font-semibold">{FEATURE_BY_KEY[r.k].label}</span>
            <div className="h-[18px] rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: i < 2 ? "#e3b23c" : "#cfc4aa66" }}
                initial={{ width: 0 }}
                whileInView={{ width: `${(r.v / top) * 100}%` }}
                viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                transition={{ duration: 1, ease: EASE, delay: i * 0.07 }}
              />
            </div>
            <span className="num text-right font-semibold">{(r.v * 100).toFixed(1)}%</span>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-8 text-[1.08rem] leading-snug text-straw-2">
        Water decides most. Rainfall and humidity together carry{" "}
        <b className="num font-semibold text-wheat-2">{water.toFixed(0)}%</b> of the model&rsquo;s
        weight, which fits the boxplots: rice wants far more rain than muskmelon.
      </p>
    </Panel>
  );
}

const SHORT: Record<string, string> = { N: "N", P: "P", K: "K", temperature: "Temp", humidity: "Humid", ph: "pH", rainfall: "Rain" };

function Correlation() {
  const [hover, setHover] = useState<[number, number] | null>(null);
  const corr = FACTS.corr;

  const strongest = useMemo(() => {
    let best = { i: 0, j: 1, r: 0 };
    for (let i = 0; i < 7; i++)
      for (let j = i + 1; j < 7; j++) if (Math.abs(corr[i][j]) > Math.abs(best.r)) best = { i, j, r: corr[i][j] };
    return best;
  }, [corr]);

  const color = (r: number) => {
    const a = Math.min(1, Math.abs(r));
    return r >= 0 ? `rgba(140,207,126,${0.1 + a * 0.85})` : `rgba(201,118,63,${0.1 + a * 0.85})`;
  };

  const sel = hover ?? [strongest.i, strongest.j];
  const sr = corr[sel[0]][sel[1]];
  const nameA = FEATURE_BY_KEY[FEATURE_ORDER[sel[0]]].label;
  const nameB = FEATURE_BY_KEY[FEATURE_ORDER[sel[1]]].label;

  return (
    <Panel title="Do the readings repeat each other?" lede="Correlation between every pair of readings across the dataset.">
      <div className="mx-auto max-w-[420px]">
        <div className="grid grid-cols-[2.4rem_repeat(7,1fr)] gap-[3px]" onPointerLeave={() => setHover(null)}>
          <span />
          {FEATURE_ORDER.map((k) => (
            <span key={k} className="num pb-1 text-center text-[0.7rem] font-semibold text-straw-2">
              {SHORT[k]}
            </span>
          ))}
          {FEATURE_ORDER.map((rk, i) => (
            <div key={rk} className="contents">
              <span className="num flex items-center text-[0.7rem] font-semibold text-straw-2">{SHORT[rk]}</span>
              {FEATURE_ORDER.map((ck, j) => {
                const r = corr[i][j];
                const on = sel[0] === i && sel[1] === j;
                return (
                  <motion.button
                    key={ck}
                    type="button"
                    onPointerEnter={() => i !== j && setHover([i, j])}
                    onFocus={() => i !== j && setHover([i, j])}
                    aria-label={`${FEATURE_BY_KEY[rk].label} and ${FEATURE_BY_KEY[ck].label}: ${r.toFixed(2)}`}
                    className={`num grid aspect-square place-items-center rounded-[6px] text-[0.66rem] font-semibold text-straw ${
                      on ? "ring-2 ring-wheat" : ""
                    }`}
                    style={{ background: i === j ? "rgba(241,232,211,0.12)" : color(r) }}
                    initial={{ opacity: 0, scale: 0.6 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: (i + j) * 0.03 }}
                  >
                    {i === j ? "" : r.toFixed(2).replace("0.", ".").replace("-.", "−.")}
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-6 min-h-[3.4rem] text-[1.04rem] leading-snug text-straw-2" aria-live="polite">
        <b className="font-display font-semibold text-straw">
          {nameA} and {nameB}
        </b>{" "}
        {Math.abs(sr) > 0.5 ? "move together" : Math.abs(sr) > 0.2 ? "are loosely linked" : "are nearly independent"} (
        <span className="num">{sr.toFixed(2)}</span>). {hover === null && "That is the strongest pair, and still not close to redundant."}
      </p>
    </Panel>
  );
}

function Gallery() {
  const [idx, setIdx] = useState(4);
  const fig = FIGURES[idx];

  return (
    <Panel title="From the notebook" lede="The figures the training notebook saved, unedited.">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Notebook figures">
        {FIGURES.map((f, i) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={i === idx}
            onClick={() => setIdx(i)}
            className={`rounded-full px-4 py-2 font-display text-[0.92rem] font-semibold transition-colors ${
              i === idx ? "bg-wheat text-humus" : "bg-white/[0.07] text-straw hover:bg-white/15"
            }`}
          >
            {f.title}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-[18px] bg-[#f7f4ea] p-3 sm:p-4" role="tabpanel">
        <div className="relative mx-auto flex max-h-[420px] items-center justify-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={fig.id}
              className="w-full"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28 }}
            >
              <Image
                src={`/figures/${fig.file}`}
                alt={`${fig.title}: ${fig.note}`}
                width={fig.w}
                height={fig.h}
                unoptimized
                className="mx-auto max-h-[420px] w-auto max-w-full object-contain"
                sizes="(min-width: 1024px) 60vw, 100vw"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-4 min-h-[3.2rem] text-[1.02rem] italic leading-snug text-straw-2" aria-live="polite">
        {fig.note}
      </p>
    </Panel>
  );
}
