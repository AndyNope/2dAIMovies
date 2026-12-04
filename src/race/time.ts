/** Timing grid of "Race in Bubblegum Land" and small animation helpers. */

export const FPS = 60;
export const BPM = 155;
export const BEAT = 60 / BPM;
/** The first beat of the recording sits 58 ms after the start of the file. */
export const OFFSET = 0.058;
export const SONG_SECONDS = 160.47;
export const TOTAL = Math.floor(SONG_SECONDS * FPS);

export type Pt = [number, number];
export type Ease = (x: number) => number;

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
export const frac = (x: number) => x - Math.floor(x);
/** Linear 0 → 1 while x runs from a to b. */
export const seg = (x: number, a: number, b: number) => clamp((x - a) / (b - a || 1e-6));

export const in2: Ease = (x) => x * x;
export const out2: Ease = (x) => 1 - (1 - x) * (1 - x);
export const in3: Ease = (x) => x * x * x;
export const out3: Ease = (x) => 1 - Math.pow(1 - x, 3);
export const io3: Ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const out5: Ease = (x) => 1 - Math.pow(1 - x, 5);
export const outBack: Ease = (x) => 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2);
/** Settles on 1 after a few quick wobbles. */
export const outSpring: Ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(13 * x));

/** Eased value while x runs from a to b; holds before and after. */
export const ramp = (x: number, a: number, b: number, from: number, to: number, ease: Ease = io3) =>
  lerp(from, to, ease(seg(x, a, b)));

/** Keyframes: [position, value, ease into this key]. */
export const keys = (x: number, pts: Array<[number, number, Ease?]>) => {
  if (x <= pts[0][0]) {
    return pts[0][1];
  }
  for (let i = 1; i < pts.length; i++) {
    if (x <= pts[i][0]) {
      return ramp(x, pts[i - 1][0], pts[i][0], pts[i - 1][1], pts[i][1], pts[i][2] ?? io3);
    }
  }
  return pts[pts.length - 1][1];
};

/** Repeatable pseudo-random number in [0, 1). */
export const hash = (i: number, salt = 0) => frac(Math.sin(i * 127.1 + salt * 311.7 + 1.3) * 43758.5453);

/** Smooth wandering value in [-1, 1]. */
export const noise = (x: number, seed = 0) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return lerp(hash(i, seed), hash(i + 1, seed), u) * 2 - 1;
};

/** 1 on every beat, fading out until the next one. */
export const pulse = (beats: number, sharp = 5) => Math.exp(-frac(beats) * sharp);

/** A bump 0 → 1 → 0 around `at`. */
export const bump = (x: number, at: number, rise: number, fall: number) =>
  x < at ? out2(seg(x, at - rise, at)) : 1 - out2(seg(x, at, at + fall));

export const r1 = (v: number) => Math.round(v * 10) / 10;

/** Smooth closed or open curve through points (Catmull-Rom). */
export const smooth = (pts: Pt[], closed = false) => {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${r1(pts[0][0])},${r1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(
      p2[1] - (p3[1] - p1[1]) / 6,
    )} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? `${d}Z` : d;
};

export const poly = (pts: Pt[]) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' ');

/** What every shot gets: seconds and beats since it began, and its length in beats. */
export type ShotProps = {t: number; b: number; len: number};
