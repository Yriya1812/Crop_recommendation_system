"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { FEATURES, cropMeta, typicalReading, type Reading } from "@/lib/crops";
import { demoPredict } from "@/lib/predict";
import { contourPaths } from "@/lib/scene";
import FieldScene from "./FieldScene";
import Words from "./Words";

const CYCLE = ["rice", "apple", "chickpea", "coffee", "mango", "cotton"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const emptyReading = (): Reading =>
  Object.fromEntries(FEATURES.map((f) => [f.key, f.min])) as Reading;

export default function Hero() {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);

  // Soil layers grow from nothing once the frame has finished revealing.
  useEffect(() => {
    const id = setTimeout(() => setReady(true), reduce ? 0 : 900);
    return () => clearTimeout(id);
  }, [reduce]);

  useEffect(() => {
    if (reduce || paused || !ready) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % CYCLE.length), 5600);
    return () => clearInterval(id);
  }, [reduce, paused, ready]);

  const crop = CYCLE[index];
  const reading = useMemo(() => typicalReading(crop), [crop]);
  const prediction = useMemo(() => demoPredict(reading), [reading]);
  const contours = useMemo(() => contourPaths(13, 1180, 760, 76, 11), []);

  const pick = (i: number) => {
    setIndex(i);
    setPaused(true);
    window.setTimeout(() => setPaused(false), 12000);
  };

  return (
    <section
      id="top"
      className="relative isolate overflow-visible bg-[linear-gradient(180deg,#bfd7df_0%,#d5e5e2_38%,#e4efe7_100%)] pb-44 pt-28 md:pb-52 md:pt-32"
    >
      {/* survey-map contours and a low sun */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(55%_48%_at_82%_14%,rgba(255,240,190,0.7),transparent_70%)]" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <g fill="none" stroke="#15221b" strokeOpacity="0.07" strokeWidth="1.2">
            {contours.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </svg>
      </div>

      <div className="mx-auto grid w-full max-w-[1240px] items-center gap-12 px-5 md:px-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        <div>
          <h1 className="display-xl text-[clamp(3.6rem,9.2vw,8.2rem)] text-ink">
            <Words lines={["What should", "this field", "grow?"]} delay={0.25} immediate stagger={0.09} />
          </h1>

          <motion.p
            className="mt-8 max-w-[34rem] text-[1.32rem] leading-[1.5] text-ink-2"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.9, ease: EASE }}
          >
            Give it seven readings from your soil and weather. It picks one of 22 crops and
            shows how close the runners-up came.
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.9, ease: EASE }}
          >
            <a href="#advisor" className="btn btn-ink !px-8 !py-4 !text-[1.08rem]">
              Open the advisor
            </a>
            <a
              href="#pipeline"
              className="font-display text-[1.05rem] font-semibold text-ink underline decoration-ink/30 decoration-2 underline-offset-[7px] transition-colors hover:decoration-clay"
            >
              See how it works
            </a>
          </motion.div>

          <motion.p
            className="mt-10 max-w-[30rem] text-[1.02rem] italic text-ink-2/80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 1 }}
          >
            Trained on 6,000 field samples and tested at 99.5% accuracy on rows it never saw.
          </motion.p>
        </div>

        <div className="mx-auto w-full max-w-[520px]">
          <motion.div
            initial={{ clipPath: "inset(100% 0% 0% 0% round 28px)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 28px)" }}
            transition={{ delay: 0.35, duration: 1.25, ease: EASE }}
          >
            <FieldScene
              values={ready ? reading : emptyReading()}
              crop={ready ? crop : null}
              confidence={ready ? prediction.confidence : null}
            />
          </motion.div>

          <motion.div
            className="mt-5 flex items-center justify-between gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6, duration: 0.8 }}
          >
            <p className="min-h-[3.2rem] text-[1rem] leading-snug text-ink-2" aria-live="off">
              Average conditions for{" "}
              <AnimatePresence mode="wait">
                <motion.strong
                  key={crop}
                  className="inline-block font-display font-bold text-ink"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                >
                  {cropMeta(crop).name.toLowerCase()}
                </motion.strong>
              </AnimatePresence>
              , taken from the dataset.
            </p>
            <div className="flex shrink-0 gap-1" role="group" aria-label="Show another crop">
              {CYCLE.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => pick(i)}
                  aria-label={`Show ${cropMeta(c).name}`}
                  aria-pressed={i === index}
                  className="grid h-7 w-7 place-items-center rounded-full"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      i === index ? "h-3 w-3 bg-ink" : "h-2 w-2 bg-ink/25 hover:bg-ink/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
