import {useId, type FC, type ReactNode} from 'react';
import {AndyBust, type Bust} from './andy';
import {Bolt, type BoltP} from './cast';
import {FocusLines, Glow, H, INK, Streaks, Txt, W, tf} from './kit';
import {clamp, hash, lerp, outBack, outSpring, poly, r1, seg} from './time';
import {Candy, Cloud, CloudSea, GumPlanet, Island, SKY, Sky, Skyline, Spire, Stars, type CandyKind} from './world';

export type Zone = 'night' | 'gum' | 'space' | 'soda' | 'dusk';

/** Repeats something along x with parallax; `make` gets a stable id and the x position. */
export const rep = (scroll: number, spacing: number, make: (id: number, x: number) => ReactNode, pad = 600) => {
  const first = Math.floor((scroll - pad) / spacing);
  const n = Math.ceil((W + pad * 2) / spacing) + 1;
  return Array.from({length: n}, (_, k) => {
    const id = first + k;
    return <g key={id}>{make(id, id * spacing - scroll)}</g>;
  });
};

const CANDIES: CandyKind[] = ['donut', 'ball', 'wrap', 'rock', 'lolly', 'mallow'];

/** The world behind a side view. `scroll` is how far we have travelled, in pixels of the nearest layer. */
export const Backdrop: FC<{zone: Zone; scroll: number; t: number; ground?: boolean}> = ({zone, scroll, t, ground = true}) => {
  switch (zone) {
    case 'night':
      return (
        <>
          <Sky stops={SKY.night} />
          <Stars t={t} dx={-scroll * 0.01} />
          <GumPlanet x={1480 - scroll * 0.01} y={250} s={0.62} t={t} />
          <Skyline y={820} seed={2} c="#2c1870" lit="#ff9fdc" scroll={scroll * 0.15} scale={0.7} t={t} />
          <Skyline y={H} seed={5} scroll={scroll * 0.4} t={t} />
        </>
      );
    case 'space':
      return (
        <>
          <Sky stops={SKY.space} />
          <Stars t={t} n={220} dx={-scroll * 0.03} />
          <Glow x={500 - scroll * 0.01} y={300} r={700} c="Violet" o={0.35} />
          <GumPlanet x={1500 - scroll * 0.015} y={880} s={1.5} t={t} />
          {rep(scroll * 0.12, 520, (id, x) => (
            <g transform={tf(x, 160 + hash(id, 1) * 700, 0.28 + hash(id, 2) * 0.2, id * 40 + t * 20)} opacity={0.55}>
              <Candy kind={CANDIES[id & 3]} seed={id} />
            </g>
          ))}
          {rep(scroll * 0.35, 760, (id, x) => (
            <g transform={tf(x, 120 + hash(id, 3) * 820, 0.5 + hash(id, 4) * 0.35, id * 70 + t * 34)}>
              <Candy kind={CANDIES[(((id * 7 + 1) % 6) + 6) % 6]} seed={id + 40} />
            </g>
          ))}
        </>
      );
    case 'soda':
      return (
        <>
          <Sky stops={SKY.soda} />
          <Glow x={1400 - scroll * 0.005} y={330} r={520} c="Gold" o={0.9} />
          <circle cx={1400 - scroll * 0.005} cy={330} r={120} fill="#fff6d0" />
          {rep(scroll * 0.08, 620, (id, x) => (
            <path d={`M${r1(x - 330)},760 L${r1(x - 250)},${r1(420 - hash(id, 1) * 160)} L${r1(x - 60)},${r1(380 - hash(id, 2) * 160)} L${r1(x + 40)},${r1(470 - hash(id, 3) * 120)} L${r1(x + 250)},${r1(440 - hash(id, 4) * 120)} L${r1(x + 330)},760Z`} fill="#f58a6e" opacity={0.75} />
          ))}
          {rep(scroll * 0.22, 800, (id, x) => (
            <g>
              <path d={`M${r1(x - 380)},900 L${r1(x - 300)},${r1(520 - hash(id, 5) * 160)} L${r1(x - 120)},${r1(480 - hash(id, 6) * 140)} L${r1(x + 60)},${r1(560 - hash(id, 7) * 120)} L${r1(x + 290)},${r1(600 - hash(id, 8) * 100)} L${r1(x + 380)},900Z`} fill="#d7604f" />
              <path d={`M${r1(x - 300)},${r1(520 - hash(id, 5) * 160)} L${r1(x - 120)},${r1(480 - hash(id, 6) * 140)} L${r1(x - 150)},900 L${r1(x - 380)},900Z`} fill="#b84a48" />
            </g>
          ))}
          {ground ? (
            <>
              <rect x={-200} y={880} width={W + 400} height={400} fill="#a8443f" />
              {rep(scroll, 420, (id, x) => (
                <ellipse cx={r1(x)} cy={920 + hash(id, 9) * 100} rx={90 + hash(id, 10) * 110} ry={16} fill="#ffb04a" opacity={0.7} />
              ))}
              <rect x={-200} y={880} width={W + 400} height={10} fill="#ffd28a" opacity={0.7} />
            </>
          ) : null}
        </>
      );
    case 'dusk':
      return (
        <>
          <Sky stops={SKY.dusk} />
          <Stars t={t} n={90} dx={-scroll * 0.01} o={0.7} y1={520} />
          <GumPlanet x={400 - scroll * 0.01} y={260} s={0.5} t={t} />
          {rep(scroll * 0.1, 900, (id, x) => (
            <Cloud x={x} y={330 + hash(id, 1) * 220} s={0.8 + hash(id, 2) * 0.6} c="#ffc9de" sh="#f58fc0" seed={id} o={0.85} />
          ))}
          <CloudSea y={800} scroll={scroll * 0.3} c="#f79acb" seed={8} size={120} />
          {ground ? <CloudSea y={930} scroll={scroll * 0.8} c="#ffc4e0" sh="#f9a9d3" seed={9} size={150} /> : null}
        </>
      );
    default:
      return (
        <>
          <Sky stops={SKY.gum} />
          <GumPlanet x={1460 - scroll * 0.008} y={250} s={0.6} t={t} />
          {rep(scroll * 0.06, 800, (id, x) => (
            <Cloud x={x} y={170 + hash(id, 1) * 260} s={0.7 + hash(id, 2) * 0.7} c="#ffe6f6" sh="#f3bfe6" seed={id} o={0.9} />
          ))}
          {rep(scroll * 0.16, 520, (id, x) => (
            <g transform={tf(x, 860, 0.55)} opacity={0.6}>
              <Spire h={500 + hash(id, 3) * 600} w={130} a="#f58ac8" b="#ffe9f6" top={id % 3 ? 'ball' : 'swirl'} />
            </g>
          ))}
          <CloudSea y={770} scroll={scroll * 0.3} c="#f6a3d6" seed={4} size={110} />
          {rep(scroll * 0.5, 1500, (id, x) => (
            <Island x={x} y={560 + hash(id, 5) * 160} s={0.7 + hash(id, 6) * 0.3} seed={id} top={<g transform="translate(-90 -8) scale(0.5)"><Spire h={300} w={90} a={id % 2 ? '#5fd8ff' : '#ff6fb5'} top="swirl" /></g>} />
          ))}
          {ground ? <CloudSea y={920} scroll={scroll * 0.85} c="#ffcdea" sh="#f9abd9" seed={6} size={150} /> : null}
        </>
      );
  }
};

export type Dash = 'ok' | 'alarm' | 'dead' | 'boost';

/**
 * Camera inside the cockpit, looking back at AndyNope. Children are drawn behind her
 * (the world rushing past); Bolt sits on the back seat.
 */
export const Cockpit: FC<{
  f: Bust;
  bolt?: BoltP | null;
  boltY?: number;
  dash?: Dash;
  t: number;
  children?: ReactNode;
  zoom?: number;
  dx?: number;
  dy?: number;
}> = ({f, bolt, boltY = 0, dash = 'ok', t, children, zoom = 1, dx = 0, dy = 0}) => {
  const blink = dash === 'alarm' ? 0.5 + 0.5 * Math.sin(t * 22) : 1;
  const lamp = dash === 'dead' ? '#2b2644' : dash === 'alarm' ? '#ff4d5e' : dash === 'boost' ? '#7ff4ff' : '#ffd76a';
  return (
    <g>
      {children}
      <g transform={`translate(960 540) scale(${zoom}) translate(${-960 + dx} ${-540 + dy})`}>
        {/* hull behind the seats */}
        <path d="M-80,1080 C-40,700 240,470 620,430 L1300,430 C1680,470 1960,700 2000,1080Z" fill="#41c9c4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M130,1080 C170,760 380,560 660,520 L1260,520 C1540,560 1750,760 1790,1080Z" fill="#5b4aa6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M300,1080 C330,820 480,650 700,610 L1220,610 C1440,650 1590,820 1620,1080Z" fill="#4a3b8e" />
        {/* back seat with Bolt */}
        {bolt ? (
          <g transform={tf(1400, 360 + boltY, 1.25)}>
            <Bolt p={bolt} />
          </g>
        ) : null}
        <path d="M740,1080 L756,400 Q960,340 1164,400 L1180,1080Z" fill="#8a76d6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <g transform={tf(960, 330, 1.36)}>
          <AndyBust f={f} />
        </g>
        {/* dashboard along the bottom */}
        <path d="M-40,1100 L-40,1052 Q960,996 1960,1052 L1960,1100Z" fill="#33364f" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M-40,1052 Q960,996 1960,1052 L1960,1064 Q960,1008 -40,1064Z" fill="#ff9a4a" />
        {[-3, -2, -1, 1, 2, 3].map((i) => (
          <g key={i}>
            <circle cx={960 + i * 210} cy={1046 + Math.abs(i) * 4} r={12} fill={i % 2 && dash !== 'dead' ? '#7ff4ff' : lamp} stroke={INK} strokeWidth={4.5} opacity={dash === 'alarm' ? 0.4 + 0.6 * blink : 1} />
            {dash !== 'dead' ? <Glow x={960 + i * 210} y={1046 + Math.abs(i) * 4} r={46} c={dash === 'alarm' ? 'Red' : 'Gold'} o={0.5 * blink} /> : null}
          </g>
        ))}
      </g>
      {dash === 'alarm' ? <rect x={0} y={0} width={W} height={H} fill="#ff2d4d" opacity={0.1 + 0.14 * blink} /> : null}
      {dash === 'dead' ? <rect x={0} y={0} width={W} height={H} fill="#070418" opacity={0.72} /> : null}
    </g>
  );
};

/** Background for close-ups at speed: colour plus streaks. */
export const Rush: FC<{t: number; a?: string; b?: string; c?: string; dir?: number; speed?: number; focus?: boolean}> = ({t, a = '#ff8fd0', b = '#ffc9ea', c = '#fff', dir = 1, speed = 6000, focus = false}) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={a} />
    {focus ? (
      <FocusLines t={t} color={b} o={0.9} inner={300} n={90} />
    ) : (
      <>
        <Streaks t={t} color={b} o={0.9} n={46} speed={speed} thick={26} len={900} dir={dir} seed={3} />
        <Streaks t={t} color={c} o={0.8} n={30} speed={speed * 1.4} thick={7} len={700} dir={dir} seed={8} />
      </>
    )}
  </g>
);

/** Two diagonal panels, as in a manga spread. k slides them in (0 → 1). */
export const Split: FC<{left: ReactNode; right: ReactNode; k?: number; lean?: number}> = ({left, right, k = 1, lean = 150}) => {
  const id = useId().replace(/:/g, '');
  const off = (1 - k) * 1100;
  const mid = W / 2;
  return (
    <g>
      <clipPath id={`${id}l`}>
        <polygon points={poly([[-off, 0], [mid + lean - 10 - off, 0], [mid - lean - 10 - off, H], [-off, H]])} />
      </clipPath>
      <clipPath id={`${id}r`}>
        <polygon points={poly([[mid + lean + 10 + off, 0], [W + off, 0], [W + off, H], [mid - lean + 10 + off, H]])} />
      </clipPath>
      <g clipPath={`url(#${id}l)`}>
        <g transform={`translate(${r1(-off)} 0)`}>{left}</g>
      </g>
      <g clipPath={`url(#${id}r)`}>
        <g transform={`translate(${r1(off)} 0)`}>{right}</g>
      </g>
      <path d={`M${r1(mid + lean - off)},-10 L${r1(mid - lean - off)},${H + 10}`} stroke="#fff" strokeWidth={14} />
      <path d={`M${r1(mid + lean + off)},-10 L${r1(mid - lean + off)},${H + 10}`} stroke="#fff" strokeWidth={14} />
    </g>
  );
};

/** Name card that slides in from the side. p in beats since it appears. */
export const Card: FC<{x: number; y: number; title: string; sub?: string; p: number; hold?: number; c?: string; right?: boolean}> = ({x, y, title, sub, p, hold = 99, c = '#ff3fa4', right = false}) => {
  if (p < 0 || p > hold) {
    return null;
  }
  const k = outBack(seg(p, 0, 0.5)) * (1 - seg(p, hold - 0.3, hold));
  const w = Math.max(title.length * 62, (sub?.length ?? 0) * 30) + 110;
  const dir = right ? 1 : -1;
  return (
    <g transform={`translate(${r1(x + dir * (1 - k) * 900)} ${y}) skewX(-12)`} opacity={clamp(k * 1.5)}>
      <rect x={right ? -w : 0} y={-86} width={w} height={sub ? 150 : 110} fill={INK} />
      <rect x={right ? -w - 14 : -14} y={-98} width={w} height={sub ? 150 : 110} fill={c} stroke={INK} strokeWidth={6} />
      <text x={right ? -w + 36 : 36} y={-18} fontFamily="Manrope, Arial" fontWeight={800} fontSize={92} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" strokeLinejoin="round">
        {title}
      </text>
      {sub ? (
        <text x={right ? -w + 38 : 38} y={30} fontFamily="Manrope, Arial" fontWeight={800} fontSize={36} fill="#fff6c8" letterSpacing={3}>
          {sub}
        </text>
      ) : null}
    </g>
  );
};

/** Position badge in the corner: pops when it changes. p in beats since the change. */
export const Place: FC<{n: number; p: number; x?: number; y?: number}> = ({n, p, x = 1700, y = 150}) => {
  if (p < 0) {
    return null;
  }
  const s = 0.4 + 0.6 * outSpring(seg(p, 0, 1.2));
  const suffix = ['ST', 'ND', 'RD', 'TH', 'TH'][n - 1];
  const c = n === 1 ? '#ffd76a' : n === 2 ? '#e6ecff' : '#ff9a4a';
  return (
    <g transform={`translate(${x} ${y}) scale(${r1(s)}) rotate(-6) skewX(-10)`}>
      <rect x={-150} y={-84} width={300} height={158} rx={24} fill={INK} transform="translate(8 10)" />
      <rect x={-150} y={-84} width={300} height={158} rx={24} fill={c} stroke={INK} strokeWidth={7} />
      <text x={-24} y={50} fontFamily="Manrope, Arial" fontWeight={800} fontSize={150} textAnchor="middle" fill="#fff" stroke={INK} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
        {n}
      </text>
      <text x={82} y={-6} fontFamily="Manrope, Arial" fontWeight={800} fontSize={58} textAnchor="middle" fill={INK}>
        {suffix}
      </text>
    </g>
  );
};

/** Big slanted impact lettering that slams in. p in beats since it appears. */
export const Slam: FC<{x: number; y: number; text: string; p: number; size?: number; c?: string; c2?: string; hold?: number; rot?: number}> = ({x, y, text, p, size = 220, c = '#fff', c2 = '#ff3fa4', hold = 99, rot = -5}) => {
  if (p < 0 || p > hold) {
    return null;
  }
  const k = seg(p, 0, 0.35);
  const s = lerp(3.2, 1, outBack(k)) * (1 + 0.5 * seg(p, hold - 0.3, hold));
  const o = clamp(k * 3) * (1 - seg(p, hold - 0.3, hold));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r1(s)})`} opacity={r1(o)}>
      <Txt x={10} y={12} size={size} fill={INK} stroke={INK} sw={size * 0.16} italic spacing={size * 0.02}>
        {text}
      </Txt>
      <Txt x={0} y={0} size={size} fill={c} stroke={c2} sw={size * 0.1} italic spacing={size * 0.02}>
        {text}
      </Txt>
    </g>
  );
};

/** Sparks flying off a point of contact. */
export const Sparks: FC<{x: number; y: number; t: number; k?: number; n?: number; seed?: number; c?: string; r?: number; ang?: number; spread?: number}> = ({x, y, t, k = 1, n = 12, seed = 0, c = '#ffe27a', r = 160, ang = -Math.PI / 2, spread = Math.PI}) =>
  k > 0.02 ? (
    <g transform={tf(x, y)} opacity={clamp(k)}>
      <Glow x={0} y={0} r={r * 0.6} c="Gold" o={0.9} />
      {Array.from({length: n}, (_, i) => {
        const life = (((t * 3.2 + hash(i, seed)) % 1) + 1) % 1;
        const a = ang + (hash(i, seed + 1) - 0.5) * spread;
        const d = r * life * (0.5 + hash(i, seed + 2));
        const g = life * life * r * 0.6;
        return <path key={i} d={`M${r1(Math.cos(a) * d * 0.7)},${r1(Math.sin(a) * d * 0.7 + g * 0.7)} L${r1(Math.cos(a) * d)},${r1(Math.sin(a) * d + g)}`} stroke={i % 3 ? c : '#fff'} strokeWidth={r1(7 * (1 - life))} strokeLinecap="round" />;
      })}
    </g>
  ) : null;

