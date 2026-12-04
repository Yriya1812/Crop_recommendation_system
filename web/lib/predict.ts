import {
  CROPS,
  FACTS,
  FEATURE_BY_KEY,
  FEATURE_ORDER,
  STATS,
  cropMeta,
  fmt,
  unitSuffix,
  type FeatureKey,
  type Reading,
} from "./crops";

export type Ranked = { crop: string; probability: number };

export type FitStatus = "inside" | "near" | "outside";
export type Fit = {
  key: FeatureKey;
  status: FitStatus;
  /** Signed distance from the crop's typical band (0 when inside it). */
  gap: number;
  /** Gap as a share of the whole slider range, for ranking. */
  gapShare: number;
  low: number;
  high: number;
};

export type Prediction = {
  crop: string;
  confidence: number;
  top: Ranked[];
  fit: Fit[];
  insideCount: number;
  source: "demo" | "api";
};

const SD_FLOOR = 1e-3;

/**
 * In-browser demo engine: a Gaussian classifier fitted to the project's 6,000
 * samples. It agrees with the trained Random Forest on 99.4% of them. The
 * temperature T softens its scores so confidence matches the forest's own
 * average confidence (see lib/data/model-facts.json).
 */
export function scoreAll(v: Reading): Ranked[] {
  const T = FACTS.engine.T;
  const ll = CROPS.map((c) => {
    const s = STATS[c.id];
    let sum = 0;
    for (const k of FEATURE_ORDER) {
      const sd = Math.max(s[k].std, SD_FLOOR);
      const z = (v[k] - s[k].mean) / sd;
      sum += -0.5 * z * z - Math.log(sd);
    }
    return sum / T;
  });
  const max = Math.max(...ll);
  const exp = ll.map((x) => Math.exp(x - max));
  const total = exp.reduce((a, b) => a + b, 0);
  return CROPS.map((c, i) => ({ crop: c.id, probability: exp[i] / total })).sort(
    (a, b) => b.probability - a.probability,
  );
}

export function fitFor(crop: string, v: Reading): Fit[] {
  const s = STATS[crop];
  return FEATURE_ORDER.map((key) => {
    const st = s[key];
    const value = v[key];
    const g = FACTS.global[key];
    let status: FitStatus = "outside";
    let gap = 0;
    if (value >= st.p10 && value <= st.p90) status = "inside";
    else if (value >= st.min && value <= st.max) status = "near";
    if (value < st.p10) gap = value - st.p10;
    else if (value > st.p90) gap = value - st.p90;
    return {
      key,
      status,
      gap,
      gapShare: Math.abs(gap) / (g.max - g.min),
      low: st.p10,
      high: st.p90,
    };
  });
}

export function demoPredict(v: Reading): Prediction {
  const ranked = scoreAll(v);
  const best = ranked[0];
  const fit = fitFor(best.crop, v);
  return {
    crop: best.crop,
    confidence: best.probability,
    top: ranked.slice(0, 3),
    fit,
    insideCount: fit.filter((f) => f.status === "inside").length,
    source: "demo",
  };
}

/** One plain-language sentence describing the biggest mismatch (or a clean bill of health). */
export function summarise(p: Prediction): string {
  const name = cropMeta(p.crop).name.toLowerCase();
  const n = p.insideCount;
  if (n === 7) return `All seven readings sit inside ${name}'s typical range.`;
  const worst = [...p.fit].sort((a, b) => b.gapShare - a.gapShare)[0];
  const f = FEATURE_BY_KEY[worst.key];
  const dir = worst.gap < 0 ? "below" : "above";
  const amount = `${fmt(Math.abs(worst.gap), f.digits)}${unitSuffix(f)}`;
  // A gap under 3% of the slider range is a near miss, not a problem worth flagging.
  if (worst.gapShare < 0.03)
    return `${n} of 7 readings sit inside ${name}'s typical range, and ${f.label.toLowerCase()} misses it by only ${amount}.`;
  return `${n} of 7 readings sit inside ${name}'s typical range. ${f.label} is the biggest gap, ${amount} ${dir} it.`;
}

/** Draw a believable field: pick a random crop, then sample around its real spread. */
export function surprise(rand: () => number = Math.random): { crop: string; reading: Reading } {
  const crop = CROPS[Math.floor(rand() * CROPS.length)].id;
  const s = STATS[crop];
  const reading = {} as Reading;
  for (const k of FEATURE_ORDER) {
    const f = FEATURE_BY_KEY[k];
    const u1 = Math.max(rand(), 1e-9);
    const u2 = rand();
    const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    const raw = s[k].mean + z * s[k].std * 0.8;
    const stepped = Math.round(raw / f.step) * f.step;
    reading[k] = Math.min(f.max, Math.max(f.min, Number(stepped.toFixed(f.digits))));
  }
  return { crop, reading };
}
