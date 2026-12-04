"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { hasLiveApi, recommend } from "@/lib/api";
import {
  FEATURES,
  STATS,
  typicalReading,
  type FeatureMeta,
  type Reading,
} from "@/lib/crops";
import { surprise, type Prediction } from "@/lib/predict";
import { clamp } from "@/lib/scene";
import { scrollToId } from "@/lib/scroll";
import CropSwatch from "./CropSwatch";
import FieldScene from "./FieldScene";
import Report from "./Report";
import StrataEdge from "./StrataEdge";
import Words from "./Words";

/** The notebook's own sanity-check input (it recommends rice). */
const START: Reading = {
  N: 90,
  P: 42,
  K: 43,
  temperature: 20.9,
  humidity: 82,
  ph: 6.5,
  rainfall: 203,
};

const PRESETS = [
  { id: "rice", label: "Rice paddy" },
  { id: "apple", label: "Apple orchard" },
  { id: "chickpea", label: "Chickpea field" },
  { id: "coffee", label: "Coffee estate" },
  { id: "cotton", label: "Cotton belt" },
  { id: "banana", label: "Banana grove" },
] as const;

const STEPS = ["Measuring the soil", "Reading the weather", "Weighing 22 crops"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Phase = "idle" | "scanning" | "done";

export default function Advisor() {
  const reduce = useReducedMotion();
  const [values, setValues] = useState<Reading>(START);
  const [result, setResult] = useState<Prediction | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [label, setLabel] = useState<string | null>(null);
  const phaseRef = useRef<Phase>("idle");
  const runId = useRef(0);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const run = useCallback(
    async (v: Reading, scroll = true) => {
      const id = ++runId.current;
      setPhase("scanning");
      setStep(0);
      const ticker = setInterval(() => setStep((s) => (s + 1) % STEPS.length), 560);
      const [res] = await Promise.all([recommend(v), sleep(reduce ? 150 : 1750)]);
      clearInterval(ticker);
      if (id !== runId.current) return;
      setResult(res);
      setPhase("done");
      if (scroll) setTimeout(() => scrollToId("report", -96), 120);
    },
    [reduce],
  );

  // Other sections can load readings here (crop library, report links).
  useEffect(() => {
    const onLoad = (e: WindowEventMap["advisor:load"]) => {
      setValues(e.detail.values);
      setLabel(null);
      if (e.detail.run) void run(e.detail.values, false);
    };
    window.addEventListener("advisor:load", onLoad);
    return () => window.removeEventListener("advisor:load", onLoad);
  }, [run]);

  // Once a report exists, it follows the sliders.
  useEffect(() => {
    if (phaseRef.current !== "done") return;
    const t = setTimeout(() => {
      recommend(values).then((r) => {
        if (phaseRef.current === "done") setResult(r);
      });
    }, 220);
    return () => clearTimeout(t);
  }, [values]);

  const set = (key: keyof Reading, v: number) => {
    setValues((prev) => ({ ...prev, [key]: v }));
    setLabel(null);
  };

  const applyPreset = (id: string) => {
    setValues(typicalReading(id));
    setLabel(id);
  };

  const applySurprise = () => {
    const s = surprise();
    setValues(s.reading);
    setLabel("surprise");
  };

  const soil = FEATURES.filter((f) => f.group === "soil");
  const climate = FEATURES.filter((f) => f.group === "climate");
  const done = phase === "done" && result;
  const bands = done ? STATS[result.crop] : null;

  return (
    <section id="advisor" className="grain relative bg-humus pb-36 pt-24 text-straw md:pt-32">
      <StrataEdge fill="#241912" band="#8a5a38" seed={3} />

      <div className="mx-auto w-full max-w-[1240px] px-5 md:px-10">
        <header className="mb-14 max-w-[46rem]">
          <h2 className="display-lg text-[clamp(2.8rem,6vw,5.2rem)]">
            <Words lines={["Describe the field.", "Read the verdict."]} />
          </h2>
          <p className="mt-6 max-w-[36rem] text-[1.24rem] leading-[1.55] text-straw-2">
            Move the sliders, or start from a real crop&rsquo;s average conditions. The
            cross-section shows what you are describing: layers get thicker with more
            nutrients, rain falls harder, the pH probe slides along its scale.
          </p>
        </header>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,470px)_minmax(0,1fr)] lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="mx-auto max-w-[520px] lg:max-w-none">
              <FieldScene
                values={values}
                crop={done ? result.crop : null}
                confidence={done ? result.confidence : null}
                scanning={phase === "scanning"}
              />
              <p className="mt-4 px-1 text-[0.98rem] italic text-straw-2">
                Top to bottom: nitrogen, phosphorus and potassium layers, then bedrock.
              </p>
            </div>
          </div>

          <div className="min-w-0">
            <div>
              <h3 className="font-display text-lg font-bold">Start from</h3>
              <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    aria-pressed={label === p.id}
                    className={`inline-flex shrink-0 items-center gap-2.5 rounded-full border px-4 py-2 font-display text-[0.95rem] font-semibold transition-colors ${
                      label === p.id
                        ? "border-wheat bg-wheat text-humus"
                        : "border-straw/25 text-straw hover:border-wheat hover:text-wheat-2"
                    }`}
                  >
                    <CropSwatch id={p.id} className="h-2 w-2" />
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={applySurprise}
                  aria-pressed={label === "surprise"}
                  className={`shrink-0 rounded-full border border-dashed px-4 py-2 font-display text-[0.95rem] font-semibold transition-colors ${
                    label === "surprise"
                      ? "border-wheat bg-wheat text-humus"
                      : "border-straw/40 text-straw hover:border-wheat hover:text-wheat-2"
                  }`}
                >
                  Surprise me
                </button>
              </div>
            </div>

            <div className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-2">
              <fieldset>
                <legend className="mb-5 font-display text-[1.45rem] font-bold">Soil</legend>
                <div className="space-y-6">
                  {soil.map((f) => (
                    <ReadingSlider
                      key={f.key}
                      feature={f}
                      value={values[f.key]}
                      onChange={(v) => set(f.key, v)}
                      band={bands ? bands[f.key] : null}
                    />
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="mb-5 font-display text-[1.45rem] font-bold">Climate</legend>
                <div className="space-y-6">
                  {climate.map((f) => (
                    <ReadingSlider
                      key={f.key}
                      feature={f}
                      value={values[f.key]}
                      onChange={(v) => set(f.key, v)}
                      band={bands ? bands[f.key] : null}
                    />
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="mt-11 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button
                type="button"
                onClick={() => run(values)}
                disabled={phase === "scanning"}
                className="btn btn-wheat !px-9 !py-[1.15rem] !text-[1.15rem] disabled:opacity-70"
              >
                {phase === "scanning" ? "Reading the field" : done ? "Run it again" : "Recommend a crop"}
              </button>
              <div className="min-h-[1.6rem] text-[1.05rem] italic text-straw-2" role="status" aria-live="polite">
                <AnimatePresence mode="wait">
                  {phase === "scanning" ? (
                    <motion.span
                      key={step}
                      className="inline-block"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22 }}
                    >
                      {STEPS[step]}&hellip;
                    </motion.span>
                  ) : done ? (
                    <motion.span key="live" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      The report follows the sliders now.
                    </motion.span>
                  ) : (
                    <motion.span key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      {hasLiveApi ? "Connected to your FastAPI backend." : "Runs entirely in your browser."}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-12" aria-live="polite">
              <AnimatePresence>{done && <Report key="report" result={result} reading={values} />}</AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReadingSlider({
  feature: f,
  value,
  onChange,
  band,
}: {
  feature: FeatureMeta;
  value: number;
  onChange: (v: number) => void;
  band: { p10: number; p90: number } | null;
}) {
  const id = useId();
  const pct = clamp((value - f.min) / (f.max - f.min)) * 100;
  const pos = (v: number) => clamp((v - f.min) / (f.max - f.min)) * 100;
  const inBand = band ? value >= band.p10 && value <= band.p90 : null;

  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <label htmlFor={id} className="block min-w-0">
          <span className="block font-display text-[1.08rem] font-semibold leading-tight">{f.label}</span>
          <span className="block font-serif text-[0.92rem] font-normal italic leading-tight text-straw-2">
            {f.blurb}
          </span>
        </label>
        <NumberField feature={f} value={value} onChange={onChange} />
      </div>
      <div className="relative mt-1.5 pb-3">
        <input
          id={id}
          type="range"
          className="range"
          min={f.min}
          max={f.max}
          step={f.step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={
            {
              "--pct": `${pct}%`,
              "--fill": inBand === false ? "#c9763f" : "var(--wheat)",
            } as React.CSSProperties
          }
        />
        <AnimatePresence>
          {band && (
            <motion.span
              aria-hidden="true"
              className="absolute bottom-0 h-[5px] rounded-full bg-leaf-2/80"
              initial={{ opacity: 0, scaleX: 0.3 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              style={{
                left: `calc(11px + (100% - 22px) * ${pos(band.p10) / 100})`,
                width: `calc((100% - 22px) * ${Math.max(pos(band.p90) - pos(band.p10), 1.2) / 100})`,
                transformOrigin: "left",
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function NumberField({
  feature: f,
  value,
  onChange,
}: {
  feature: FeatureMeta;
  value: number;
  onChange: (v: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? value.toFixed(f.digits);

  const commit = () => {
    if (draft !== null) {
      const n = Number(draft);
      if (Number.isFinite(n)) {
        const stepped = Math.round(n / f.step) * f.step;
        onChange(clamp(Number(stepped.toFixed(f.digits)), f.min, f.max));
      }
      setDraft(null);
    }
  };

  return (
    <span className="flex shrink-0 items-baseline gap-1">
      <input
        type="text"
        inputMode="decimal"
        aria-label={`${f.label} value`}
        value={shown}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") setDraft(null);
        }}
        className="num w-[4.1rem] rounded-md border-b-2 border-straw/20 bg-transparent text-right text-[1.35rem] font-semibold text-wheat-2 outline-none transition-colors focus:border-wheat"
      />
      {f.unit && <span className="num w-[2.6rem] text-[0.85rem] text-straw-2">{f.unit}</span>}
    </span>
  );
}
