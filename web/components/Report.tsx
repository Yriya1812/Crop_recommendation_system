"use client";

import { motion } from "motion/react";
import {
  FEATURE_BY_KEY,
  STATS,
  cropMeta,
  fmt,
  fmtFeature,
  signature,
  unitSuffix,
  type Reading,
} from "@/lib/crops";
import { summarise, type Fit, type Prediction } from "@/lib/predict";
import { clamp } from "@/lib/scene";
import { hasLiveApi } from "@/lib/api";
import { openCrop } from "@/lib/scroll";
import CountUp from "./CountUp";
import CropMark from "./CropMark";

const EASE = [0.22, 1, 0.36, 1] as const;

export const pct = (p: number) =>
  p < 0.001 ? "<0.1%" : p * 100 >= 99.95 ? "100%" : `${(p * 100).toFixed(1)}%`;

const STATUS = {
  inside: { color: "#2f7a45", label: "In range" },
  near: { color: "#b9810f", label: "Near the edge" },
  outside: { color: "#b4472a", label: "Outside" },
} as const;

export default function Report({ result, reading }: { result: Prediction; reading: Reading }) {
  const meta = cropMeta(result.crop);
  const traits = signature(result.crop);
  const stats = STATS[result.crop];

  return (
    <motion.article
      id="report"
      aria-label={`Recommendation: ${meta.name}`}
      className="rounded-[28px] bg-[#f3ead5] p-6 text-ink shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] sm:p-9"
      initial={{ opacity: 0, y: 40, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0">
          <p className="flex items-center gap-2.5 text-[1.05rem] italic text-ink-2">
            <CropMark id={result.crop} className="h-8 w-8" />
            Best match for this field
          </p>
          <h3 className="display-lg mt-3 text-[clamp(3.2rem,8vw,5.6rem)]" key={result.crop}>
            <span className="sr-only">{meta.name}</span>
            <span aria-hidden="true" className="inline-flex flex-wrap">
              {meta.name.split("").map((ch, i) => (
                <motion.span
                  key={`${result.crop}-${i}`}
                  className="inline-block"
                  initial={{ y: "60%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.1 + i * 0.035 }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </span>
          </h3>
          <p className="mt-2 text-[1.1rem] text-ink-2">
            Does best with {traits.join(" and ")}.
          </p>
        </div>
        <Ring value={result.confidence} />
      </div>

      <p className="mt-7 border-l-[5px] border-wheat pl-4 text-[1.16rem] leading-snug">
        {summarise(result)}
      </p>

      <div className="mt-9">
        <h4 className="font-display text-lg font-bold">Close calls</h4>
        <ol className="mt-3 space-y-3">
          {result.top.map((r, i) => {
            const m = cropMeta(r.crop);
            return (
              <li key={r.crop} className="grid grid-cols-[8.5rem_1fr_4.6rem] items-center gap-3 sm:grid-cols-[10rem_1fr_5rem]">
                <button
                  type="button"
                  onClick={() => openCrop(r.crop)}
                  className="flex items-center gap-2 text-left font-display font-semibold underline-offset-4 hover:underline"
                >
                  <CropMark id={r.crop} className="h-6 w-6" />
                  {m.name}
                </button>
                <div className="h-3 overflow-hidden rounded-full bg-ink/10">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: i === 0 ? "#2f7a45" : "#9a5b34" }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(r.probability * 100, 0.8)}%` }}
                    transition={{ duration: 1, ease: EASE, delay: 0.3 + i * 0.12 }}
                  />
                </div>
                <span className="num text-right font-semibold">{pct(r.probability)}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="mt-10">
        <h4 className="font-display text-lg font-bold">Your readings against {meta.name.toLowerCase()}&rsquo;s usual range</h4>
        <p className="mt-1 text-[0.98rem] italic text-ink-2">
          The green band covers the middle 80% of the {stats._count} {meta.name.toLowerCase()} samples in the data.
        </p>
        <ul className="mt-4 divide-y divide-ink/10">
          {result.fit.map((f, i) => (
            <FitRow key={f.key} fit={f} reading={reading} index={i} />
          ))}
        </ul>
      </div>

      <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-ink/10 pt-5">
        <p className="max-w-[30rem] text-[0.95rem] italic text-ink-2">
          {hasLiveApi && result.source === "api"
            ? "Answered by the live FastAPI backend."
            : "Answered by the demo engine running in your browser. The trained Random Forest sits behind the FastAPI backend."}
        </p>
        <button
          type="button"
          onClick={() => openCrop(result.crop)}
          className="btn btn-ink !px-6 !py-3"
        >
          Read about {meta.name.toLowerCase()}
        </button>
      </div>
    </motion.article>
  );
}

function Ring({ value }: { value: number }) {
  const R = 44;
  return (
    <div className="relative h-[88px] w-[88px] shrink-0 sm:h-[128px] sm:w-[128px]" role="img" aria-label={`Confidence ${pct(value)}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(21,34,27,0.12)" strokeWidth="8" />
        <motion.circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke="#2f7a45"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="num text-[1.4rem] font-bold leading-none sm:text-[1.9rem]">
            <CountUp to={Math.floor(value * 100)} whenInView={false} suffix="%" duration={1.2} />
          </div>
          <div className="mt-0.5 hidden text-[0.78rem] italic text-ink-2 sm:block">confidence</div>
        </div>
      </div>
    </div>
  );
}

function FitRow({ fit, reading, index }: { fit: Fit; reading: Reading; index: number }) {
  const f = FEATURE_BY_KEY[fit.key];
  const pos = (v: number) => clamp((v - f.min) / (f.max - f.min)) * 100;
  const s = STATUS[fit.status];
  const unit = unitSuffix(f);
  const dir = fit.gap < 0 ? "below" : "above";
  const message =
    fit.status === "inside"
      ? `${fmt(fit.low, f.digits)} to ${fmt(fit.high, f.digits)}${unit}`
      : `${fmt(Math.abs(fit.gap), f.digits)}${unit} ${dir} the range`;

  return (
    <li className="grid grid-cols-[6.4rem_1fr] items-center gap-x-4 gap-y-0 py-3 sm:grid-cols-[8rem_1fr_12rem]">
      <div>
        <div className="font-display font-semibold leading-tight">{f.label}</div>
        <div className="num text-[0.9rem] text-ink-2">{fmtFeature(fit.key, reading[fit.key])}</div>
      </div>
      <div className="relative h-8" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 rounded-full bg-ink/12" />
        <motion.div
          className="absolute top-1/2 h-[11px] -translate-y-1/2 rounded-full bg-[#4f9a5a]/45"
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.3 + index * 0.05 }}
          style={{
            left: `${pos(fit.low)}%`,
            width: `${Math.max(pos(fit.high) - pos(fit.low), 1.5)}%`,
            transformOrigin: "left",
          }}
        />
        <motion.span
          className="absolute top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#f3ead5] shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
          style={{ background: s.color }}
          initial={false}
          animate={{ left: `${pos(reading[fit.key])}%` }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
        />
      </div>
      <div className="col-span-2 mt-1 flex items-center gap-2 text-[0.98rem] sm:col-span-1 sm:mt-0">
        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
        <span>
          <span className="font-semibold" style={{ color: s.color }}>
            {s.label}
          </span>
          <span className="text-ink-2">, {message}</span>
        </span>
      </div>
    </li>
  );
}
