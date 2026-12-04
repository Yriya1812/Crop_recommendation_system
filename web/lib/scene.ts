export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

const css = (c: RGB) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])})`;

/** Deterministic PRNG so server and client render the same scene. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLD: [RGB, RGB] = [hexToRgb("#8FA9BF"), hexToRgb("#D5E0E8")];
const MILD: [RGB, RGB] = [hexToRgb("#7DBBE3"), hexToRgb("#E1EFE8")];
const HOT: [RGB, RGB] = [hexToRgb("#E9A54F"), hexToRgb("#F8E0A9")];
const HAZE = hexToRgb("#E6ECEC");
const STORM = hexToRgb("#6F7E88");

/** Sky colours: temperature sets the hue, humidity adds haze, heavy rain greys it. */
export function skyGradient(temp: number, hum: number, rain: number): string {
  const t = clamp((temp - 5) / 40);
  const [from, to, f] = t < 0.5 ? [COLD, MILD, t / 0.5] : [MILD, HOT, (t - 0.5) / 0.5];
  const haze = clamp((hum - 20) / 80) * 0.45;
  const storm = clamp((rain - 130) / 180) * 0.38;
  const tint = (c: RGB) => mixRgb(mixRgb(c, HAZE, haze), STORM, storm);
  const top = tint(mixRgb(from[0], to[0], f));
  const bottom = tint(mixRgb(from[1], to[1], f));
  return `linear-gradient(180deg, ${css(top)} 0%, ${css(bottom)} 100%)`;
}

/** Clouds go from bright white to slate as rainfall climbs. */
export function cloudColor(rain: number): string {
  const t = clamp((rain - 90) / 210);
  return css(mixRgb(hexToRgb("#FFFFFF"), hexToRgb("#8B98A2"), t));
}

export function sunColor(temp: number): string {
  const t = clamp((temp - 5) / 40);
  return css(mixRgb(hexToRgb("#FFF3C4"), hexToRgb("#FF9F3A"), t));
}

/** Wavy top edge filled down to `bottom`. Used for every soil layer. */
export function wavePath(
  y: number,
  amp: number,
  phase: number,
  width = 520,
  bottom = 600,
  steps = 52,
): string {
  let d = `M0 ${bottom} L0 ${(y + wobble(0, amp, phase)).toFixed(1)}`;
  for (let i = 1; i <= steps; i++) {
    const x = (i / steps) * width;
    d += ` L${x.toFixed(1)} ${(y + wobble(i, amp, phase)).toFixed(1)}`;
  }
  d += ` L${width} ${bottom} Z`;
  return d;
}

function wobble(i: number, amp: number, phase: number) {
  return Math.sin(i * 0.62 + phase) * amp + Math.sin(i * 1.7 + phase * 1.9) * amp * 0.45;
}

/** Closed, wobbly rings like the contour lines on a field survey map. */
export function contourPaths(count: number, cx: number, cy: number, step: number, seed: number): string[] {
  const rand = seeded(seed);
  const p1 = rand() * 6.28;
  const p2 = rand() * 6.28;
  const p3 = rand() * 6.28;
  return Array.from({ length: count }, (_, i) => {
    const R = step * (i + 1.4);
    let d = "";
    for (let s = 0; s <= 120; s++) {
      const a = (s / 120) * Math.PI * 2;
      const r =
        R *
        (1 + 0.13 * Math.sin(2 * a + p1 + i * 0.12) + 0.07 * Math.sin(4 * a + p2) + 0.035 * Math.sin(7 * a + p3 + i * 0.2));
      const x = cx + Math.cos(a) * r * 1.35;
      const y = cy + Math.sin(a) * r * 0.85;
      d += `${s === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
    }
    return d + "Z";
  });
}

/** A looser, longer wave used for the strata edges between page sections. */
export function strataEdge(
  width: number,
  height: number,
  seed: number,
  lift = 0,
): string {
  const rand = seeded(seed);
  const waves = Array.from({ length: 4 }, () => ({
    f: 0.5 + rand() * 2.4,
    p: rand() * Math.PI * 2,
    a: 0.12 + rand() * 0.22,
  }));
  const steps = 90;
  let d = `M0 ${height}`;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    const u = i / steps;
    const n = waves.reduce((s, w) => s + Math.sin(u * Math.PI * 2 * w.f + w.p) * w.a, 0);
    const y = height * (0.5 - n * 0.5) - lift;
    d += ` L${x.toFixed(1)} ${Math.max(0, y).toFixed(1)}`;
  }
  d += ` L${width} ${height} Z`;
  return d;
}
