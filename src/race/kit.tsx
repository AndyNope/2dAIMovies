import type {FC, ReactNode} from 'react';
import {clamp, hash, noise, outBack, poly, r1, seg, type Pt} from './time';

export const W = 1920;
export const H = 1080;
/** Line colour of the whole film: a dark violet instead of black. */
export const INK = '#33265f';
export const FONT = 'Manrope, "Segoe UI", Arial, sans-serif';

const GLOWS: Record<string, string> = {
  White: '#ffffff',
  Cyan: '#7ff4ff',
  Pink: '#ff8fd8',
  Hot: '#ff3fa4',
  Gold: '#ffd76a',
  Orange: '#ff9a3d',
  Violet: '#b48cff',
  Mint: '#8dffc8',
  Red: '#ff4d5e',
};

/** Gradients shared by every drawing. */
export const Defs: FC = () => (
  <defs>
    {Object.entries(GLOWS).map(([name, c]) => (
      <radialGradient key={name} id={`glow${name}`}>
        <stop offset="0" stopColor={c} stopOpacity="1" />
        <stop offset="0.35" stopColor={c} stopOpacity="0.55" />
        <stop offset="1" stopColor={c} stopOpacity="0" />
      </radialGradient>
    ))}
    <linearGradient id="andyHair" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="250">
      <stop offset="0" stopColor="#dccdfc" />
      <stop offset="0.4" stopColor="#c6aff5" />
      <stop offset="0.8" stopColor="#f0a2dd" />
      <stop offset="1" stopColor="#ff9fd2" />
    </linearGradient>
    <linearGradient id="andyHairBack" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="280">
      <stop offset="0" stopColor="#a995e6" />
      <stop offset="0.45" stopColor="#a688e0" />
      <stop offset="0.85" stopColor="#e184cf" />
      <stop offset="1" stopColor="#f58bc8" />
    </linearGradient>
    <linearGradient id="andyIris" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#2d1b73" />
      <stop offset="0.5" stopColor="#6d45cf" />
      <stop offset="1" stopColor="#d3a8ff" />
    </linearGradient>
    <linearGradient id="flameCyan" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.3" stopColor="#9ff7ff" />
      <stop offset="1" stopColor="#3fa9ff" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="flameWarm" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fffbe0" />
      <stop offset="0.3" stopColor="#ffc24a" />
      <stop offset="1" stopColor="#ff5a3c" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="flameHot" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#ffffff" />
      <stop offset="0.3" stopColor="#ff8fe0" />
      <stop offset="1" stopColor="#b01cff" stopOpacity="0" />
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#d9fbff" stopOpacity="0.95" />
      <stop offset="0.5" stopColor="#8fdcff" stopOpacity="0.7" />
      <stop offset="1" stopColor="#5a8cff" stopOpacity="0.75" />
    </linearGradient>
    <linearGradient id="fadeDown" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#000" stopOpacity="0" />
      <stop offset="1" stopColor="#000" stopOpacity="1" />
    </linearGradient>
  </defs>
);

export const Stage: FC<{children: ReactNode; bg?: string}> = ({children, bg = '#150b30'}) => (
  <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', left: 0, top: 0, backgroundColor: bg}}>
    <Defs />
    {children}
  </svg>
);

/** Transform string: move, then scale, then rotate (degrees). */
export const tf = (x: number, y: number, s = 1, rot = 0, sy?: number) =>
  `translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${r1(rot)})` : ''}${s !== 1 || sy !== undefined ? ` scale(${Math.round(s * 1000) / 1000} ${Math.round((sy ?? s) * 1000) / 1000})` : ''}`;

export const G: FC<{x?: number; y?: number; s?: number; sy?: number; r?: number; o?: number; children: ReactNode}> = ({
  x = 0,
  y = 0,
  s = 1,
  sy,
  r = 0,
  o,
  children,
}) => (
  <g transform={tf(x, y, s, r, sy)} opacity={o}>
    {children}
  </g>
);

/** Camera: (x, y) is the point of the picture that ends up in the middle. */
export const Cam: FC<{x?: number; y?: number; z?: number; rot?: number; children: ReactNode}> = ({x = 960, y = 540, z = 1, rot = 0, children}) => (
  <g transform={`translate(960 540) rotate(${r1(rot)}) scale(${Math.round(z * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})`}>{children}</g>
);

/** Camera shake offset. */
export const shake = (t: number, amp: number, seed = 0): Pt => [noise(t * 34, seed) * amp, noise(t * 31 + 7, seed + 3) * amp];

export const Glow: FC<{x: number; y: number; r: number; c?: keyof typeof GLOWS | string; o?: number; sy?: number}> = ({x, y, r, c = 'White', o = 1, sy = 1}) => (
  <ellipse cx={r1(x)} cy={r1(y)} rx={r1(r)} ry={r1(r * sy)} fill={`url(#glow${c})`} opacity={o} style={{mixBlendMode: 'screen'}} />
);

export const Txt: FC<{
  x: number;
  y: number;
  size: number;
  children: ReactNode;
  fill?: string;
  stroke?: string;
  sw?: number;
  anchor?: 'start' | 'middle' | 'end';
  italic?: boolean;
  weight?: number;
  spacing?: number;
  o?: number;
}> = ({x, y, size, children, fill = '#fff', stroke, sw = 0, anchor = 'middle', italic = false, weight = 800, spacing = 0, o}) => (
  <text
    x={x}
    y={y}
    fontFamily={FONT}
    fontWeight={weight}
    fontSize={size}
    textAnchor={anchor}
    fill={fill}
    stroke={stroke}
    strokeWidth={sw}
    strokeLinejoin="round"
    paintOrder="stroke"
    letterSpacing={spacing}
    opacity={o}
    transform={italic ? `translate(${x} ${y}) skewX(-12) translate(${-x} ${-y})` : undefined}
  >
    {children}
  </text>
);

/**
 * Speech bubble that pops in. `at` is where the bubble sits, `to` where its tail points,
 * `p` the local beat position (it appears at 0 and leaves at `hold`).
 */
export const Say: FC<{
  at: Pt;
  to?: Pt;
  text: string;
  p: number;
  hold?: number;
  size?: number;
  shout?: boolean;
  fill?: string;
  color?: string;
}> = ({at, to, text, p, hold = 99, size = 54, shout = false, fill = '#fff', color = INK}) => {
  if (p < 0 || p > hold) {
    return null;
  }
  const s = outBack(seg(p, 0, 0.45)) * (1 - seg(p, hold - 0.25, hold));
  if (s <= 0.01) {
    return null;
  }
  const lines = text.split('\n');
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.62 + size * 1.5;
  const h = lines.length * size * 1.15 + size * 1.0;
  let tail: ReactNode = null;
  if (to) {
    const dx = to[0] - at[0];
    const dy = to[1] - at[1];
    const d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d;
    const ny = dx / d;
    const base = Math.min(w, h) * 0.2;
    // start the tail inside the bubble so the outline joins cleanly
    const bx = (dx / d) * Math.min(w, h) * 0.32;
    const by = (dy / d) * Math.min(w, h) * 0.32;
    tail = <polygon points={poly([[bx + nx * base, by + ny * base], [dx, dy], [bx - nx * base, by - ny * base]])} />;
  }
  const body = shout ? (
    <polygon
      points={poly(
        Array.from({length: 28}, (_, i): Pt => {
          const a = (i / 28) * Math.PI * 2;
          const k = i % 2 ? 0.5 : 0.62 + 0.08 * hash(i, text.length);
          return [Math.cos(a) * w * k, Math.sin(a) * h * k];
        }),
      )}
    />
  ) : (
    <ellipse rx={w / 2} ry={h / 2} />
  );
  return (
    <g transform={tf(at[0], at[1], s)}>
      <g fill={fill} stroke={color} strokeWidth={9} strokeLinejoin="round">
        {tail}
        {body}
      </g>
      <g fill={fill}>
        {tail}
        {body}
      </g>
      {lines.map((l, i) => (
        <text
          key={i}
          x={0}
          y={(i - (lines.length - 1) / 2) * size * 1.15 + size * 0.35}
          fontFamily={FONT}
          fontWeight={800}
          fontSize={size}
          textAnchor="middle"
          fill={color}
          transform={shout ? 'skewX(-10)' : undefined}
        >
          {l}
        </text>
      ))}
    </g>
  );
};

/** Lines that rush towards one point: the classic anime focus effect. */
export const FocusLines: FC<{
  t: number;
  cx?: number;
  cy?: number;
  n?: number;
  inner?: number;
  color?: string;
  o?: number;
  seed?: number;
  rate?: number;
}> = ({t, cx = 960, cy = 540, n = 70, inner = 420, color = '#fff', o = 0.85, seed = 0, rate = 14}) => {
  const step = Math.floor(t * rate);
  return (
    <g fill={color} opacity={o}>
      {Array.from({length: n}, (_, i) => {
        const a = ((i + hash(i, step + seed) * 0.9) / n) * Math.PI * 2;
        const w = 0.006 + hash(i, step + seed + 5) * 0.02;
        const r0 = inner * (0.85 + hash(i, step + seed + 9) * 0.9);
        const r = 1500;
        return (
          <polygon
            key={i}
            points={poly([
              [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0],
              [cx + Math.cos(a - w) * r, cy + Math.sin(a - w) * r],
              [cx + Math.cos(a + w) * r, cy + Math.sin(a + w) * r],
            ])}
          />
        );
      })}
    </g>
  );
};

/** Horizontal streaks flying past; `dir` 1 lets them run to the left (we move right). */
export const Streaks: FC<{
  t: number;
  n?: number;
  speed?: number;
  color?: string;
  o?: number;
  y0?: number;
  y1?: number;
  len?: number;
  thick?: number;
  seed?: number;
  dir?: number;
}> = ({t, n = 40, speed = 5200, color = '#fff', o = 0.7, y0 = 0, y1 = H, len = 520, thick = 5, seed = 0, dir = 1}) => (
  <g fill={color} opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const sp = speed * (0.55 + hash(i, seed + 1) * 0.9);
      const l = len * (0.4 + hash(i, seed + 2) * 1.2);
      const span = W + l * 2;
      const pos = (((hash(i, seed + 3) * span - t * sp * dir) % span) + span) % span;
      const y = y0 + hash(i, seed + 4) * (y1 - y0);
      const th = thick * (0.35 + hash(i, seed + 5) * 1.1);
      return <rect key={i} x={r1(pos - l)} y={r1(y)} width={r1(l)} height={r1(th)} rx={th / 2} />;
    })}
  </g>
);

/** Full-frame colour, e.g. for flashes and fades. */
export const Wash: FC<{c?: string; o: number}> = ({c = '#fff', o}) => (o > 0.004 ? <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={c} opacity={clamp(o)} /> : null);

/** Black bars that close in for dramatic moments (0 = none, 1 = full bars). */
export const Bars: FC<{k: number; size?: number; c?: string}> = ({k, size = 120, c = '#0b0620'}) =>
  k > 0.003 ? (
    <g fill={c}>
      <rect x={0} y={0} width={W} height={size * k} />
      <rect x={0} y={H - size * k} width={W} height={size * k + 1} />
    </g>
  ) : null;

/** A four-pointed sparkle. */
export const Sparkle: FC<{x: number; y: number; r: number; c?: string; rot?: number; o?: number}> = ({x, y, r, c = '#fff', rot = 0, o = 1}) => (
  <path
    transform={tf(x, y, 1, rot)}
    d={`M0,${-r} Q${r * 0.12},${-r * 0.12} ${r},0 Q${r * 0.12},${r * 0.12} 0,${r} Q${-r * 0.12},${r * 0.12} ${-r},0 Q${-r * 0.12},${-r * 0.12} 0,${-r}Z`}
    fill={c}
    opacity={o}
  />
);
