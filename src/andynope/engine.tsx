import type {FC, ReactNode} from 'react';

/* ---------------------------------------------------------------- timing */

// The song runs at exactly 90 BPM: one beat is 20 frames, one bar 80 frames.
export const FPS = 30;
export const BEAT = 20;
export const BAR = 80;
export const SONG_SECONDS = 258.66449;
export const TOTAL = Math.ceil(SONG_SECONDS * FPS);

// The film is drawn on a 480 x 270 pixel-art canvas and shown four times larger.
export const W = 480;
export const H = 270;
export const INK = '#1b1736';

/* ------------------------------------------------------------------ math */

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (f: number, a: number, b: number) => clamp((f - a) / Math.max(1e-6, b - a));
export const linear = (t: number) => t;
export const easeOut = (t: number) => 1 - (1 - t) ** 3;
export const easeIn = (t: number) => t ** 3;
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const backOut = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
export const tw = (
  f: number,
  a: number,
  b: number,
  from: number,
  to: number,
  ease: (t: number) => number = easeInOut,
) => lerp(from, to, ease(prog(f, a, b)));

/** Deterministic pseudo-random number in [0, 1). */
export const rnd = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7 + 0.5) * 43758.5453;
  return x - Math.floor(x);
};

/** 1 on every beat, decaying towards 0 until the next one. */
export const beatPulse = (f: number, sharp = 5) =>
  Math.exp(-((((f % BEAT) + BEAT) % BEAT) / BEAT) * sharp);

export const shake = (f: number, amp: number, seed = 0): [number, number] =>
  amp <= 0
    ? [0, 0]
    : [Math.round((rnd(f, seed) - 0.5) * 2 * amp), Math.round((rnd(f, seed + 9) - 0.5) * 2 * amp)];

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix = (c1: string, c2: string, t: number) => {
  const a = hex(c1);
  const b = hex(c2);
  return `#${a.map((v, i) => Math.round(lerp(v, b[i], clamp(t))).toString(16).padStart(2, '0')).join('')}`;
};

/* --------------------------------------------------------- pixel canvas */

export type Spr = {w: number; h: number; layers: Array<{c: string; d: string}>; all: string};
export type Pal = Record<string, string>;

/** A tiny raster canvas; everything in the film is drawn into these. */
export class Pix {
  d: Array<string | null>;

  constructor(
    public w: number,
    public h: number,
  ) {
    this.d = new Array<string | null>(w * h).fill(null);
  }

  get(x: number, y: number) {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x];
  }

  set(x: number, y: number, c: string | null) {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px >= 0 && py >= 0 && px < this.w && py < this.h) {
      this.d[py * this.w + px] = c;
    }
    return this;
  }

  rect(x: number, y: number, w: number, h: number, c: string | null) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        this.set(x + i, y + j, c);
      }
    }
    return this;
  }

  ell(cx: number, cy: number, rx: number, ry: number, c: string | null) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) {
          this.set(x, y, c);
        }
      }
    }
    return this;
  }

  /** Line with a square brush of `t` pixels. */
  line(x0: number, y0: number, x1: number, y1: number, c: string | null, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor((t - 1) / 2);
    for (let i = 0; i <= n; i++) {
      this.rect(Math.round(lerp(x0, x1, i / n)) - o, Math.round(lerp(y0, y1, i / n)) - o, t, t, c);
    }
    return this;
  }

  /** Limb: a line that stays `t` pixels wide across its main direction. */
  limb(x0: number, y0: number, x1: number, y1: number, c: string, t = 2) {
    const steep = Math.abs(y1 - y0) >= Math.abs(x1 - x0);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const o = Math.floor(t / 2);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(lerp(x0, x1, i / n));
      const y = Math.round(lerp(y0, y1, i / n));
      if (steep) {
        this.rect(x - o, y, t, 1, c);
      } else {
        this.rect(x, y - o, 1, t, c);
      }
    }
    return this;
  }

  poly(pts: number[][], c: string | null) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const sy = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if (ay <= sy !== by <= sy) {
          xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
        }
      }
      xs.sort((p, q) => p - q);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) {
          this.set(x, y, c);
        }
      }
    }
    return this;
  }

  /** Stamp ASCII art; '.' and ' ' are transparent. */
  art(x: number, y: number, rows: string[], pal: Pal) {
    rows.forEach((row, j) => {
      [...row].forEach((ch, i) => {
        if (ch !== '.' && ch !== ' ' && pal[ch]) {
          this.set(x + i, y + j, pal[ch]);
        }
      });
    });
    return this;
  }

  /** Recolour every drawn pixel; return null to erase it. */
  map(fn: (c: string, x: number, y: number) => string | null) {
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const c = this.d[y * this.w + x];
        if (c) {
          this.d[y * this.w + x] = fn(c, x, y);
        }
      }
    }
    return this;
  }

  /** Classic sprite outline around everything drawn so far. */
  outline(c: string = INK) {
    const add: number[] = [];
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        if (
          !this.get(x, y) &&
          (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))
        ) {
          add.push(y * this.w + x);
        }
      }
    }
    add.forEach((i) => {
      this.d[i] = c;
    });
    return this;
  }

  spr(): Spr {
    const paths = new Map<string, string>();
    let all = '';
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.d[y * this.w + x];
        if (!c) {
          x++;
          continue;
        }
        let n = 1;
        while (x + n < this.w && this.d[y * this.w + x + n] === c) {
          n++;
        }
        const seg = `M${x} ${y}h${n}v1h${-n}z`;
        paths.set(c, (paths.get(c) ?? '') + seg);
        all += seg;
        x += n;
      }
    }
    return {w: this.w, h: this.h, layers: [...paths].map(([c, d]) => ({c, d})), all};
  }
}

const cache = new Map<string, Spr>();
/** Build a sprite once and reuse it on every frame. */
export const memo = (key: string, build: () => Pix): Spr => {
  let s = cache.get(key);
  if (!s) {
    s = build().spr();
    cache.set(key, s);
  }
  return s;
};

type SProps = {
  s: Spr;
  x: number;
  y: number;
  /** Anchor inside the sprite, 0..1. Default: bottom centre (the feet). */
  ax?: number;
  ay?: number;
  flip?: boolean;
  z?: number;
  zy?: number;
  r?: number;
  o?: number;
  /** Paint the whole sprite in one colour (hit flash, silhouette). */
  tint?: string | false;
};

export const S: FC<SProps> = ({s, x, y, ax = 0.5, ay = 1, flip, z = 1, zy, r = 0, o = 1, tint}) => (
  <g
    opacity={o}
    transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -z : z} ${zy ?? z}) translate(${-ax * s.w} ${-ay * s.h})`}
  >
    {tint ? (
      <path d={s.all} fill={tint} />
    ) : (
      s.layers.map((l) => <path key={l.c} d={l.d} fill={l.c} />)
    )}
  </g>
);

/** Repeat a 480-wide sprite horizontally for parallax scrolling. */
export const Tile: FC<{s: Spr; y: number; scroll: number; o?: number; tint?: string}> = ({
  s,
  y,
  scroll,
  o,
  tint,
}) => {
  const x = -((((scroll % s.w) + s.w) % s.w));
  return (
    <>
      <S s={s} x={Math.round(x)} y={y} ax={0} ay={0} o={o} tint={tint} />
      <S s={s} x={Math.round(x) + s.w} y={y} ax={0} ay={0} o={o} tint={tint} />
    </>
  );
};

/* ------------------------------------------------------------ pixel font */

const FONT: Record<string, string> = {
  A: '.###./#...#/#...#/#####/#...#/#...#/#...#',
  B: '####./#...#/#...#/####./#...#/#...#/####.',
  C: '.###./#...#/#..../#..../#..../#...#/.###.',
  D: '####./#...#/#...#/#...#/#...#/#...#/####.',
  E: '#####/#..../#..../####./#..../#..../#####',
  F: '#####/#..../#..../####./#..../#..../#....',
  G: '.###./#...#/#..../#.###/#...#/#...#/.###.',
  H: '#...#/#...#/#...#/#####/#...#/#...#/#...#',
  I: '###/.#./.#./.#./.#./.#./###',
  J: '..###/...#./...#./...#./...#./#..#./.##..',
  K: '#...#/#..#./#.#../##.../#.#../#..#./#...#',
  L: '#..../#..../#..../#..../#..../#..../#####',
  M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
  N: '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
  O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
  P: '####./#...#/#...#/####./#..../#..../#....',
  Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
  R: '####./#...#/#...#/####./#.#../#..#./#...#',
  S: '.####/#..../#..../.###./....#/....#/####.',
  T: '#####/..#../..#../..#../..#../..#../..#..',
  U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
  W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
  X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '#...#/#...#/.#.#./..#../..#../..#../..#..',
  Z: '#####/....#/...#./..#../.#.../#..../#####',
  '0': '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
  '1': '.#./##./.#./.#./.#./.#./###',
  '2': '.###./#...#/....#/...#./..#../.#.../#####',
  '3': '####./....#/....#/.###./....#/....#/####.',
  '4': '...#./..##./.#.#./#..#./#####/...#./...#.',
  '5': '#####/#..../####./....#/....#/#...#/.###.',
  '6': '.###./#..../#..../####./#...#/#...#/.###.',
  '7': '#####/....#/...#./..#../..#../..#../..#..',
  '8': '.###./#...#/#...#/.###./#...#/#...#/.###.',
  '9': '.###./#...#/#...#/.####/....#/....#/.###.',
  '.': './././././#/#',
  ',': '../../../../.#/.#/#.',
  '!': '#/#/#/#/#/./#',
  '?': '.###./#...#/....#/...#./..#../...../..#..',
  "'": '#/#/././././.',
  '-': '..../..../..../####/..../..../....',
  ':': './#/#/./#/#/.',
  '+': '...../..#../..#../#####/..#../..#../.....',
  '/': '....#/....#/...#./..#../.#.../#..../#....',
  '%': '##..#/##.#./...#./..#../.#.../.#.##/#..##',
  ' ': '.../.../.../.../.../.../...',
  '♥': '.##.##./#######/#######/#######/.#####./..###../...#...',
  '★': '...#.../...#.../#######/.#####./..###../.##.##./.#...#.',
  '→': '......./....#../.....#./#######/.....#./....#../.......',
  '▲': '....#..../...###.../...###.../..#####../..#####../.#######./#########',
  '⌂': '...#.../..###../.#####./#######/.#...#./.#.#.#./.#.#.#.',
  '♪': '..####/..#..#/..#..#/..#..#/.##.##/###.##/.#....',
  '■': '####/####/####/####/####/####/####',
  '□': '####/#..#/#..#/#..#/#..#/#..#/####',
};

const glyphs = new Map<string, {w: number; runs: number[][]}>();
const glyph = (ch: string) => {
  let g = glyphs.get(ch);
  if (!g) {
    const rows = (FONT[ch] ?? FONT['?']).split('/');
    const runs: number[][] = [];
    rows.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        if (row[x] !== '#') {
          x++;
          continue;
        }
        let n = 1;
        while (row[x + n] === '#') {
          n++;
        }
        runs.push([x, y, n]);
        x += n;
      }
    });
    g = {w: rows[0].length, runs};
    glyphs.set(ch, g);
  }
  return g;
};

export const textWidth = (t: string) =>
  [...t].reduce((sum, ch) => sum + glyph(ch).w + 1, 0) - (t.length ? 1 : 0);

const textPath = (t: string) => {
  let d = '';
  let ox = 0;
  for (const ch of t) {
    const g = glyph(ch);
    for (const [x, y, n] of g.runs) {
      d += `M${ox + x} ${y}h${n}v1h${-n}z`;
    }
    ox += g.w + 1;
  }
  return d;
};

type TProps = {
  t: string;
  x: number;
  y: number;
  c?: string;
  z?: number;
  al?: 'l' | 'c' | 'r';
  /** Outline / drop shadow colour. */
  sh?: string | false;
  o?: number;
  r?: number;
};

/** Text in the 5x7 pixel font. */
export const T: FC<TProps> = ({t, x, y, c = '#ffffff', z = 1, al = 'l', sh, o = 1, r = 0}) => {
  const w = textWidth(t);
  const dx = al === 'c' ? -w / 2 : al === 'r' ? -w : 0;
  const d = textPath(t);
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${r}) scale(${z}) translate(${Math.round(dx)} 0)`}>
      {sh ? (
        <>
          {[
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
            [1, 1],
          ].map(([sx, sy]) => (
            <path key={`${sx}${sy}`} d={d} fill={sh} transform={`translate(${sx} ${sy})`} />
          ))}
        </>
      ) : null}
      <path d={d} fill={c} />
    </g>
  );
};

/* -------------------------------------------------------- speech bubbles */

const TONES = {
  light: {fill: '#fffdf5', line: INK, text: INK},
  star: {fill: '#fff3b8', line: '#7a4d12', text: '#6b3d0c'},
  robot: {fill: '#0f2420', line: '#7dffc4', text: '#7dffc4'},
  boss: {fill: '#1c060a', line: '#ff3b4e', text: '#ff7b84'},
  whale: {fill: '#e3ecff', line: '#32407f', text: '#32407f'},
} as const;

type BubbleProps = {
  f: number;
  from: number;
  to: number;
  /** Tip of the tail: point it at the speaker. */
  x: number;
  y: number;
  lines: string[];
  /** 1: bubble grows to the right of the tail, -1: to the left. */
  dir?: 1 | -1;
  tone?: keyof typeof TONES;
  z?: number;
  /** Shout: jagged, shaking bubble. */
  loud?: boolean;
  /** Bubble below the speaker instead of above. */
  below?: boolean;
};

export const Bubble: FC<BubbleProps> = ({
  f,
  from,
  to,
  x,
  y,
  lines,
  dir = 1,
  tone = 'light',
  z = 1,
  loud,
  below,
}) => {
  if (f < from || f >= to) {
    return null;
  }
  const t = TONES[tone];
  const age = f - from;
  const bw = Math.max(...lines.map(textWidth)) + 12;
  const bh = lines.length * 9 + 8;
  const bx = dir === 1 ? -9 : 9 - bw;
  const by = below ? 9 : -7 - bh;
  const tailX = (i: number) => Math.round(lerp(dir * 3 - 3, dir === 1 ? 0 : -1, i / 7));
  const tailW = (i: number) => Math.round(lerp(6, 1, i / 7));
  const mirror = below ? 'scale(1 -1)' : undefined;
  const grow = backOut(prog(age, 0, 7)) * (1 - 0.25 * prog(f, to - 4, to));
  const [jx, jy] = loud ? shake(f, age < 14 ? 1.5 : 0.6, 3) : [0, 0];
  let budget = Math.max(0, Math.floor((age - 3) * 1.4));
  return (
    <g
      opacity={1 - prog(f, to - 4, to)}
      transform={`translate(${x + jx} ${y + jy}) scale(${z * grow})`}
    >
      {/* outline, then fill: a pixel-rounded box with a stepped tail */}
      <path
        fill={t.line}
        d={`M${bx + 2} ${by - 1}h${bw - 4}v1h1v1h1v${bh - 4}h-1v1h-1v1h${-(bw - 4)}v-1h-1v-1h-1v${-(bh - 4)}h1v-1h1z`}
      />
      <g transform={mirror}>
        {Array.from({length: 8}, (_, i) => (
          <rect key={i} x={tailX(i) - 1} y={i - 8} width={tailW(i) + 2} height={1} fill={t.line} />
        ))}
      </g>
      <path
        fill={t.fill}
        d={`M${bx + 2} ${by}h${bw - 4}v1h1v${bh - 4}h-1v1h${-(bw - 4)}v-1h-1v${-(bh - 4)}h1z`}
      />
      <g transform={mirror}>
        {Array.from({length: 8}, (_, i) => (
          <rect key={i} x={tailX(i)} y={i - 9} width={tailW(i)} height={1} fill={t.fill} />
        ))}
      </g>
      {lines.map((line, i) => {
        const shown = line.slice(0, budget);
        budget = Math.max(0, budget - line.length);
        return <T key={i} t={shown} x={bx + 6} y={by + 4 + i * 9} c={t.text} />;
      })}
    </g>
  );
};

/** Comic sound word: POW! ZAP! */
export const Sfx: FC<{f: number; from: number; len?: number; t: string; x: number; y: number; c?: string; z?: number; r?: number}> = ({
  f,
  from,
  len = 16,
  t,
  x,
  y,
  c = '#fff27a',
  z = 2,
  r = -8,
}) => {
  if (f < from || f >= from + len) {
    return null;
  }
  const age = f - from;
  const [jx, jy] = shake(f, age < 6 ? 2 : 0, 5);
  return (
    <T
      t={t}
      x={x + jx}
      y={y + jy - age * 0.4}
      c={c}
      sh={INK}
      al="c"
      z={z * (0.5 + 0.5 * backOut(prog(age, 0, 5)))}
      r={r}
      o={1 - prog(age, len - 4, len)}
    />
  );
};

/* ---------------------------------------------------------------- camera */

type CamProps = {x?: number; y?: number; z?: number; r?: number; children: ReactNode};

/** Looks at world point (x, y); z zooms, r rolls. */
export const Cam: FC<CamProps> = ({x = W / 2, y = H / 2, z = 1, r = 0, children}) => (
  <g transform={`translate(${W / 2} ${H / 2}) rotate(${r}) scale(${z}) translate(${-x} ${-y})`}>
    {children}
  </g>
);

export const R: FC<{x: number; y: number; w: number; h: number; c: string; o?: number}> = ({
  x,
  y,
  w,
  h,
  c,
  o,
}) => <rect x={x} y={y} width={w} height={h} fill={c} opacity={o} />;

/* ---------------------------------------------------------------- screen */

const GLOWS: Array<[string, string]> = [
  ['glowY', '#ffe98a'],
  ['glowR', '#ff3b4e'],
  ['glowC', '#7ff3f0'],
  ['glowW', '#ffffff'],
  ['glowP', '#ff9bd6'],
  ['glowO', '#ffa24a'],
];

/** The pixel canvas: everything inside is drawn in 480 x 270 units. */
export const Screen: FC<{children: ReactNode; bg?: string}> = ({children, bg = '#0b0a1a'}) => (
  <svg
    viewBox={`0 0 ${W} ${H}`}
    width="100%"
    height="100%"
    shapeRendering="crispEdges"
    style={{position: 'absolute', inset: 0, backgroundColor: bg}}
  >
    <defs>
      {GLOWS.map(([id, c]) => (
        <radialGradient key={id} id={id}>
          <stop offset="0%" stopColor={c} stopOpacity={0.9} />
          <stop offset="45%" stopColor={c} stopOpacity={0.3} />
          <stop offset="100%" stopColor={c} stopOpacity={0} />
        </radialGradient>
      ))}
    </defs>
    {children}
  </svg>
);

export const Glow: FC<{x: number; y: number; r: number; c?: 'Y' | 'R' | 'C' | 'W' | 'P' | 'O'; o?: number}> = ({
  x,
  y,
  r,
  c = 'Y',
  o = 1,
}) => (r > 0 && o > 0 ? <circle cx={x} cy={y} r={r} fill={`url(#glow${c})`} opacity={o} /> : null);

/** One camera set-up of the film; `f` counts frames since the cut. */
export type Shot = FC<{f: number}>;
/** A shot and its length in bars. */
export type Cue = [number, Shot];
