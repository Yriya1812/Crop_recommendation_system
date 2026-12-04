"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useMemo } from "react";
import { cropMeta, type Reading } from "@/lib/crops";
import CropSwatch from "./CropSwatch";
import { clamp, cloudColor, seeded, skyGradient, sunColor, wavePath } from "@/lib/scene";

const W = 520;
const H = 560;
const GROUND = 290;
const BX = 260; // plant base x
const MIN_LAYER = 18;
const MAX_LAYER = 72;
const PH_TOP = 262;
const PH_LEN = 290;
const DROPS = 66;

type Props = {
  values: Reading;
  /** Crop to grow out of the soil. Without one, a seedling shows. */
  crop?: string | null;
  confidence?: number | null;
  scanning?: boolean;
  className?: string;
};

const SPRING = { stiffness: 120, damping: 19, mass: 0.8 };

export default function FieldScene({ values, crop, confidence, scanning, className = "" }: Props) {
  const reduce = useReducedMotion();

  const n = useSpring(values.N, SPRING);
  const p = useSpring(values.P, SPRING);
  const k = useSpring(values.K, SPRING);
  const t = useSpring(values.temperature, SPRING);
  const h = useSpring(values.humidity, SPRING);
  const r = useSpring(values.rainfall, SPRING);
  const ph = useSpring(values.ph, SPRING);

  useEffect(() => {
    const pairs: [typeof n, number][] = [
      [n, values.N],
      [p, values.P],
      [k, values.K],
      [t, values.temperature],
      [h, values.humidity],
      [r, values.rainfall],
      [ph, values.ph],
    ];
    for (const [mv, v] of pairs) {
      if (reduce) mv.jump(v);
      else mv.set(v);
    }
  }, [values, reduce, n, p, k, t, h, r, ph]);

  // Layer thickness: absolute amounts, so a rich soil really looks deeper.
  const hN = useTransform(n, (v) => MIN_LAYER + MAX_LAYER * clamp(v / 150));
  const hP = useTransform(p, (v) => MIN_LAYER + MAX_LAYER * clamp(v / 150));
  const hK = useTransform(k, (v) => MIN_LAYER + MAX_LAYER * clamp(v / 210));
  const yP = useTransform(hN, (a) => GROUND + a);
  const yK = useTransform([hN, hP], ([a, b]: number[]) => GROUND + a + b);
  const yB = useTransform([hN, hP, hK], ([a, b, c]: number[]) => GROUND + a + b + c);

  const dN = wavePath(GROUND, 2.2, 0.3, W, H + 40);
  const dP = useTransform(yP, (y) => wavePath(y, 4, 1.4, W, H + 40));
  const dK = useTransform(yK, (y) => wavePath(y, 5, 2.9, W, H + 40));
  const dB = useTransform(yB, (y) => wavePath(y, 5, 4.2, W, H + 40));

  const midN = useTransform(hN, (a) => `${((GROUND + a / 2) / H) * 100}%`);
  const midP = useTransform([hN, hP], ([a, b]: number[]) => `${((GROUND + a + b / 2) / H) * 100}%`);
  const midK = useTransform(
    [hN, hP, hK],
    ([a, b, c]: number[]) => `${((GROUND + a + b + c / 2) / H) * 100}%`,
  );

  const sky = useTransform([t, h, r], ([a, b, c]: number[]) => skyGradient(a, b, c));
  const sunR = useTransform(t, (v) => 20 + 22 * clamp((v - 5) / 40));
  const glowR = useTransform(t, (v) => 52 + 50 * clamp((v - 5) / 40));
  const sunFill = useTransform(t, (v) => sunColor(v));
  const cloudFill = useTransform(r, (v) => cloudColor(v));
  const cloudOpacity = useTransform(h, (v) => 0.22 + 0.78 * clamp((v - 20) / 65));
  const grass = useTransform(h, (v) => 0.5 + 0.95 * clamp((v - 15) / 85));
  const phY = useTransform(ph, (v) => PH_TOP + 14 + (PH_LEN - 28) * clamp((v - 3) / 7.5));
  const rootScale = useTransform([n, p, k], ([a, b, c]: number[]) =>
    0.4 + 0.6 * clamp((a + b + c) / 340),
  );

  const drops = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: DROPS }, () => ({
      x: 14 + rand() * (W - 28),
      d: 0.62 + rand() * 0.5,
      delay: rand() * 1.4,
      len: 9 + rand() * 9,
    }));
  }, []);
  const activeDrops = Math.round(clamp((values.rainfall - 20) / 280) * DROPS);

  const blades = useMemo(() => {
    const rand = seeded(21);
    return Array.from({ length: 120 }, () => ({
      x: rand() * W,
      h: 5 + rand() * 9,
      lean: (rand() - 0.5) * 7,
    }));
  }, []);

  const meta = crop ? cropMeta(crop) : null;
  const plantH = meta ? 132 : 56;
  const label = `Field cross-section. Nitrogen ${values.N}, phosphorus ${values.P}, potassium ${values.K} kg per hectare, pH ${values.ph.toFixed(1)}, ${values.temperature.toFixed(1)} degrees, ${values.humidity}% humidity, ${values.rainfall} mm rainfall.${meta ? ` Recommended crop: ${meta.name}.` : ""}`;

  return (
    <div
      className={`@container relative isolate overflow-hidden rounded-[28px] bg-[#17120e] shadow-[0_40px_90px_-30px_rgba(10,20,15,0.65),0_0_0_1px_rgba(255,255,255,0.14)_inset] ${className}`}
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <motion.div
        className="absolute inset-x-0 top-0"
        style={{ background: sky, height: `${(GROUND / H) * 100 + 1}%` }}
      />

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={label}
      >
        <defs>
          <radialGradient id="fs-glow">
            <stop offset="0%" stopColor="#fff6cf" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fff6cf" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fs-n" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#46301f" />
            <stop offset="100%" stopColor="#2e2016" />
          </linearGradient>
          <linearGradient id="fs-p" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b06a3d" />
            <stop offset="100%" stopColor="#8a4e2c" />
          </linearGradient>
          <linearGradient id="fs-k" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d8b46a" />
            <stop offset="100%" stopColor="#b78e49" />
          </linearGradient>
          <linearGradient id="fs-b" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2b2219" />
            <stop offset="100%" stopColor="#15100c" />
          </linearGradient>
          <linearGradient id="fs-ph" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d7392f" />
            <stop offset="24%" stopColor="#f08a2c" />
            <stop offset="42%" stopColor="#f2d03d" />
            <stop offset="54%" stopColor="#86c26a" />
            <stop offset="70%" stopColor="#3aa9a0" />
            <stop offset="85%" stopColor="#3d6fc4" />
            <stop offset="100%" stopColor="#7b4bb0" />
          </linearGradient>
          <linearGradient id="fs-scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f2d58a" stopOpacity="0" />
            <stop offset="55%" stopColor="#f2d58a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#f2d58a" stopOpacity="0" />
          </linearGradient>
          <pattern id="fs-pebbles" width="58" height="58" patternUnits="userSpaceOnUse">
            <circle cx="9" cy="12" r="2.6" fill="#fff" fillOpacity="0.13" />
            <circle cx="38" cy="8" r="1.6" fill="#000" fillOpacity="0.22" />
            <circle cx="24" cy="30" r="3.4" fill="#000" fillOpacity="0.14" />
            <circle cx="50" cy="34" r="2.2" fill="#fff" fillOpacity="0.1" />
            <circle cx="12" cy="48" r="1.8" fill="#000" fillOpacity="0.2" />
            <circle cx="40" cy="52" r="2.8" fill="#fff" fillOpacity="0.09" />
          </pattern>
        </defs>

        {/* ---------- sky ---------- */}
        <motion.circle cx="424" cy="84" r={glowR} fill="url(#fs-glow)" />
        <g className="rays" style={{ transformOrigin: "424px 84px" }} opacity="0.5">
          {Array.from({ length: 14 }, (_, i) => (
            <line
              key={i}
              x1="424"
              y1="30"
              x2="424"
              y2="18"
              stroke="#fff3c4"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${(360 / 14) * i} 424 84)`}
            />
          ))}
        </g>
        <motion.circle cx="424" cy="84" r={sunR} fill={sunFill} />

        {[
          { x: 120, y: 92, s: 1, d: "11s", delay: "0s" },
          { x: 290, y: 60, s: 0.72, d: "14s", delay: "-4s" },
          { x: 360, y: 138, s: 0.9, d: "9s", delay: "-2s" },
        ].map((c, i) => (
          <motion.g
            key={i}
            className="cloud"
            style={{ "--d": c.d, "--delay": c.delay, opacity: cloudOpacity } as unknown as React.CSSProperties}
          >
            <g transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
              <motion.g style={{ fill: cloudFill }}>
                <ellipse cx="0" cy="0" rx="52" ry="16" />
                <circle cx="-18" cy="-12" r="18" />
                <circle cx="10" cy="-20" r="23" />
                <circle cx="36" cy="-6" r="15" />
              </motion.g>
            </g>
          </motion.g>
        ))}

        {/* ---------- rain ---------- */}
        <g aria-hidden="true">
          {drops.map((d, i) => (
            <g
              key={i}
              style={{
                opacity: i < activeDrops ? 1 : 0,
                transition: "opacity 0.5s ease",
              }}
            >
              <line
                className="drop"
                x1={d.x}
                y1={118}
                x2={d.x - 3}
                y2={118 + d.len}
                stroke="#d6ecfa"
                strokeWidth="1.7"
                strokeLinecap="round"
                style={{ "--d": `${d.d}s`, "--delay": `${d.delay}s` } as React.CSSProperties}
              />
            </g>
          ))}
        </g>

        {/* ---------- soil ---------- */}
        {/* each fill runs to the bottom, so the shallowest layer goes down first */}
        <path d={dN} fill="url(#fs-n)" />
        <path d={dN} fill="url(#fs-pebbles)" opacity="0.9" />
        <motion.path d={dP} fill="url(#fs-p)" />
        <motion.path d={dP} fill="url(#fs-pebbles)" opacity="0.8" />
        <motion.path d={dK} fill="url(#fs-k)" />
        <motion.path d={dK} fill="url(#fs-pebbles)" opacity="0.8" />
        <motion.path d={dB} fill="url(#fs-b)" />
        <motion.path d={dB} fill="url(#fs-pebbles)" opacity="0.7" />

        {/* roots */}
        <motion.g
          style={{ scaleY: rootScale, originY: 0, transformBox: "fill-box" }}
          fill="none"
          stroke="#efe3c8"
          strokeOpacity="0.55"
          strokeLinecap="round"
        >
          <path d={`M${BX} 294 C ${BX - 2} 326 ${BX - 20} 346 ${BX - 34} 380`} strokeWidth="2.2" />
          <path d={`M${BX} 294 C ${BX + 3} 332 ${BX + 18} 356 ${BX + 30} 396`} strokeWidth="2.2" />
          <path d={`M${BX} 294 C ${BX} 340 ${BX - 8} 384 ${BX - 14} 436`} strokeWidth="2.6" />
          <path d={`M${BX - 2} 304 C ${BX - 22} 312 ${BX - 50} 318 ${BX - 70} 338`} strokeWidth="1.6" />
          <path d={`M${BX + 2} 308 C ${BX + 24} 314 ${BX + 52} 320 ${BX + 74} 342`} strokeWidth="1.6" />
          <path d={`M${BX - 6} 340 C ${BX - 24} 352 ${BX - 34} 366 ${BX - 52} 372`} strokeWidth="1.2" />
        </motion.g>

        {/* grass line */}
        <motion.g
          style={{ scaleY: grass, originY: 1, transformBox: "fill-box" }}
          stroke="#6aa65a"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        >
          {blades.map((b, i) => (
            <path key={i} d={`M${b.x.toFixed(1)} ${GROUND + 2} q ${(b.lean * 0.3).toFixed(1)} ${-b.h * 0.6} ${b.lean.toFixed(1)} ${-b.h}`} />
          ))}
        </motion.g>

        {/* ---------- plant ---------- */}
        <AnimatePresence mode="wait">
          <Plant key={crop ?? "seedling"} crop={crop ?? null} height={plantH} />
        </AnimatePresence>

        {/* ---------- pH probe ---------- */}
        <g>
          <rect x="470" y={PH_TOP - 22} width="20" height="26" rx="6" fill="#241a12" />
          <rect x="468" y={PH_TOP} width="24" height={PH_LEN} rx="12" fill="url(#fs-ph)" />
          <rect x="472" y={PH_TOP + 6} width="3" height={PH_LEN - 12} rx="1.5" fill="#fff" opacity="0.35" />
          <motion.g style={{ y: phY }}>
            <path d="M462 0 L450 -7 L450 7 Z" fill="#f1e8d3" />
            <text
              x="444"
              y="4.5"
              textAnchor="end"
              fill="#f1e8d3"
              fontSize="13"
              fontWeight="700"
              style={{ fontFamily: "var(--font-bricolage), sans-serif", paintOrder: "stroke", stroke: "rgba(20,12,6,0.55)", strokeWidth: 3 }}
            >
              pH {values.ph.toFixed(1)}
            </text>
          </motion.g>
        </g>

        {/* ---------- scan sweep ---------- */}
        <AnimatePresence>
          {scanning && (
            <motion.rect
              x="0"
              width={W}
              height="90"
              fill="url(#fs-scan)"
              initial={{ y: -90, opacity: 0 }}
              animate={{ y: [-90, H - 20], opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ y: { duration: 1.15, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
            />
          )}
        </AnimatePresence>
      </svg>

      {/* ---------- readouts ---------- */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 flex flex-row flex-wrap gap-1.5 text-[0.78rem] leading-none @md:right-auto @md:flex-col">
        <Chip>{values.temperature.toFixed(1)}°C</Chip>
        <Chip>{Math.round(values.humidity)}% humidity</Chip>
        <Chip>{Math.round(values.rainfall)} mm rain</Chip>
      </div>

      <Layer top={midN} dark={false} name="Nitrogen" value={`${values.N} kg/ha`} />
      <Layer top={midP} dark={false} name="Phosphorus" value={`${values.P} kg/ha`} />
      <Layer top={midK} dark name="Potassium" value={`${values.K} kg/ha`} />

      {/* ---------- result badge ---------- */}
      <AnimatePresence mode="wait">
        {meta && (
          <motion.div
            key={meta.id}
            className="pointer-events-none absolute left-1/2 z-10"
            style={{ top: `${((GROUND - plantH - 64) / H) * 100}%`, x: "-50%" }}
            initial={{ opacity: 0, y: 12, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 240, damping: 20, delay: 0.25 }}
          >
            <div className="flex items-center gap-2 rounded-full bg-[#fbf6e8] py-2.5 pl-4 pr-4 text-ink shadow-[0_10px_30px_-8px_rgba(0,0,0,0.55)]">
              <CropSwatch id={meta.id} className="h-2.5 w-2.5" />
              <span className="font-display text-[1.02rem] font-bold leading-none tracking-tight">
                {meta.name}
              </span>
              {confidence != null && (
                <span className="num text-[0.9rem] font-semibold text-ink-2">
                  {Math.round(confidence * 100)}%
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* glass reflection */}
      <div className="pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(115deg,rgba(255,255,255,0.18)_0%,rgba(255,255,255,0)_32%)]" />
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <span className="num w-fit rounded-full bg-[rgba(20,30,25,0.42)] px-2.5 py-1.5 font-semibold text-[#f6f0e0] backdrop-blur-md">
      {children}
    </span>
  );
}

function Layer({
  top,
  name,
  value,
  dark,
}: {
  top: ReturnType<typeof useTransform<number, string>>;
  name: string;
  value: string;
  dark: boolean;
}) {
  return (
    <motion.div
      className="pointer-events-none absolute left-3 flex -translate-y-1/2 items-baseline gap-2 leading-none"
      style={{ top, color: dark ? "#2a1c0c" : "#f4ead3" }}
    >
      <span className="font-display text-[0.92rem] font-bold tracking-tight">{name}</span>
      <span className="num text-[0.8rem] font-medium opacity-80">{value}</span>
    </motion.div>
  );
}

/** A small crop-agnostic plant. Fruit colour comes from the crop's own hue. */
function Plant({ crop, height }: { crop: string | null; height: number }) {
  const meta = crop ? cropMeta(crop) : null;
  const topY = GROUND - height;
  const leafPairs = meta ? [0.22, 0.42, 0.62, 0.82] : [0.7];
  const leaf = (x: number, y: number, dir: 1 | -1, size: number) => {
    const dx = dir * size;
    return `M${x} ${y} C ${x + dx * 0.3} ${y - 17}, ${x + dx * 0.85} ${y - 19}, ${x + dx} ${y - 5} C ${x + dx * 0.85} ${y + 9}, ${x + dx * 0.3} ${y + 7}, ${x} ${y} Z`;
  };
  const fruit = meta ? `hsl(${meta.hue} 72% 52%)` : null;

  return (
    <motion.g
      style={{ transformOrigin: `${BX}px ${GROUND}px` }}
      initial={{ scaleY: 0, scaleX: 0.5, opacity: 0 }}
      animate={{ scaleY: 1, scaleX: 1, opacity: 1 }}
      exit={{ scaleY: 0, scaleX: 0.6, opacity: 0 }}
      transition={{ type: "spring", stiffness: 130, damping: 15, mass: 0.9 }}
    >
      <g className="sway" style={{ transformOrigin: `${BX}px ${GROUND}px` }}>
        <path
          d={`M${BX} ${GROUND} C ${BX - 5} ${GROUND - height * 0.4}, ${BX + 6} ${GROUND - height * 0.75}, ${BX} ${topY}`}
          fill="none"
          stroke="#4b8a3f"
          strokeWidth={meta ? 5 : 3.4}
          strokeLinecap="round"
        />
        {leafPairs.map((f, i) => {
          const y = GROUND - height * f;
          const size = meta ? 40 - i * 4 : 30;
          return (
            <g key={i} fill={i % 2 ? "#5da34c" : "#6fb85a"}>
              <path d={leaf(BX, y, -1, size)} />
              <path d={leaf(BX, y - 10, 1, size)} />
            </g>
          );
        })}
        {meta && fruit && (
          <g>
            {[
              [-22, 8],
              [22, 12],
              [-8, -10],
              [10, -4],
              [0, 16],
            ].map(([dx, dy], i) => (
              <g key={i}>
                <circle cx={BX + dx} cy={topY + dy} r={8.5} fill={fruit} />
                <circle cx={BX + dx - 2.6} cy={topY + dy - 3} r={2.6} fill="#fff" fillOpacity="0.5" />
              </g>
            ))}
          </g>
        )}
        {!meta && <circle cx={BX} cy={topY - 2} r="4.4" fill="#8ccf7e" />}
      </g>
    </motion.g>
  );
}

