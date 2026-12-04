import {useId, type FC, type ReactNode} from 'react';
import {Glow, H, INK, W, tf} from './kit';
import {clamp, hash, lerp, noise, out3, poly, r1, type Pt} from './time';

/* ------------------------------------------------------------------ skies */

export const SKY = {
  night: ['#0b0624', '#24115a', '#7a2f9e', '#ff86c4'],
  gum: ['#6aa8ff', '#b9a2ff', '#ffaede', '#ffe3f3'],
  candy: ['#ff86cc', '#ffb3df', '#ffdcc6', '#fff4d8'],
  space: ['#04020f', '#0f0830', '#2a1260', '#5a2390'],
  soda: ['#ffc45a', '#ff9a6a', '#ff6fb0', '#c452c8'],
  dusk: ['#27125f', '#6c2c9c', '#ff7fb2', '#ffd692'],
  dawn: ['#3a2a8c', '#b06ad8', '#ffa9c8', '#fff0c4'],
} as const;

export const Sky: FC<{stops: readonly string[]; y0?: number; y1?: number}> = ({stops, y0 = -300, y1 = H + 300}) => {
  const id = `sky${useId().replace(/:/g, '')}`;
  return (
    <>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1={y0} x2="0" y2={y1}>
        {stops.map((c, i) => (
          <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />
        ))}
      </linearGradient>
      <rect x={-1200} y={y0 - 600} width={W + 2400} height={y1 - y0 + 1200} fill={`url(#${id})`} />
    </>
  );
};

export const Stars: FC<{t: number; n?: number; seed?: number; dx?: number; dy?: number; o?: number; y1?: number}> = ({t, n = 140, seed = 0, dx = 0, dy = 0, o = 1, y1 = H}) => (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const depth = 0.3 + hash(i, seed + 2) * 0.7;
      const x = ((((hash(i, seed) * (W + 400) + dx * depth) % (W + 400)) + W + 400) % (W + 400)) - 200;
      const y = ((((hash(i, seed + 1) * (y1 + 200) + dy * depth) % (y1 + 200)) + y1 + 200) % (y1 + 200)) - 100;
      const r = 1.2 + hash(i, seed + 3) * 2.6;
      const tw = 0.55 + 0.45 * Math.sin(t * (2 + hash(i, seed + 4) * 5) + i);
      return <circle key={i} cx={r1(x)} cy={r1(y)} r={r1(r)} fill={i % 7 === 0 ? '#ffd9f4' : i % 5 === 0 ? '#bff6ff' : '#fff'} opacity={r1(tw)} />;
    })}
  </g>
);

/** The bubblegum planet with its ring. Radius 1 = 300 units. */
export const GumPlanet: FC<{x: number; y: number; s?: number; t?: number; ring?: boolean; rot?: number}> = ({x, y, s = 1, t = 0, ring = true, rot = -16}) => {
  const id = `pl${useId().replace(/:/g, '')}`;
  return (
    <g transform={tf(x, y, s, rot)}>
      <Glow x={0} y={0} r={470} c="Pink" o={0.5} />
      {ring ? <ellipse rx={520} ry={96} fill="none" stroke="#fff0c8" strokeWidth={34} opacity={0.9} /> : null}
      <clipPath id={id}>
        <circle r={300} />
      </clipPath>
      <circle r={300} fill="#ff9bd6" />
      <g clipPath={`url(#${id})`}>
        {[-210, -110, 0, 110, 200].map((yy, i) => (
          <path
            key={i}
            d={`M-320,${yy} C-160,${yy - 50 + 20 * Math.sin(t * 0.4 + i)} 160,${yy + 50} 320,${yy} L320,${yy + 46} C160,${yy + 96} -160,${yy - 4} -320,${yy + 46}Z`}
            fill={i % 2 ? '#ffc4e8' : '#f277c0'}
            opacity={0.85}
          />
        ))}
        <circle cx={-90} cy={-110} r={120} fill="#fff" opacity={0.16} />
        <circle cx={140} cy={130} r={330} fill="none" stroke="#b9409a" strokeWidth={150} opacity={0.3} />
      </g>
      <circle r={300} fill="none" stroke={INK} strokeWidth={5} opacity={0.5} />
      {ring ? <path d="M-520,0 A520,96 0 0 0 520,0" fill="none" stroke="#fff0c8" strokeWidth={34} /> : null}
      {ring ? <path d="M-520,0 A520,96 0 0 0 520,0" fill="none" stroke="#ffb8e2" strokeWidth={8} transform="translate(0 -6)" /> : null}
    </g>
  );
};

/** One cotton-candy cloud; about 400 wide at s = 1. */
export const Cloud: FC<{x: number; y: number; s?: number; c?: string; sh?: string; seed?: number; o?: number}> = ({x, y, s = 1, c = '#ffd5ee', sh = '#f7a8d8', seed = 0, o}) => (
  <g transform={tf(x, y, s)} opacity={o}>
    <g fill={sh}>
      <ellipse cx={0} cy={22} rx={205} ry={46} />
    </g>
    <g fill={c}>
      {Array.from({length: 6}, (_, i) => (
        <circle key={i} cx={-150 + i * 60} cy={-10 - 44 * Math.sin((i / 5) * Math.PI) - hash(i, seed) * 22} r={52 + hash(i, seed + 1) * 26} />
      ))}
      <ellipse cx={0} cy={8} rx={200} ry={40} />
    </g>
  </g>
);

/** A rolling sea of clouds along the bottom; `scroll` moves it sideways. */
export const CloudSea: FC<{y: number; scroll?: number; c?: string; sh?: string; seed?: number; size?: number; h?: number}> = ({y, scroll = 0, c = '#ffd5ee', sh, seed = 0, size = 110, h = 500}) => {
  const step = size * 1.1;
  const n = Math.ceil((W + 600) / step) + 2;
  const first = Math.floor(scroll / step);
  return (
    <g>
      {sh
        ? Array.from({length: n}, (_, k) => {
            const i = first + k;
            return <circle key={i} cx={r1(i * step - scroll - 300 + step * 0.5)} cy={r1(y + 26 - hash(i, seed + 5) * size * 0.3)} r={r1(size * (0.8 + hash(i, seed + 6) * 0.5))} fill={sh} />;
          })
        : null}
      <rect x={-300} y={y + 10} width={W + 600} height={h} fill={c} />
      {Array.from({length: n}, (_, k) => {
        const i = first + k;
        return <circle key={i} cx={r1(i * step - scroll - 300)} cy={r1(y - hash(i, seed) * size * 0.35)} r={r1(size * (0.75 + hash(i, seed + 1) * 0.55))} fill={c} />;
      })}
    </g>
  );
};

/** City skyline for the night scenes. */
export const Skyline: FC<{y: number; seed?: number; c?: string; lit?: string; scroll?: number; scale?: number; t?: number}> = ({y, seed = 0, c = '#1d1147', lit = '#ffd27a', scroll = 0, scale = 1, t = 0}) => {
  const out: ReactNode[] = [];
  let x = -400 - (scroll % 2600);
  let i = 0;
  while (x < W + 400) {
    const w = (90 + hash(i, seed) * 150) * scale;
    const h = (160 + hash(i, seed + 1) * 520) * scale;
    const round = hash(i, seed + 2) > 0.6;
    out.push(
      <g key={i}>
        <path d={round ? `M${r1(x)},${y} L${r1(x)},${r1(y - h + w / 2)} A${r1(w / 2)},${r1(w / 2)} 0 0 1 ${r1(x + w)},${r1(y - h + w / 2)} L${r1(x + w)},${y}Z` : `M${r1(x)},${y} L${r1(x)},${r1(y - h)} L${r1(x + w)},${r1(y - h)} L${r1(x + w)},${y}Z`} fill={c} />
        {Array.from({length: Math.floor(h / (46 * scale))}, (_, r) =>
          Array.from({length: Math.max(1, Math.floor(w / (40 * scale)))}, (_, col) =>
            hash(i * 31 + r * 7 + col, seed + 3) > 0.55 ? (
              <rect
                key={`${r}-${col}`}
                x={r1(x + 12 * scale + col * 38 * scale)}
                y={r1(y - h + (round ? w / 2 : 20 * scale) + r * 46 * scale)}
                width={r1(16 * scale)}
                height={r1(22 * scale)}
                rx={3}
                fill={hash(i + r + col, seed + 8) > 0.75 ? '#7ff4ff' : lit}
                opacity={0.55 + 0.4 * hash(i * 13 + r + col + Math.floor(t * 0.7 + hash(i + r, 2) * 3), seed + 4)}
              />
            ) : null,
          ),
        )}
      </g>,
    );
    x += w + (10 + hash(i, seed + 5) * 60) * scale;
    i++;
  }
  return <g>{out}</g>;
};

/** Striped candy pillar, standing on (0, 0). */
export const Spire: FC<{h: number; w: number; a?: string; b?: string; lean?: number; top?: 'ball' | 'point' | 'swirl'}> = ({h, w, a = '#ff6fb5', b = '#fff5fb', lean = 0, top = 'ball'}) => {
  const n = Math.max(4, Math.round(h / (w * 0.55)));
  const wAt = (u: number) => w * (1 - 0.45 * u);
  return (
    <g transform={`rotate(${lean})`}>
      <path d={`M${-w / 2},0 L${-wAt(1) / 2},${-h} L${wAt(1) / 2},${-h} L${w / 2},0Z`} fill={b} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({length: n}, (_, i) => {
        if (i % 2) {
          return null;
        }
        const u0 = i / n;
        const u1 = (i + 1) / n;
        const sl = h / n / 2;
        return (
          <polygon
            key={i}
            points={poly([
              [-wAt(u0) / 2, -u0 * h],
              [wAt(u0) / 2, -u0 * h - sl],
              [wAt(u1) / 2, -u1 * h - sl],
              [-wAt(u1) / 2, -u1 * h],
            ])}
            fill={a}
          />
        );
      })}
      <path d={`M${w * 0.12},0 L${wAt(1) * 0.12},${-h} L${wAt(1) / 2},${-h} L${w / 2},0Z`} fill={INK} opacity={0.14} />
      <path d={`M${-w / 2},0 L${-wAt(1) / 2},${-h} L${wAt(1) / 2},${-h} L${w / 2},0Z`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {top === 'ball' ? (
        <>
          <circle cx={0} cy={-h - wAt(1) * 0.7} r={wAt(1) * 1.05} fill={a} stroke={INK} strokeWidth={5} />
          <circle cx={-wAt(1) * 0.35} cy={-h - wAt(1) * 1.05} r={wAt(1) * 0.28} fill="#fff" opacity={0.7} />
        </>
      ) : top === 'swirl' ? (
        <g transform={`translate(0 ${-h - wAt(1) * 1.6})`}>
          <circle r={wAt(1) * 2.1} fill={b} stroke={INK} strokeWidth={5} />
          <path d={`M0,0 m${-wAt(1) * 1.5},0 a${wAt(1) * 1.5},${wAt(1) * 1.5} 0 1 1 ${wAt(1) * 1.5},${wAt(1) * 1.5} a${wAt(1) * 0.9},${wAt(1) * 0.9} 0 1 1 ${-wAt(1) * 0.9},${-wAt(1) * 0.9}`} fill="none" stroke={a} strokeWidth={wAt(1) * 0.5} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};

/** Floating island with pink frosting; about 500 wide. */
export const Island: FC<{x: number; y: number; s?: number; seed?: number; top?: ReactNode}> = ({x, y, s = 1, seed = 0, top}) => (
  <g transform={tf(x, y, s)}>
    <path d="M-250,0 L250,0 C230,90 150,150 90,210 L40,300 L-10,220 C-90,170 -210,110 -250,0Z" fill="#b877d8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M40,300 L90,210 C150,150 230,90 250,0 L120,0 C120,100 80,200 40,300Z" fill="#8f55b8" />
    {top}
    <path
      d={`M-262,-6 C-262,-40 262,-40 262,-6 C262,30 236,${40 + hash(1, seed) * 40} 210,20 C190,${70 + hash(2, seed) * 40} 150,70 130,24 C100,${50 + hash(3, seed) * 60} 40,60 20,22 C-20,${70 + hash(4, seed) * 50} -80,60 -100,22 C-130,${50 + hash(5, seed) * 50} -180,60 -200,20 C-230,44 -262,26 -262,-6Z`}
      fill="#ff8fd0"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path d="M-230,-18 C-150,-34 150,-34 230,-18" fill="none" stroke="#ffc9ea" strokeWidth={9} strokeLinecap="round" />
  </g>
);

/* ---------------------------------------------------------------- objects */

/** A bubble of gum; radius 100 at s = 1. */
export const GumBubble: FC<{s?: number; c?: string; o?: number; wob?: number}> = ({s = 1, c = '#ff8fd2', o = 0.55, wob = 0}) => (
  <g transform={`scale(${r1(s * (1 + wob * 0.06))} ${r1(s * (1 - wob * 0.06))})`}>
    <circle r={100} fill={c} opacity={o} />
    <circle r={100} fill="none" stroke="#ffd3ef" strokeWidth={7} />
    <circle r={100} fill="none" stroke={INK} strokeWidth={3} opacity={0.35} />
    <path d="M-70,-28 C-62,-62 -34,-80 -6,-82" fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" opacity={0.9} />
    <circle cx={-74} cy={2} r={8} fill="#fff" opacity={0.9} />
    <path d="M30,74 C52,66 70,48 78,26" fill="none" stroke="#ffe3f5" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
  </g>
);

export type CandyKind = 'donut' | 'ball' | 'wrap' | 'rock' | 'lolly' | 'mallow';

/** Space candy; about 200 across. */
export const Candy: FC<{kind: CandyKind; seed?: number; rot?: number}> = ({kind, seed = 0, rot = 0}) => {
  const line = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const};
  const pal = [
    ['#ff6fb5', '#ffd0ea'],
    ['#5fd8ff', '#d8f8ff'],
    ['#ffd24f', '#fff3b8'],
    ['#9d7bff', '#e0d4ff'],
    ['#6fe09a', '#d4ffe2'],
  ][Math.floor(hash(seed, 3) * 5)];
  let el: ReactNode;
  switch (kind) {
    case 'donut':
      el = (
        <>
          <path d="M-100,0 A100,100 0 1 0 100,0 A100,100 0 1 0 -100,0 M-34,0 A34,34 0 1 1 34,0 A34,34 0 1 1 -34,0Z" fill="#e8b06a" fillRule="evenodd" {...line} />
          <path d="M-84,-8 C-84,-60 -44,-88 0,-88 C44,-88 84,-60 84,-8 C70,14 62,-6 48,6 C40,-10 44,-40 0,-44 C-44,-40 -40,-10 -48,6 C-62,-6 -70,14 -84,-8Z" fill={pal[0]} {...line} strokeWidth={5} />
          {Array.from({length: 9}, (_, i) => {
            const a = Math.PI + (i / 8) * Math.PI;
            return <rect key={i} x={-9} y={-3.5} width={18} height={7} rx={3.5} fill={['#fff', '#7ff4ff', '#ffe27a'][i % 3]} transform={`translate(${r1(Math.cos(a) * 64)} ${r1(Math.sin(a) * 60 - 4)}) rotate(${i * 47})`} />;
          })}
        </>
      );
      break;
    case 'ball':
      el = (
        <>
          <circle r={96} fill={pal[1]} {...line} />
          <path d="M-90,-34 C-30,-70 30,-70 90,-34 L96,0 C30,-36 -30,-36 -96,0Z M-92,30 C-30,-6 30,-6 92,30 L78,58 C30,30 -30,30 -78,58Z" fill={pal[0]} />
          <circle r={96} fill="none" {...line} />
          <ellipse cx={-36} cy={-52} rx={26} ry={13} fill="#fff" opacity={0.75} transform="rotate(-28 -36 -52)" />
        </>
      );
      break;
    case 'wrap':
      el = (
        <>
          <path d="M-70,0 L-150,-56 L-134,0 L-150,56Z M70,0 L150,-56 L134,0 L150,56Z" fill={pal[1]} {...line} />
          <ellipse rx={84} ry={60} fill={pal[0]} {...line} />
          <path d="M-40,-52 C-10,-20 -10,20 -40,52 M10,-58 C40,-20 40,20 10,58" fill="none" stroke={pal[1]} strokeWidth={13} />
          <ellipse rx={84} ry={60} fill="none" {...line} />
        </>
      );
      break;
    case 'lolly':
      el = (
        <>
          <path d="M0,60 L0,190" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M0,60 L0,190" stroke="#fff5e0" strokeWidth={12} strokeLinecap="round" />
          <circle r={92} fill={pal[1]} {...line} />
          <path d="M0,0 m-62,0 a62,62 0 1 1 62,62 a38,38 0 1 1 -38,-38 a16,16 0 1 1 16,16" fill="none" stroke={pal[0]} strokeWidth={20} strokeLinecap="round" />
          <circle r={92} fill="none" {...line} />
        </>
      );
      break;
    case 'mallow':
      el = (
        <>
          <path d="M-90,-50 Q-96,-76 -70,-80 L70,-80 Q96,-76 90,-50 L90,50 Q96,76 70,80 L-70,80 Q-96,76 -90,50Z" fill="#fff8fc" {...line} />
          <path d="M30,-80 L70,-80 Q96,-76 90,-50 L90,50 Q96,76 70,80 L30,80 C60,40 60,-40 30,-80Z" fill="#f3d5e8" />
          <path d="M-90,-50 Q-96,-76 -70,-80 L70,-80 Q96,-76 90,-50 L90,50 Q96,76 70,80 L-70,80 Q-96,76 -90,50Z" fill="none" {...line} />
        </>
      );
      break;
    default:
      el = (
        <>
          <path d="M-20,-100 L50,-70 L98,-10 L70,66 L0,100 L-70,70 L-100,0 L-70,-64Z" fill={pal[0]} {...line} />
          <path d="M-20,-100 L50,-70 L10,-20 L-40,-30Z M98,-10 L70,66 L20,30 L10,-20 L50,-70Z" fill={pal[1]} opacity={0.75} />
          <path d="M-20,-100 L50,-70 L98,-10 L70,66 L0,100 L-70,70 L-100,0 L-70,-64Z M-40,-30 L10,-20 L20,30 L0,100 M-100,0 L-40,-30 M20,30 L70,66" fill="none" {...line} strokeWidth={4.5} />
        </>
      );
  }
  return <g transform={`rotate(${r1(rot)})`}>{el}</g>;
};

/** A burst: flash, ring and flying bits. k runs 0 → 1. */
export const Burst: FC<{x: number; y: number; k: number; r?: number; c?: string; c2?: string; n?: number; seed?: number}> = ({x, y, k, r = 200, c = '#ffd76a', c2 = '#fff', n = 14, seed = 0}) => {
  if (k <= 0 || k >= 1) {
    return null;
  }
  const e = out3(k);
  return (
    <g transform={tf(x, y)}>
      <circle r={r1(r * 0.55 * (1 - k * 0.5))} fill={c2} opacity={r1((1 - k) * (1 - k))} />
      <circle r={r1(r * e)} fill="none" stroke={c} strokeWidth={r1(r * 0.16 * (1 - k))} opacity={r1(1 - k)} />
      {Array.from({length: n}, (_, i) => {
        const a = (i / n) * Math.PI * 2 + hash(i, seed) * 0.5;
        const d0 = r * (0.3 + 0.9 * e) * (0.7 + hash(i, seed + 1) * 0.6);
        const len = r * 0.34 * (1 - k);
        return <path key={i} d={`M${r1(Math.cos(a) * d0)},${r1(Math.sin(a) * d0)} L${r1(Math.cos(a) * (d0 + len))},${r1(Math.sin(a) * (d0 + len))}`} stroke={i % 2 ? c : c2} strokeWidth={r1(r * 0.07 * (1 - k * 0.6))} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Sticky splash of gum that pops outwards and then hangs. k runs 0 → 1. */
export const GumSplat: FC<{x: number; y: number; k: number; r?: number; seed?: number; c?: string}> = ({x, y, k, r = 160, seed = 0, c = '#ff7fc6'}) => {
  if (k <= 0) {
    return null;
  }
  const e = out3(clamp(k * 2.2));
  const pts: Pt[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rr = r * e * (i % 2 ? 0.55 : 0.9 + hash(i, seed) * 0.5);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr + (i % 2 ? 0 : Math.max(0, Math.sin(a)) * r * 0.5 * clamp(k * 1.2 - 0.3))]);
  }
  return (
    <g transform={tf(x, y)}>
      <polygon points={poly(pts)} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={r1(-r * 0.25 * e)} cy={r1(-r * 0.25 * e)} rx={r1(r * 0.22 * e)} ry={r1(r * 0.12 * e)} fill="#ffd0ec" transform="rotate(-30)" />
    </g>
  );
};

export const Confetti: FC<{t: number; n?: number; seed?: number; k?: number}> = ({t, n = 90, seed = 0, k = 1}) => (
  <g opacity={k}>
    {Array.from({length: n}, (_, i) => {
      const sp = 220 + hash(i, seed) * 360;
      const y = ((hash(i, seed + 1) * (H + 200) + t * sp) % (H + 200)) - 100;
      const x = hash(i, seed + 2) * W + 70 * Math.sin(t * (1 + hash(i, seed + 3) * 2) + i);
      const c = ['#ff6fb5', '#7ff4ff', '#ffd76a', '#b48cff', '#8dffc8', '#fff'][i % 6];
      return <rect key={i} x={-9} y={-5} width={18} height={10} fill={c} transform={`translate(${r1(x)} ${r1(y)}) rotate(${r1(t * (200 + hash(i, seed + 4) * 500) + i * 40)}) scale(1 ${r1(Math.cos(t * 6 + i))})`} />;
    })}
  </g>
);

/** Firework that goes off at k = 0 and fades by k = 1. */
export const Firework: FC<{x: number; y: number; k: number; r?: number; c?: string; seed?: number}> = ({x, y, k, r = 260, c = '#ff8fd8', seed = 0}) => {
  if (k <= 0 || k >= 1) {
    return null;
  }
  const e = out3(k);
  return (
    <g transform={tf(x, y)} opacity={r1(1 - k * k)}>
      <Glow x={0} y={0} r={r * 0.9 * (1 - k)} c="White" o={0.8} />
      {Array.from({length: 22}, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + hash(i, seed) * 0.2;
        const d = r * e * (0.75 + hash(i, seed + 1) * 0.35);
        const fall = k * k * 90;
        return (
          <g key={i}>
            <path d={`M${r1(Math.cos(a) * d * 0.72)},${r1(Math.sin(a) * d * 0.72 + fall * 0.6)} L${r1(Math.cos(a) * d)},${r1(Math.sin(a) * d + fall)}`} stroke={i % 3 ? c : '#fff'} strokeWidth={6} strokeLinecap="round" />
            <circle cx={r1(Math.cos(a) * d)} cy={r1(Math.sin(a) * d + fall)} r={6} fill="#fff" />
          </g>
        );
      })}
    </g>
  );
};

/** A crowd on a stand: rows of bobbing heads. */
export const Crowd: FC<{x: number; y: number; w: number; rows?: number; t: number; seed?: number; cheer?: number; size?: number}> = ({x, y, w, rows = 4, t, seed = 0, cheer = 0.4, size = 26}) => (
  <g>
    {Array.from({length: rows}, (_, r) =>
      Array.from({length: Math.floor(w / (size * 1.5))}, (_, i) => {
        const id = r * 97 + i;
        const bob = Math.abs(Math.sin(t * (5 + hash(id, seed) * 4) + id)) * size * 0.9 * cheer;
        const c = ['#ff8fd0', '#7ff4ff', '#ffd76a', '#b48cff', '#8dffc8', '#ff9a4a', '#f4f6ff'][Math.floor(hash(id, seed + 1) * 7)];
        const px = x + i * size * 1.5 + (r % 2) * size * 0.75;
        const py = y + r * size * 1.25 - bob;
        return (
          <g key={id}>
            <path d={`M${r1(px - size * 0.6)},${r1(py + size * 1.5)} Q${r1(px)},${r1(py + size * 0.3)} ${r1(px + size * 0.6)},${r1(py + size * 1.5)}Z`} fill={c} opacity={0.85} />
            <circle cx={r1(px)} cy={r1(py)} r={r1(size * 0.5)} fill={c} stroke={INK} strokeWidth={2.5} />
          </g>
        );
      }),
    )}
  </g>
);

/** Chequered flag pattern in a rectangle. */
export const Checker: FC<{x: number; y: number; w: number; h: number; cell?: number; a?: string; b?: string}> = ({x, y, w, h, cell = 40, a = '#fff', b = '#231942'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={a} />
    {Array.from({length: Math.ceil(h / cell)}, (_, r) =>
      Array.from({length: Math.ceil(w / cell)}, (_, c) => ((r + c) % 2 ? <rect key={`${r}-${c}`} x={x + c * cell} y={y + r * cell} width={Math.min(cell, w - c * cell)} height={Math.min(cell, h - r * cell)} fill={b} /> : null)),
    )}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={6} />
  </g>
);

/* ---------------------------------------------------- chase-camera scene */

export type Item3 = {x: number; y: number; z: number; el: ReactNode; key: string | number; solid?: boolean};

export type View3 = {
  camX?: number;
  camY?: number;
  /** Focal length in pixels. */
  f?: number;
  horizon?: number;
  cx?: number;
  near?: number;
  far?: number;
  /** Sideways bend of the course at depth z. */
  curve?: (z: number) => number;
  /** Vertical bend of the course at depth z. */
  hill?: (z: number) => number;
};

export const project = (x: number, y: number, z: number, v: View3): [number, number, number] => {
  const f = v.f ?? 820;
  const s = f / Math.max(1, z);
  const sx = (v.cx ?? 960) + (x - (v.camX ?? 0) + (v.curve ? v.curve(z) : 0)) * s;
  const sy = (v.horizon ?? 500) + (y - (v.camY ?? 0) + (v.hill ? v.hill(z) : 0)) * s;
  return [sx, sy, s];
};

/** Things in depth, drawn far to near and scaled by distance. */
export const Scene3D: FC<{items: Item3[]; v: View3}> = ({items, v}) => {
  const near = v.near ?? 140;
  const far = v.far ?? 7000;
  const sorted = items.filter((i) => i.z > near * 0.55 && i.z < far).sort((a, b) => b.z - a.z);
  return (
    <g>
      {sorted.map((it) => {
        const [sx, sy, s] = project(it.x, it.y, it.z, v);
        if (sx < -900 || sx > W + 900 || sy < -900 || sy > H + 900) {
          return null;
        }
        const o = clamp((far - it.z) / (far * 0.22)) * (it.solid ? 1 : clamp((it.z - near * 0.55) / (near * 0.6)));
        if (o <= 0.01) {
          return null;
        }
        return (
          <g key={it.key} transform={tf(sx, sy, s)} opacity={o < 0.995 ? r1(o * 10) / 10 : undefined}>
            {it.el}
          </g>
        );
      })}
    </g>
  );
};

/**
 * Endless field of things rushing at the camera. `dist` is how far we have flown;
 * each thing gets a new identity every time it wraps around.
 */
export const field = (
  n: number,
  seed: number,
  span: number,
  dist: number,
  make: (id: number, i: number, z: number) => {x: number; y: number; el: ReactNode} | null,
  near = 100,
): Item3[] => {
  const out: Item3[] = [];
  for (let i = 0; i < n; i++) {
    const z0 = ((i + hash(i, seed) * 0.7) / n) * span;
    const rel = z0 - dist;
    const lap = Math.floor(rel / span);
    const z = rel - lap * span + near;
    const id = i - lap * n;
    const m = make(id, i, z);
    if (m) {
      out.push({x: m.x, y: m.y, z, el: m.el, key: `${seed}-${id}`});
    }
  }
  return out;
};

/** Glowing race lane on the "ground" plane y. */
export const Lane3D: FC<{v: View3; dist: number; y: number; width?: number; segLen?: number; a?: string; b?: string; edge?: string; far?: number; o?: number}> = ({
  v,
  dist,
  y,
  width = 900,
  segLen = 260,
  a = '#ff9fdc',
  b = '#ffc4ea',
  edge = '#fff',
  far = 6200,
  o = 1,
}) => {
  const near = 150;
  const out: ReactNode[] = [];
  const first = Math.floor(dist / segLen);
  const count = Math.ceil(far / segLen) + 1;
  for (let k = count; k >= 0; k--) {
    const idx = first + k;
    const z0 = Math.max(near, idx * segLen - dist);
    const z1 = Math.max(near, (idx + 1) * segLen - dist);
    if (z1 <= near || z0 >= far) {
      continue;
    }
    const [l0x, l0y] = project(-width / 2, y, z0, v);
    const [r0x] = project(width / 2, y, z0, v);
    const [l1x, l1y] = project(-width / 2, y, z1, v);
    const [r1x] = project(width / 2, y, z1, v);
    const fade = clamp((far - z0) / (far * 0.35));
    out.push(
      <g key={idx} opacity={r1(fade * o)}>
        <polygon points={poly([[l0x, l0y], [r0x, l0y], [r1x, l1y], [l1x, l1y]])} fill={idx % 2 ? a : b} />
        <polygon points={poly([[l0x, l0y], [lerp(l0x, r0x, 0.035), l0y], [lerp(l1x, r1x, 0.035), l1y], [l1x, l1y]])} fill={edge} />
        <polygon points={poly([[r0x, l0y], [lerp(r0x, l0x, 0.035), l0y], [lerp(r1x, l1x, 0.035), l1y], [r1x, l1y]])} fill={edge} />
        {idx % 2 ? <polygon points={poly([[lerp(l0x, r0x, 0.49), l0y], [lerp(l0x, r0x, 0.51), l0y], [lerp(l1x, r1x, 0.51), l1y], [lerp(l1x, r1x, 0.49), l1y]])} fill={edge} opacity={0.8} /> : null}
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** A gate to fly through; about 900 wide. */
export const Gate: FC<{c?: string; c2?: string; t?: number; label?: string}> = ({c = '#7ff4ff', c2 = '#fff', t = 0}) => (
  <g>
    <circle r={470} fill="none" stroke={INK} strokeWidth={62} opacity={0.5} />
    <circle r={470} fill="none" stroke={c} strokeWidth={46} />
    <circle r={470} fill="none" stroke={c2} strokeWidth={14} strokeDasharray="60 86" strokeDashoffset={r1(t * 400)} />
  </g>
);

/** Soda geyser column standing on (0, 0); k is its height 0…1. */
export const Geyser: FC<{k: number; t: number; h?: number; w?: number; c?: string; c2?: string; seed?: number}> = ({k, t, h = 900, w = 150, c = '#ffb04a', c2 = '#fff3c8', seed = 0}) => {
  if (k < 0.02) {
    return (
      <g>
        <ellipse cx={0} cy={0} rx={w * 0.8} ry={w * 0.22} fill="#b5522e" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-4} rx={w * 0.5} ry={w * 0.12} fill={c2} opacity={0.6 + 0.4 * Math.sin(t * 20 + seed)} />
      </g>
    );
  }
  const hh = h * k;
  const pts: Pt[] = [];
  const back: Pt[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    const ww = (w / 2) * (0.75 + 0.5 * u * u) * (1 + 0.14 * noise(t * 9 + i * 1.7, seed));
    pts.push([-ww, -u * hh]);
    back.push([ww, -u * hh]);
  }
  return (
    <g>
      <ellipse cx={0} cy={0} rx={w * 0.8} ry={w * 0.22} fill="#b5522e" stroke={INK} strokeWidth={5} />
      <polygon points={poly([...pts, ...back.reverse()])} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={poly([[-w * 0.12, 0], [-w * 0.2, -hh], [w * 0.1, -hh], [w * 0.14, 0]])} fill={c2} opacity={0.7} />
      {Array.from({length: 10}, (_, i) => {
        const life = (((t * 1.7 + hash(i, seed)) % 1) + 1) % 1;
        const a = hash(i, seed + 1) * Math.PI;
        return <circle key={i} cx={r1(Math.cos(a) * w * (0.6 + life * 1.6))} cy={r1(-hh - Math.sin(a) * w * life * 1.4 + life * life * w * 1.5)} r={r1(w * 0.16 * (1 - life * 0.6))} fill={i % 2 ? c2 : c} stroke={INK} strokeWidth={3} />;
      })}
      {Array.from({length: 7}, (_, i) => {
        const life = (((t * 2.2 + hash(i, seed + 4)) % 1) + 1) % 1;
        return <circle key={i} cx={r1((hash(i, seed + 5) - 0.5) * w * 0.7)} cy={r1(-life * hh)} r={r1(8 + hash(i, seed + 6) * 10)} fill="#fff" opacity={0.7} />;
      })}
    </g>
  );
};

/** Vignette and a soft bloom, laid over a finished picture. */
export const Vignette: FC<{o?: number}> = ({o = 0.4}) => {
  const id = `vg${useId().replace(/:/g, '')}`;
  return (
    <>
      <radialGradient id={id} cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.55" stopColor="#12062e" stopOpacity="0" />
        <stop offset="1" stopColor="#12062e" stopOpacity={o} />
      </radialGradient>
      <rect x={0} y={0} width={W} height={H} fill={`url(#${id})`} />
    </>
  );
};

