import rawStats from "./data/crop-stats.json";
import rawFacts from "./data/model-facts.json";

/** The seven model inputs, in the exact order the trained model expects. */
export const FEATURE_ORDER = [
  "N",
  "P",
  "K",
  "temperature",
  "humidity",
  "ph",
  "rainfall",
] as const;

export type FeatureKey = (typeof FEATURE_ORDER)[number];
export type Reading = Record<FeatureKey, number>;

export type Stat = {
  mean: number;
  std: number;
  p10: number;
  p90: number;
  min: number;
  max: number;
};
export type CropStats = Record<FeatureKey, Stat> & { _count: number };

export const STATS = rawStats as unknown as Record<string, CropStats>;
export const FACTS = rawFacts as {
  classes: string[];
  rf: {
    n_estimators: number;
    max_depth: number | null;
    min_samples_split: number;
    max_features: string;
    criterion: string;
    sklearn: string;
    importance: Record<FeatureKey, number>;
  };
  dataset: {
    rows: number;
    classes: number;
    per_class_min: number;
    per_class_max: number;
  };
  global: Record<FeatureKey, { min: number; max: number; mean: number }>;
  corr: number[][];
  engine: {
    T: number;
    accuracy_on_dataset: number;
    agreement_with_rf: number;
    mean_confidence: number;
    rf_mean_confidence: number;
  };
};

export type FeatureMeta = {
  key: FeatureKey;
  label: string;
  short: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  digits: number;
  group: "soil" | "climate";
  blurb: string;
};

/** Slider bounds are a little wider than the dataset so edge cases stay reachable. */
export const FEATURES: FeatureMeta[] = [
  { key: "N", label: "Nitrogen", short: "N", unit: "kg/ha", min: 0, max: 150, step: 1, digits: 0, group: "soil", blurb: "Leafy growth" },
  { key: "P", label: "Phosphorus", short: "P", unit: "kg/ha", min: 0, max: 150, step: 1, digits: 0, group: "soil", blurb: "Roots and flowers" },
  { key: "K", label: "Potassium", short: "K", unit: "kg/ha", min: 0, max: 210, step: 1, digits: 0, group: "soil", blurb: "Fruit and hardiness" },
  { key: "ph", label: "Soil pH", short: "pH", unit: "", min: 3, max: 10.5, step: 0.1, digits: 1, group: "soil", blurb: "Acid to alkaline" },
  { key: "temperature", label: "Temperature", short: "Temp", unit: "°C", min: 5, max: 45, step: 0.1, digits: 1, group: "climate", blurb: "Average air temperature" },
  { key: "humidity", label: "Humidity", short: "Hum", unit: "%", min: 10, max: 100, step: 1, digits: 0, group: "climate", blurb: "Relative humidity" },
  { key: "rainfall", label: "Rainfall", short: "Rain", unit: "mm", min: 15, max: 310, step: 1, digits: 0, group: "climate", blurb: "Seasonal rainfall" },
];

export const FEATURE_BY_KEY = Object.fromEntries(
  FEATURES.map((f) => [f.key, f]),
) as Record<FeatureKey, FeatureMeta>;

export type Category = "Cereal" | "Pulse" | "Fruit" | "Cash crop";
export const CATEGORIES: Category[] = ["Cereal", "Pulse", "Fruit", "Cash crop"];

export type CropMeta = {
  id: string;
  name: string;
  hue: number;
  category: Category;
};

const meta = (
  id: string,
  hue: number,
  category: Category,
  name?: string,
): CropMeta => ({
  id,
  hue,
  category,
  name: name ?? id.charAt(0).toUpperCase() + id.slice(1),
});

export const CROPS: CropMeta[] = [
  meta("apple", 355, "Fruit"),
  meta("banana", 48, "Fruit"),
  meta("blackgram", 28, "Pulse", "Black gram"),
  meta("chickpea", 40, "Pulse"),
  meta("coconut", 26, "Fruit"),
  meta("coffee", 20, "Cash crop"),
  meta("cotton", 205, "Cash crop"),
  meta("grapes", 285, "Fruit"),
  meta("jute", 100, "Cash crop"),
  meta("kidneybeans", 8, "Pulse", "Kidney beans"),
  meta("lentil", 24, "Pulse"),
  meta("maize", 50, "Cereal"),
  meta("mango", 36, "Fruit"),
  meta("mothbeans", 62, "Pulse", "Moth beans"),
  meta("mungbean", 112, "Pulse", "Mung bean"),
  meta("muskmelon", 82, "Fruit"),
  meta("orange", 28, "Fruit"),
  meta("papaya", 18, "Fruit"),
  meta("pigeonpeas", 76, "Pulse", "Pigeon peas"),
  meta("pomegranate", 350, "Fruit"),
  meta("rice", 72, "Cereal"),
  meta("watermelon", 140, "Fruit"),
];

export const CROP_BY_ID = Object.fromEntries(
  CROPS.map((c) => [c.id, c]),
) as Record<string, CropMeta>;

export function cropMeta(id: string): CropMeta {
  return (
    CROP_BY_ID[id] ?? {
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      hue: 110,
      category: "Cash crop",
    }
  );
}

export function fmt(value: number, digits = 0): string {
  return value.toFixed(digits);
}

/** Unit with the right spacing: "82%" and "21°C", but "90 kg/ha" and "203 mm". */
export function unitSuffix(f: FeatureMeta): string {
  if (!f.unit) return "";
  return f.unit === "%" || f.unit === "°C" ? f.unit : ` ${f.unit}`;
}

export function fmtFeature(key: FeatureKey, value: number): string {
  const f = FEATURE_BY_KEY[key];
  return `${fmt(value, f.digits)}${unitSuffix(f)}`;
}

/** The average conditions a crop grew in, rounded to slider steps. */
export function typicalReading(id: string): Reading {
  const s = STATS[id];
  const out = {} as Reading;
  for (const f of FEATURES) {
    const v = s[f.key].mean;
    const stepped = Math.round(v / f.step) * f.step;
    out[f.key] = Math.min(f.max, Math.max(f.min, Number(stepped.toFixed(f.digits))));
  }
  return out;
}

const HIGH: Record<FeatureKey, string> = {
  N: "high nitrogen",
  P: "high phosphorus",
  K: "high potassium",
  temperature: "a hot climate",
  humidity: "very humid air",
  ph: "alkaline soil",
  rainfall: "heavy rain",
};
const LOW: Record<FeatureKey, string> = {
  N: "low nitrogen",
  P: "low phosphorus",
  K: "low potassium",
  temperature: "a cool climate",
  humidity: "dry air",
  ph: "acidic soil",
  rainfall: "light rain",
};

/** What sets this crop apart from the average crop in the dataset. */
export function signature(id: string, count = 2): string[] {
  const s = STATS[id];
  return FEATURE_ORDER.map((k) => {
    const g = FACTS.global[k];
    const dev = (s[k].mean - g.mean) / (g.max - g.min);
    return { k, dev };
  })
    .sort((a, b) => Math.abs(b.dev) - Math.abs(a.dev))
    .slice(0, count)
    .map(({ k, dev }) => (dev > 0 ? HIGH[k] : LOW[k]));
}

/** Normalised (0-1) position of the crop's average inside the global range. */
export function profile(id: string): number[] {
  const s = STATS[id];
  return FEATURE_ORDER.map((k) => {
    const g = FACTS.global[k];
    return Math.min(1, Math.max(0, (s[k].mean - g.min) / (g.max - g.min)));
  });
}

export const AVERAGE_PROFILE: number[] = FEATURE_ORDER.map((k) => {
  const g = FACTS.global[k];
  return (g.mean - g.min) / (g.max - g.min);
});
