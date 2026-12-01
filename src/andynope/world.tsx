import type {FC, ReactNode} from 'react';
import {H, INK, Pix, R, S, T, W, clamp, lerp, memo, mix, prog, rnd} from './engine';

/* -------------------------------------------------------------------- sky */

export const SKIES = {
  deep: ['#05051a', '#121036', '#2b2260'],
  night: ['#0a0926', '#1d1a4e', '#51407f'],
  desert: ['#0b0a2a', '#2a1f5c', '#7a4a86'],
  scrap: ['#07101c', '#122a36', '#2f4a4a'],
  battle: ['#12061c', '#3a1240', '#8a2f55'],
  clouds: ['#080a2c', '#1f2a6a', '#5a5aa8'],
  boss: ['#10040c', '#3a0c1c', '#7a1f2a'],
  ash: ['#0c0c18', '#22223a', '#44405a'],
  predawn: ['#10153f', '#57408a', '#e58aa2'],
  dawn: ['#2f4a9c', '#c287c2', '#ffc58c'],
  day: ['#5f8fe0', '#b6bff2', '#ffdcb4'],
} as const;

export type SkyName = keyof typeof SKIES;

/** Banded gradient, like an old console sky. */
export const Sky: FC<{sky: SkyName | readonly string[]; h?: number; bands?: number; y?: number}> = ({
  sky,
  h = H,
  bands = 20,
  y = 0,
}) => {
  const [top, mid, bottom] = typeof sky === 'string' ? SKIES[sky] : sky;
  return (
    <>
      {Array.from({length: bands}, (_, i) => {
        const t = i / (bands - 1);
        const c = t < 0.55 ? mix(top, mid, t / 0.55) : mix(mid, bottom, (t - 0.55) / 0.45);
        return <rect key={i} x={0} y={y + Math.floor((i * h) / bands)} width={W} height={Math.ceil(h / bands) + 1} fill={c} />;
      })}
    </>
  );
};

/** Blend between two skies (0 = a, 1 = b). */
export const skyMix = (a: SkyName, b: SkyName, t: number) => SKIES[a].map((c, i) => mix(c, SKIES[b][i], t));

export const Stars: FC<{f: number; n?: number; seed?: number; scroll?: number; o?: number; yMax?: number; dy?: number}> = ({
  f,
  n = 110,
  seed = 1,
  scroll = 0,
  o = 1,
  yMax = 190,
  dy = 0,
}) => {
  let dim = '';
  let bright = '';
  for (let i = 0; i < n; i++) {
    const x = Math.round((((rnd(i, seed) * W - scroll) % W) + W) % W);
    const y = Math.round((((rnd(i, seed + 1) * yMax + dy) % yMax) + yMax) % yMax);
    const tw = Math.sin(f / 9 + i * 1.7);
    const big = rnd(i, seed + 2) > 0.86;
    const seg = `M${x} ${y}h${big ? 2 : 1}v${big ? 2 : 1}h${big ? -2 : -1}z`;
    if (tw > 0.2 || big) {
      bright += seg;
    } else {
      dim += seg;
    }
  }
  return (
    <g opacity={o}>
      <path d={dim} fill="#8d8fc9" />
      <path d={bright} fill="#f4f2ff" />
    </g>
  );
};

const moonPix = () => {
  const p = new Pix(66, 66);
  p.ell(33, 33, 32, 32, '#f6efd9');
  p.ell(22, 24, 6, 5, '#ddd0b3').ell(43, 43, 8, 7, '#ddd0b3').ell(46, 19, 4, 3.5, '#ddd0b3').ell(21, 46, 3, 3, '#ddd0b3').ell(34, 30, 2, 2, '#ddd0b3');
  p.map((c, x, y) => ((x - 22) ** 2 + (y - 22) ** 2 > 34 ** 2 && (x + y) % 2 === 0 ? '#cdbfa6' : c));
  return p;
};

export const Moon: FC<{x: number; y: number; z?: number; o?: number}> = ({x, y, z = 1, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={70 * z} fill="url(#glowW)" opacity={0.35} />
    <S s={memo('moon', moonPix)} x={x} y={y} ax={0.5} ay={0.5} z={z} />
  </g>
);

export const Suns: FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={95} fill="url(#glowO)" opacity={0.7} />
    <circle cx={x} cy={y} r={26} fill="#fff3cf" />
    <circle cx={x - 62} cy={y - 26} r={12} fill="#ffd9ae" />
    <circle cx={x - 96} cy={y + 8} r={7} fill="#ffb7a0" />
  </g>
);

/* ---------------------------------------------------- scenery silhouettes */

const tri = (t: number) => 2 * Math.abs(2 * (t - Math.floor(t + 0.5))) - 1;
const TAU = Math.PI * 2;

/** Tileable ridge line: fills every column from its height to the bottom. */
const ridge = (h: number, c: string, fn: (u: number, x: number) => number, snow?: string, snowAt = 0.3) => {
  const p = new Pix(W, h);
  for (let x = 0; x < W; x++) {
    const top = Math.round(clamp(fn(x / W, x), 0.02, 0.98) * h);
    p.rect(x, top, 1, h - top, c);
    if (snow && top < h * snowAt) {
      p.rect(x, top, 1, 2 + Math.round((h * snowAt - top) * 0.35), snow);
    }
  }
  return p;
};

export const peaks = (seed: number, h: number, c: string, snow?: string) =>
  memo(`peaks:${seed}:${h}:${c}:${snow}`, () =>
    ridge(
      h,
      c,
      (u) =>
        0.52 +
        0.24 * tri(u * 3 + rnd(seed, 1)) +
        0.13 * tri(u * 7 + rnd(seed, 2)) +
        0.06 * tri(u * 17 + rnd(seed, 3)),
      snow,
    ),
  );

export const dunes = (seed: number, h: number, c: string) =>
  memo(`dunes:${seed}:${h}:${c}`, () =>
    ridge(h, c, (u) => 0.5 + 0.25 * Math.sin(TAU * (u * 2 + rnd(seed, 1))) + 0.14 * Math.sin(TAU * (u * 5 + rnd(seed, 2)))),
  );

export const mesas = (seed: number, h: number, c: string, hi: string) =>
  memo(`mesas:${seed}:${h}:${c}`, () => {
    const p = ridge(h, c, (u) => {
      const n = 0.5 + 0.3 * Math.sin(TAU * (u * 3 + rnd(seed, 1))) + 0.2 * Math.sin(TAU * (u * 8 + rnd(seed, 2)));
      return n > 0.62 ? 0.82 : n > 0.4 ? 0.48 + 0.04 * Math.sin(u * 90) : 0.16 + 0.03 * Math.sin(u * 140);
    });
    // light the left edge of every cliff
    for (let x = 1; x < W; x++) {
      for (let y = 0; y < h; y++) {
        if (p.get(x, y) && !p.get(x - 1, y)) {
          p.set(x, y, hi).set(x + 1, y, hi);
        }
      }
    }
    return p;
  });

export const skyline = (seed: number, h: number, c: string, win: string, lit = 0.22) =>
  memo(`skyline:${seed}:${h}:${c}`, () => {
    const p = new Pix(W, h);
    let x = 0;
    let i = 0;
    while (x < W) {
      const bw = 9 + Math.floor(rnd(i, seed) * 20);
      const bh = Math.floor(h * (0.25 + rnd(i, seed + 1) * 0.7));
      const kind = rnd(i, seed + 2);
      p.rect(x, h - bh, bw - 1, bh, c);
      if (kind > 0.72) {
        p.ell(x + bw / 2 - 0.5, h - bh, bw / 2 - 0.5, bw / 3, c);
      } else if (kind > 0.45) {
        p.rect(x + Math.floor(bw / 2) - 1, h - bh - 9, 1, 9, c).rect(x + 2, h - bh - 3, bw - 5, 3, c);
      }
      for (let wy = h - bh + 4; wy < h - 3; wy += 5) {
        for (let wx = x + 2; wx < x + bw - 3; wx += 3) {
          if (rnd(wx * 31 + wy, seed + 3) < lit) {
            p.rect(wx, wy, 1, 2, win);
          }
        }
      }
      x += bw + (rnd(i, seed + 4) > 0.7 ? 3 : 0);
      i++;
    }
    return p;
  });

export const scrapHeaps = (seed: number, h: number, c: string, hi: string) =>
  memo(`scrap:${seed}:${h}:${c}`, () => {
    const p = ridge(h, c, (u) => 0.62 + 0.2 * Math.sin(TAU * (u * 2 + rnd(seed, 1))) + 0.1 * tri(u * 6 + rnd(seed, 2)) + 0.03 * tri(u * 31));
    for (let i = 0; i < 26; i++) {
      const x = Math.floor(rnd(i, seed + 5) * (W - 30)) + 10;
      let top = 0;
      while (top < h && !p.get(x, top)) {
        top++;
      }
      const kind = rnd(i, seed + 6);
      if (kind < 0.3) {
        // pole with crossbar
        const ph = 10 + Math.floor(rnd(i, seed + 7) * 22);
        p.rect(x, top - ph, 2, ph + 2, c).rect(x - 5, top - ph + 3, 12, 1, c).set(x, top - ph, hi);
      } else if (kind < 0.55) {
        // gear
        const r = 5 + Math.floor(rnd(i, seed + 7) * 6);
        p.ell(x, top - r * 0.4, r, r, c);
        for (let k = 0; k < 8; k++) {
          const a = (k * TAU) / 8;
          p.rect(x + Math.cos(a) * (r + 1) - 1, top - r * 0.4 + Math.sin(a) * (r + 1) - 1, 2, 2, c);
        }
        p.ell(x, top - r * 0.4, r * 0.35, r * 0.35, null);
      } else if (kind < 0.8) {
        // tilted plate
        const s = 8 + Math.floor(rnd(i, seed + 7) * 12);
        p.poly([[x - s, top + 2], [x, top - s * 0.7], [x + 3, top - s * 0.7 + 2], [x - s + 5, top + 4]], c);
        p.line(x - s, top + 2, x, top - s * 0.7, hi);
      } else {
        // crane arm
        const ch = 18 + Math.floor(rnd(i, seed + 7) * 18);
        p.rect(x, top - ch, 2, ch, c).line(x, top - ch, x + 16, top - ch + 5, c, 2).line(x + 16, top - ch + 5, x + 16, top - ch + 13, c);
        p.rect(x + 14, top - ch + 13, 5, 3, c);
      }
    }
    return p;
  });

export const cloudBand = (seed: number, h: number, c: string, hi: string, n = 22) =>
  memo(`clouds:${seed}:${h}:${c}`, () => {
    const p = new Pix(W, h);
    const puffs = Array.from({length: n}, (_, i) => ({
      x: rnd(i, seed) * W,
      r: 9 + rnd(i, seed + 1) * 16,
      y: h * (0.55 + rnd(i, seed + 2) * 0.25),
    }));
    for (const dy of [0, 3]) {
      for (const q of puffs) {
        for (const ox of [-W, 0, W]) {
          p.ell(q.x + ox, q.y + dy, q.r * 1.7, q.r, dy ? c : hi);
        }
      }
    }
    for (let x = 0; x < W; x++) {
      p.rect(x, Math.round(h * 0.75), 1, h, c);
    }
    return p;
  });

/** Ground plane with streaks that scroll to sell the speed. */
export const Ground: FC<{y?: number; c: string; c2: string; scroll?: number; seed?: number; edge?: string}> = ({
  y = 200,
  c,
  c2,
  scroll = 0,
  seed = 3,
  edge,
}) => (
  <>
    <rect x={0} y={y} width={W} height={H - y + 40} fill={c} />
    {edge ? <rect x={0} y={y} width={W} height={2} fill={edge} /> : null}
    {Array.from({length: 26}, (_, i) => {
      const depth = rnd(i, seed);
      const span = W + 40;
      const x = ((((rnd(i, seed + 1) * span - scroll * (0.6 + depth * 0.9)) % span) + span) % span) - 20;
      return <rect key={i} x={Math.round(x)} y={y + 5 + Math.round(depth * (H - y - 8))} width={4 + Math.round(depth * 12)} height={1 + Math.round(depth)} fill={c2} />;
    })}
  </>
);

/* --------------------------------------------------------------- star gate */

const gatePix = (lit: number) => {
  const p = new Pix(88, 104);
  const A = '#8d94bc';
  const B = '#6b7198';
  const C = '#4c5277';
  p.rect(10, 94, 68, 8, C).rect(18, 88, 52, 6, B).rect(24, 83, 40, 5, A);
  p.ell(44, 44, 36, 42, B).ell(44, 44, 25, 31, null);
  p.map((c, x, y) => (c !== B ? c : x + y < 62 ? A : x + y > 104 ? C : c));
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 - TAU / 4;
    const x = 44 + Math.cos(a) * 30.5;
    const y = 44 + Math.sin(a) * 36.5;
    p.rect(x - 1, y - 1, 3, 3, i < lit ? '#7ff3f0' : '#3a3f60');
    if (i < lit) {
      p.set(x, y, '#ffffff');
    }
  }
  return p.outline();
};

/** The Star Gate; (x, y) is the middle of its base. `lit` runes: 0..8. */
export const Gate: FC<{x: number; y: number; lit?: number; z?: number; tint?: string | false}> = ({x, y, lit = 0, z = 1, tint}) => (
  <S s={memo(`gate:${lit}`, () => gatePix(lit))} x={x} y={y} z={z} tint={tint} />
);

/* ------------------------------------------------------------------ effects */

type FxAt = {f: number; at: number; x: number; y: number};

const BOOM_COL = ['#ffffff', '#fff2a0', '#ffb347', '#ff6b3b', '#6a5b78'];

/** Pixel explosion that starts on frame `at`. */
export const Boom: FC<FxAt & {z?: number; seed?: number; n?: number}> = ({f, at, x, y, z = 1, seed = 0, n = 11}) => {
  const age = f - at;
  if (age < 0 || age > 34) {
    return null;
  }
  const col = BOOM_COL[Math.min(4, Math.floor(age / 4.5))];
  const fade = 1 - prog(age, 20, 34);
  return (
    <g>
      {age < 12 ? <circle cx={x} cy={y} r={(26 - age) * z} fill="url(#glowO)" opacity={1 - age / 12} /> : null}
      {age < 9 ? (
        <circle cx={x} cy={y} r={(3 + age * 3.4) * z} fill="none" stroke="#fff6d0" strokeWidth={Math.max(0.6, 3 - age * 0.3)} opacity={1 - age / 9} />
      ) : null}
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * TAU + rnd(i, seed) * 0.6;
        const dist = (4 + rnd(i, seed + 1) * 9) * z * (1 - Math.exp(-age / 5)) * 2.2;
        const size = Math.max(1, Math.round((6 - age * 0.16) * z * (0.5 + rnd(i, seed + 2) * 0.8)));
        return (
          <rect
            key={i}
            x={Math.round(x + Math.cos(a) * dist - size / 2)}
            y={Math.round(y + Math.sin(a) * dist - size / 2 - Math.max(0, age - 12) * 0.5)}
            width={size}
            height={size}
            fill={col}
            opacity={fade}
          />
        );
      })}
      {age < 4 ? <rect x={x - (8 - age * 2) * z} y={y - (8 - age * 2) * z} width={(16 - age * 4) * z} height={(16 - age * 4) * z} fill="#ffffff" /> : null}
    </g>
  );
};

/** A bolt of light flying from A to B between two frames. */
export const Zap: FC<{f: number; from: number; to: number; x0: number; y0: number; x1: number; y1: number; c?: string; w?: number}> = ({
  f,
  from,
  to,
  x0,
  y0,
  x1,
  y1,
  c = '#ffe98a',
  w = 2,
}) => {
  if (f < from || f > to) {
    return null;
  }
  const t = prog(f, from, to);
  const t0 = Math.max(0, t - 0.4);
  const hx = lerp(x0, x1, t);
  const hy = lerp(y0, y1, t);
  return (
    <g>
      <line x1={lerp(x0, x1, t0)} y1={lerp(y0, y1, t0)} x2={hx} y2={hy} stroke={c} strokeWidth={w + 2} opacity={0.55} />
      <line x1={lerp(x0, x1, t0)} y1={lerp(y0, y1, t0)} x2={hx} y2={hy} stroke="#ffffff" strokeWidth={w} />
      <rect x={hx - 2} y={hy - 2} width={4} height={4} fill="#ffffff" />
      {f - from < 3 ? <rect x={x0 - 4} y={y0 - 4} width={8} height={8} fill={c} /> : null}
    </g>
  );
};

/** Steady beam with a flickering core. */
export const Beam: FC<{f: number; x0: number; y0: number; x1: number; y1: number; w: number; c?: string; mid?: string}> = ({
  f,
  x0,
  y0,
  x1,
  y1,
  w,
  c = '#ff3b4e',
  mid = '#ffc2c8',
}) => {
  if (w <= 0) {
    return null;
  }
  const k = 1 + 0.18 * Math.sin(f * 2.1);
  return (
    <g>
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={c} strokeWidth={w * 1.8 * k} opacity={0.45} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={c} strokeWidth={w * k} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={mid} strokeWidth={w * 0.6 * k} />
      <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#ffffff" strokeWidth={Math.max(1, w * 0.28)} />
    </g>
  );
};

export const Sparks: FC<FxAt & {n?: number; c?: string; seed?: number; power?: number; life?: number}> = ({
  f,
  at,
  x,
  y,
  n = 8,
  c = '#fff2a0',
  seed = 0,
  power = 3,
  life = 16,
}) => {
  const age = f - at;
  if (age < 0 || age > life) {
    return null;
  }
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = rnd(i, seed) * TAU;
        const v = power * (0.4 + rnd(i, seed + 1));
        return (
          <rect
            key={i}
            x={Math.round(x + Math.cos(a) * v * age)}
            y={Math.round(y + Math.sin(a) * v * age + 0.12 * age * age)}
            width={age < life / 2 ? 2 : 1}
            height={age < life / 2 ? 2 : 1}
            fill={i % 3 ? c : '#ffffff'}
          />
        );
      })}
    </>
  );
};

export const Dust: FC<FxAt & {dir?: number; c?: string; n?: number}> = ({f, at, x, y, dir = -1, c = '#b9a9c9', n = 5}) => {
  const age = f - at;
  if (age < 0 || age > 18) {
    return null;
  }
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const s = 2 + Math.round(age / 4 + rnd(i, 4) * 2);
        return (
          <rect
            key={i}
            x={Math.round(x + dir * age * (0.6 + rnd(i, 1) * 1.3) - s / 2)}
            y={Math.round(y - age * rnd(i, 2) * 0.7 - s)}
            width={s}
            height={s}
            fill={c}
            opacity={0.8 * (1 - age / 18)}
          />
        );
      })}
    </>
  );
};

/** Horizontal speed lines racing past the camera. */
export const Speed: FC<{f: number; n?: number; c?: string; o?: number; speed?: number; y0?: number; y1?: number; seed?: number; len?: number}> = ({
  f,
  n = 18,
  c = '#ffffff',
  o = 0.5,
  speed = 22,
  y0 = 0,
  y1 = H,
  seed = 7,
  len = 60,
}) => (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const l = len * (0.4 + rnd(i, seed));
      const span = W + l * 2;
      const x = W + l - ((f * speed * (0.6 + rnd(i, seed + 1)) + rnd(i, seed + 2) * span) % span);
      return <rect key={i} x={Math.round(x)} y={Math.round(lerp(y0, y1, rnd(i, seed + 3)))} width={Math.round(l)} height={1} fill={c} />;
    })}
  </g>
);

/** Manga focus lines around a point of interest. */
export const Focus: FC<{f: number; cx?: number; cy?: number; c?: string; n?: number; inner?: number; o?: number}> = ({
  f,
  cx = W / 2,
  cy = H / 2,
  c = '#ffffff',
  n = 34,
  inner = 105,
  o = 0.85,
}) => {
  const tick = Math.floor(f / 5);
  return (
    <g opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * TAU + rnd(i, tick) * 0.12;
        const wdt = 0.012 + rnd(i, tick + 1) * 0.03;
        const r0 = inner * (0.8 + rnd(i, tick + 2) * 0.7);
        const far = 340;
        return (
          <polygon
            key={i}
            fill={c}
            points={`${cx + Math.cos(a) * r0},${cy + Math.sin(a) * r0 * 0.62} ${cx + Math.cos(a - wdt) * far},${cy + Math.sin(a - wdt) * far} ${cx + Math.cos(a + wdt) * far},${cy + Math.sin(a + wdt) * far}`}
          />
        );
      })}
    </g>
  );
};

export const Flash: FC<{f: number; at: number; len?: number; c?: string; o?: number}> = ({f, at, len = 8, c = '#ffffff', o = 1}) =>
  f >= at && f < at + len ? <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={c} opacity={o * (1 - (f - at) / len)} /> : null;

/** Fade from/to a colour: `out` fades to it, otherwise from it. */
export const Fade: FC<{f: number; a: number; b: number; c?: string; out?: boolean}> = ({f, a, b, c = '#05040f', out}) => {
  const t = prog(f, a, b);
  const o = out ? t : 1 - t;
  return o > 0 ? <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={c} opacity={o} /> : null;
};

export const Hearts: FC<FxAt & {n?: number; c?: string; life?: number}> = ({f, at, x, y, n = 5, c = '#ff8fb8', life = 50}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const age = f - at - i * 6;
      if (age < 0 || age > life) {
        return null;
      }
      return (
        <T key={i} t="♥" x={x + (rnd(i, 3) - 0.5) * 30 + Math.sin(age / 6 + i) * 4} y={y - age * 0.8} c={c} al="c" sh={INK} o={1 - prog(age, life - 12, life)} />
      );
    })}
  </>
);

/** Four-pointed twinkle. */
export const Sparkle: FC<{x: number; y: number; f: number; c?: string; z?: number}> = ({x, y, f, c = '#ffffff', z = 1}) => {
  const s = [1, 2, 4, 5, 4, 2][Math.floor(Math.abs(f) / 2) % 6] * z;
  return (
    <>
      <rect x={x - s} y={y - 0.5 * z} width={s * 2} height={z} fill={c} />
      <rect x={x - 0.5 * z} y={y - s} width={z} height={s * 2} fill={c} />
    </>
  );
};

export const Smoke: FC<{x: number; y: number; f: number; c?: string; n?: number; rise?: number; z?: number}> = ({
  x,
  y,
  f,
  c = '#6a6478',
  n = 6,
  rise = 0.9,
  z = 1,
}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const age = (f + i * (36 / n)) % 36;
      const s = Math.round((3 + age / 5) * z);
      return (
        <rect
          key={i}
          x={Math.round(x + Math.sin(age / 6 + i) * 4 * z - s / 2)}
          y={Math.round(y - age * rise * z - s / 2)}
          width={s}
          height={s}
          fill={c}
          opacity={0.75 * (1 - age / 36)}
        />
      );
    })}
  </>
);

export const Rings: FC<FxAt & {c?: string; n?: number; speed?: number; life?: number}> = ({f, at, x, y, c = '#ffffff', n = 3, speed = 5, life = 30}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const age = f - at - i * 5;
      if (age < 0 || age > life) {
        return null;
      }
      return <circle key={i} cx={x} cy={y} r={age * speed} fill="none" stroke={c} strokeWidth={Math.max(0.6, 4 - age * 0.12)} opacity={1 - age / life} />;
    })}
  </>
);

/** Cinema bars for the dramatic moments. */
export const Bars: FC<{f: number; a: number; b: number; h?: number}> = ({f, a, b, h = 22}) => {
  const t = Math.min(prog(f, a, a + 10), 1 - prog(f, b - 10, b));
  return t > 0 ? (
    <>
      <rect x={0} y={0} width={W} height={h * t} fill="#05040f" />
      <rect x={0} y={H - h * t} width={W} height={h * t + 1} fill="#05040f" />
    </>
  ) : null;
};

/* ------------------------------------------------------- pseudo-3D ground */

const DEPTH_C = 420;

/** Screen position of something `phi` units ahead on the depth plane. */
export const depthAt = (f: number, speed: number, phi: number, loop = 44, horizon = 112) => {
  const ph = ((((phi - f * speed) % loop) + loop) % loop) + 2.6;
  const d = DEPTH_C / ph;
  return {d, y: horizon + d, z: d / (H - horizon)};
};

type DepthProps = {
  f: number;
  speed: number;
  horizon?: number;
  c: [string, string];
  road?: [string, string];
  edge?: [string, string];
  curve?: number;
  children?: ReactNode;
};

/** Mode-7 style floor rushing towards the camera. */
export const DepthFloor: FC<DepthProps> = ({f, speed, horizon = 112, c, road, edge, curve = 0}) => {
  const rows: ReactNode[] = [];
  for (let y = horizon; y < H; y += 2) {
    const d = y - horizon + 1;
    const par = Math.floor(DEPTH_C / d / 3 + f * speed * 0.33) % 2 === 0;
    const cx = W / 2 + curve * (1 - d / (H - horizon)) ** 2;
    rows.push(<rect key={`g${y}`} x={0} y={y} width={W} height={2} fill={par ? c[0] : c[1]} />);
    if (road) {
      const half = d * 0.85;
      rows.push(<rect key={`r${y}`} x={cx - half} y={y} width={half * 2} height={2} fill={par ? road[0] : road[1]} />);
      if (edge) {
        const ew = Math.max(1, d * 0.07);
        rows.push(<rect key={`e${y}`} x={cx - half - ew} y={y} width={ew} height={2} fill={par ? edge[0] : edge[1]} />);
        rows.push(<rect key={`f${y}`} x={cx + half} y={y} width={ew} height={2} fill={par ? edge[0] : edge[1]} />);
        if (par) {
          rows.push(<rect key={`m${y}`} x={cx - Math.max(0.5, d * 0.02)} y={y} width={Math.max(1, d * 0.04)} height={2} fill={edge[1]} />);
        }
      }
    }
  }
  return <>{rows}</>;
};

/* ------------------------------------------------------------------- HUD */

export const BossBar: FC<{hp: number; f: number; hit?: boolean}> = ({hp, f, hit}) => (
  <g transform={`translate(${hit ? (f % 2) * 2 - 1 : 0} 0)`}>
    <T t="WARDEN" x={150} y={12} c="#ff7b84" sh={INK} />
    <R x={194} y={12} w={142} h={7} c={INK} />
    <R x={195} y={13} w={140} h={5} c="#3a0c1c" />
    <R x={195} y={13} w={Math.round(140 * clamp(hp))} h={5} c={hit && f % 2 ? '#ffffff' : '#ff3b4e'} />
    <R x={195} y={13} w={Math.round(140 * clamp(hp))} h={1} c="#ff9aa4" />
  </g>
);

/* ------------------------------------------------------------ comic panel */

type PanelProps = {x: number; y: number; w: number; h: number; bg: string; r?: number; o?: number; children?: ReactNode};

/** Framed picture-in-picture; its children are clipped to the frame. */
export const Panel: FC<PanelProps> = ({x, y, w, h, bg, r = 0, o = 1, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${r} ${w / 2} ${h / 2})`} opacity={o}>
    <rect x={-3} y={-3} width={w + 6} height={h + 6} fill={INK} />
    <rect x={-2} y={-2} width={w + 4} height={h + 4} fill="#fffdf5" />
    <svg x={0} y={0} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <rect x={0} y={0} width={w} height={h} fill={bg} />
      {children}
    </svg>
  </g>
);
