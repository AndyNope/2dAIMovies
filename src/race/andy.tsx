import {useId, type FC, type ReactNode} from 'react';
import {INK, Sparkle, tf} from './kit';
import {clamp, frac, lerp, r1, smooth, type Pt} from './time';

export const SKIN = '#bfcdf7';
export const SKIN_SH = '#9aaae8';
const HAIR_LINE = '#5b3f9b';
const HAIR_SH = '#a58fe2';
const LASH = '#2a1b57';
const JACKET = '#33364f';
const JACKET_HI = '#4d5273';
const JACKET_SH = '#24263a';
const KNIT = '#f3e6c2';
const KNIT_SH = '#d9c69a';
const STRAP = '#8a7646';
const CARGO = '#5f6f3c';
const CARGO_SH = '#46542b';
const BOOT = '#4a3b34';

/** Where the air pushes the hair: direction in radians (0 = right, π/2 = down) and strength 0…1. */
export type Wind = {ang: number; amt: number; freq?: number};
export const CALM: Wind = {ang: Math.PI / 2, amt: 0, freq: 2.2};

/** Eye opening for a natural blink every few seconds. */
export const blink = (t: number, seed = 0) => {
  const ph = frac(t / 2.9 + seed * 0.37);
  return ph > 0.955 ? Math.min(1, Math.abs(ph - 0.978) / 0.022) : 1;
};

export type Mouth = 'smile' | 'grin' | 'shout' | 'o' | 'grit' | 'frown' | 'flat' | 'smirk' | 'wavy';

export type Face = {
  /** Head turn, -1 (to our left) … 1 (to our right). */
  yaw?: number;
  pitch?: number;
  look?: Pt;
  /** Eye opening, 0 = shut. */
  open?: number;
  /** Closed, smiling eyes. */
  happy?: boolean;
  /** -1 worried … 1 fierce. */
  brow?: number;
  browUp?: number;
  mouth?: Mouth;
  /** How far the mouth is open, 0…1. */
  mo?: number;
  blush?: number;
  /** Extra sparkle in the eyes, 0…1. */
  sparkle?: number;
  sweat?: boolean;
  goggles?: boolean;
  wind?: Wind;
  /** Seconds, drives the hair. */
  t: number;
};

type Lock = {x: number; y: number; a: number; len: number; w: number; curl?: number; wave?: number; ph?: number; stiff?: number; hook?: number};

const angDiff = (to: number, from: number) => {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) {
    d -= Math.PI * 2;
  }
  if (d < -Math.PI) {
    d += Math.PI * 2;
  }
  return d;
};

/** Outline of one tapered strand of hair that bends with the wind. */
const lockPath = (o: Lock, wind: Wind, t: number) => {
  const N = 9;
  const left: Pt[] = [];
  const right: Pt[] = [];
  let x = o.x;
  let y = o.y;
  const amt = wind.amt * (1 - (o.stiff ?? 0));
  const freq = wind.freq ?? lerp(2.2, 15, wind.amt);
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    let a = o.a + (o.curl ?? 0) * s + (o.hook ?? 0) * s * s * s * (1 - amt * 0.7);
    a += angDiff(wind.ang, a) * amt * Math.pow(s, 0.7);
    a += (o.wave ?? 0.22) * Math.sin(s * 4.4 - t * freq + (o.ph ?? 0)) * (0.2 + 0.8 * s) * (0.55 + amt * 0.9);
    const wd = o.w * Math.pow(1 - s, 0.7) * (0.72 + 0.4 * Math.sin(Math.PI * Math.min(1, s * 1.7)));
    const nx = -Math.sin(a);
    const ny = Math.cos(a);
    left.push([x + (nx * wd) / 2, y + (ny * wd) / 2]);
    right.push([x - (nx * wd) / 2, y - (ny * wd) / 2]);
    x += (Math.cos(a) * o.len) / N;
    y += (Math.sin(a) * o.len) / N;
  }
  return smooth([...left, ...right.reverse().slice(1)], true);
};

/** Several overlapping shapes drawn as one: the outline only shows on the outside. */
const Mass: FC<{d: string[]; fill: string; line?: string; sw?: number; children?: ReactNode}> = ({d, fill, line = HAIR_LINE, sw = 5.6, children}) => (
  <>
    <g fill={fill} stroke={line} strokeWidth={sw} strokeLinejoin="round">
      {d.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </g>
    <g fill={fill}>
      {d.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </g>
    {children}
  </>
);

const R = 96;

/** Geometry shared by the layers of the head. */
const headGeo = (f: Face) => {
  const yaw = clamp(f.yaw ?? 0, -1, 1);
  const th = yaw * 0.62;
  const st = Math.sin(th);
  const ct = Math.cos(th);
  /** Screen x of a point on the front of the head. */
  const fx = (x: number) => R * Math.sin(Math.asin(clamp(x / R, -1, 1)) + th);
  /** Horizontal squeeze of a feature at x. */
  const ws = (x: number) => {
    const p = Math.asin(clamp(x / R, -1, 1));
    return clamp(Math.cos(p + th) / Math.cos(p), 0.2, 1.25);
  };
  const py = (f.pitch ?? 0) * 12;
  return {yaw, th, st, ct, fx, ws, py};
};

const backLocks = (): Lock[] =>
  Array.from({length: 11}, (_, i) => {
    const al = lerp(2.9, 0.24, i / 10);
    const c = Math.cos(al);
    return {
      x: 82 * c,
      y: -6 + 66 * Math.sin(al),
      a: Math.PI / 2 - 0.5 * c,
      len: 215 + 46 * Math.sin(i * 2.1) + 40 * Math.abs(c),
      w: 96 - 10 * Math.abs(c),
      curl: -0.45 * c + 0.2 * Math.sin(i * 1.7),
      wave: 0.34,
      ph: i * 1.3,
      hook: (i % 2 ? 1 : -1) * 1.5,
    };
  });

/** The hair behind the head. Draw it before the body. */
export const AndyHairBack: FC<{f: Face}> = ({f}) => {
  const {st} = headGeo(f);
  const wind = f.wind ?? CALM;
  const d = backLocks().map((l) => lockPath(l, wind, f.t));
  return (
    <g transform={`translate(${r1(-st * 26)} 0)`}>
      <Mass d={[`M-104,-6 C-106,-84 -60,-122 0,-122 C60,-122 106,-84 104,-6 C104,60 60,96 0,96 C-60,96 -104,60 -104,-6Z`, ...d]} fill="url(#andyHairBack)" />
    </g>
  );
};

const Eye: FC<{side: 1 | -1; f: Face; uid: string}> = ({side, f, uid}) => {
  const g = headGeo(f);
  const cx = g.fx(side * 41);
  const k = g.ws(side * 41);
  const cy = 18 + g.py;
  const open = clamp(f.open ?? 1);
  const brow = f.brow ?? 0;
  const fierce = Math.max(0, brow);
  const es = 1.1;
  const X = (x: number) => r1(cx + side * k * x * es);
  const Y = (y: number) => r1(cy + y * es);
  const browD = `M${X(-20)},${Y(-37 - (f.browUp ?? 0) * 10 + brow * 11)} Q${X(4)},${Y(-47 - (f.browUp ?? 0) * 10 - brow * 1)} ${X(27)},${Y(-37 - (f.browUp ?? 0) * 10 - brow * 7)}`;
  const browEl = <path d={browD} fill="none" stroke="#7d62c9" strokeWidth={5.5} strokeLinecap="round" />;
  if (f.happy) {
    return (
      <>
        <path d={`M${X(-22)},${Y(6)} Q${X(2)},${Y(-20)} ${X(25)},${Y(4)}`} fill="none" stroke={LASH} strokeWidth={6.5} strokeLinecap="round" />
        {browEl}
      </>
    );
  }
  if (open < 0.14) {
    return (
      <>
        <path d={`M${X(-22)},${Y(4)} Q${X(2)},${Y(15)} ${X(25)},${Y(2)}`} fill="none" stroke={LASH} strokeWidth={6} strokeLinecap="round" />
        {browEl}
      </>
    );
  }
  const top = lerp(2, 31, open);
  const bot = lerp(3, 20, open);
  const upper = `C${X(-19)},${Y(6 - top * (1 - fierce * 0.45))} ${X(10)},${Y(-2 - top * 1.12)} ${X(25)},${Y(-3)}`;
  const shape = `M${X(-22)},${Y(6)} ${upper} C${X(23)},${Y(4 + bot * 0.9)} ${X(-12)},${Y(6 + bot)} ${X(-22)},${Y(6)}Z`;
  const look = f.look ?? [0, 0];
  const ix = cx + k * look[0] * 7 + side * k * 1.5;
  const iy = cy + 1 + look[1] * 6 - (1 - open) * 4;
  const sp = f.sparkle ?? 0;
  const clip = `${uid}e${side}`;
  return (
    <>
      <clipPath id={clip}>
        <path d={shape} />
      </clipPath>
      <path d={shape} fill="#fff" />
      <g clipPath={`url(#${clip})`}>
        <path d={`M${X(-22)},${Y(6)} ${upper}`} fill="none" stroke="#c4bdea" strokeWidth={15} />
        <ellipse cx={r1(ix)} cy={r1(iy)} rx={r1(17.6 * k)} ry={22.5} fill="url(#andyIris)" stroke="#281861" strokeWidth={2.4} />
        <ellipse cx={r1(ix)} cy={r1(iy - 1)} rx={r1(8 * k)} ry={11} fill="#1d0f47" />
        <ellipse cx={r1(ix)} cy={r1(iy + 12)} rx={r1(11 * k)} ry={6} fill="#f0dcff" opacity={0.75} />
        <path d={`M${X(-22)},${Y(6)} ${upper}`} fill="none" stroke="#3a2a80" strokeWidth={9} opacity={0.35} />
        <ellipse cx={r1(ix - 6 * k)} cy={r1(iy - 9)} rx={r1((5.6 + sp * 2.5) * k)} ry={6.6 + sp * 2.5} fill="#fff" />
        <circle cx={r1(ix + 7 * k)} cy={r1(iy + 8)} r={2.7 + sp * 1.4} fill="#fff" />
        {sp > 0.05 ? (
          <>
            <Sparkle x={ix + 5 * k} y={iy - 3} r={8 * sp} rot={f.t * 60} />
            <Sparkle x={ix - 8 * k} y={iy + 9} r={5 * sp} rot={-f.t * 80} c="#ffe9ff" />
          </>
        ) : null}
      </g>
      <path d={`M${X(-24)},${Y(7)} ${upper} L${X(31)},${Y(-10)}`} fill="none" stroke={LASH} strokeWidth={6.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${X(22)},${Y(4 + bot * 0.55)} Q${X(8)},${Y(6 + bot)} ${X(-8)},${Y(6 + bot * 0.92)}`} fill="none" stroke={LASH} strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
      <path d={`M${X(-16)},${Y(-top - 7)} Q${X(6)},${Y(-top * 1.1 - 12)} ${X(22)},${Y(-13)}`} fill="none" stroke={SKIN_SH} strokeWidth={2.6} strokeLinecap="round" />
      {browEl}
    </>
  );
};

const MouthShape: FC<{f: Face}> = ({f}) => {
  const g = headGeo(f);
  const kind = f.mouth ?? 'smile';
  const mo = clamp(f.mo ?? 0.6);
  const line = {fill: 'none', stroke: INK, strokeWidth: 4.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  let el: ReactNode;
  switch (kind) {
    case 'grin': {
      const d = 9 + 20 * mo;
      el = (
        <>
          <path d={`M-23,-3 Q0,4 23,-3 Q21,${d} 0,${d + 3} Q-21,${d} -23,-3Z`} fill="#8a2d5c" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
          <path d={`M-19,-1.5 Q0,4.5 19,-1.5 L17,3.5 Q0,8.5 -17,3.5Z`} fill="#fff" />
          <ellipse cx={0} cy={d - 2} rx={10} ry={Math.min(6, d * 0.3)} fill="#f78fb3" />
        </>
      );
      break;
    }
    case 'shout': {
      const d = 14 + 20 * mo;
      el = (
        <>
          <path d={`M-19,-7 Q0,-12 19,-7 Q25,${d * 0.6} 0,${d} Q-25,${d * 0.6} -19,-7Z`} fill="#7c2553" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
          <path d={`M-16,-6 Q0,-10 16,-6 L15,-1 Q0,-4 -15,-1Z`} fill="#fff" />
          <ellipse cx={0} cy={d - 7} rx={9.5} ry={5.5} fill="#f78fb3" />
        </>
      );
      break;
    }
    case 'o':
      el = <ellipse cx={0} cy={3} rx={6 + 3 * mo} ry={7 + 5 * mo} fill="#7c2553" stroke={INK} strokeWidth={3.4} />;
      break;
    case 'grit':
      el = (
        <>
          <path d={`M-19,-5 Q0,-9 19,-5 L16,9 Q0,13 -16,9Z`} fill="#fff" stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
          <path d={`M-17,2 Q0,5 17,2 M-7,-6 L-7,10 M7,-6 L7,10 M0,-7 L0,11`} fill="none" stroke={INK} strokeWidth={2} opacity={0.7} />
        </>
      );
      break;
    case 'frown':
      el = <path d="M-12,6 Q0,-4 12,6" {...line} />;
      break;
    case 'flat':
      el = <path d="M-10,2 L10,2" {...line} />;
      break;
    case 'smirk':
      el = <path d="M-12,1 Q4,9 15,-5" {...line} />;
      break;
    case 'wavy':
      el = <path d="M-15,2 q5,-7 10,0 t10,0 t10,0" {...line} />;
      break;
    default:
      el = <path d="M-14,-1 Q0,10 14,-1" {...line} />;
  }
  return <g transform={`translate(${r1(g.fx(0) * 0.97)} ${r1(73 + g.py)}) scale(${r1(Math.max(0.5, g.ct))} 1)`}>{el}</g>;
};

const frontLocks = (): Lock[] => [
  // far left, down along the temple
  {x: -48, y: -92, a: 2.25, len: 132, w: 56, curl: -0.85, wave: 0.12, ph: 0.4, stiff: 0.7},
  // the big sweep to our left
  {x: 6, y: -104, a: 2.55, len: 150, w: 66, curl: -1.05, wave: 0.1, ph: 1.2, stiff: 0.65},
  // centre strand between the eyes
  {x: 14, y: -102, a: 1.9, len: 112, w: 34, curl: -0.25, wave: 0.14, ph: 2.2, stiff: 0.55},
  // sweep to our right
  {x: 24, y: -104, a: 0.62, len: 140, w: 60, curl: 1.0, wave: 0.1, ph: 3.1, stiff: 0.65},
  // far right temple
  {x: 62, y: -86, a: 0.95, len: 116, w: 48, curl: 0.7, wave: 0.12, ph: 4.0, stiff: 0.7},
];

const sideLocks = (): Lock[] => [
  {x: -86, y: -34, a: 1.72, len: 215, w: 44, curl: -0.2, wave: 0.3, ph: 0.7, stiff: 0.25},
  {x: 86, y: -34, a: 1.42, len: 215, w: 44, curl: 0.2, wave: 0.3, ph: 2.9, stiff: 0.25},
];

/** Face, ears and the hair in front. Origin: middle of the skull. */
export const AndyHead: FC<{f: Face}> = ({f}) => {
  const uid = useId().replace(/:/g, '');
  const g = headGeo(f);
  const {st, yaw, fx} = g;
  const wind = f.wind ?? CALM;
  const cxn = 46 * st;
  const face = `M-88,-5 C-88,45 ${r1(-64 + cxn * 0.45)},82 ${r1(-27 + cxn)},101 Q${r1(cxn)},113 ${r1(27 + cxn)},101 C${r1(64 + cxn * 0.45)},82 88,45 88,-5 C88,-62 52,-100 0,-100 C-52,-100 -88,-62 -88,-5Z`;
  const hx = st * 16;
  const bangs = frontLocks().map((l) => lockPath({...l, x: fx(l.x * 0.8) * 1.05, w: l.w * lerp(1, g.ws(l.x), 0.55), len: l.len * lerp(1, g.ws(l.x), 0.3)}, wind, f.t));
  const sides = sideLocks().map((l) => {
    const against = Math.max(0, -Math.cos(wind.ang) * Math.sign(l.x)) * wind.amt;
    const far = Math.max(0, Math.sign(l.x) * yaw);
    return lockPath({...l, x: l.x * (1 - 0.1 * Math.sign(l.x) * yaw) + hx * 0.3, stiff: Math.min(0.95, (l.stiff ?? 0) + against * 0.9), len: l.len * (1 - far * 0.35), w: l.w * (1 - far * 0.4)}, wind, f.t);
  });
  const cap = `M-97,6 C-106,-72 -62,-118 0,-118 C62,-118 106,-72 97,6 C92,-22 78,-44 60,-52 Q${r1(10 + hx)},-70 -60,-52 C-78,-44 -92,-22 -97,6Z`;
  const ear = (side: 1 | -1) => {
    const hide = clamp(1 - 2.1 * Math.max(0, side * yaw));
    if (hide <= 0.02) {
      return null;
    }
    const bx = side * 84 * g.ct;
    const X = (x: number) => r1(bx + side * x * hide);
    return (
      <g key={side}>
        <path d={`M${X(-4)},-10 C${X(22)},-26 ${X(46)},-40 ${X(66)},-46 C${X(54)},-18 ${X(34)},22 ${X(0)},42Z`} fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M${X(8)},-4 C${X(24)},-14 ${X(38)},-24 ${X(50)},-30 C${X(40)},-10 ${X(26)},12 ${X(8)},24Z`} fill={SKIN_SH} />
      </g>
    );
  };
  const clipFace = `${uid}face`;
  const clipHair = `${uid}hair`;
  const ring: Pt[] = [];
  const ringBack: Pt[] = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const x = lerp(-92, 92, u) + hx * 0.6;
    const y = -54 - 26 * Math.sin(Math.PI * u) + (i % 2 ? 4 : -3);
    ring.push([x, y]);
    ringBack.push([x, y + 9 + (i % 2 ? -6 : 4)]);
  }
  const mx = fx(-58);
  const nose = R * st * 1.02;
  return (
    <g>
      {ear(-1)}
      {ear(1)}
      <clipPath id={clipFace}>
        <path d={face} />
      </clipPath>
      <path d={face} fill={SKIN} stroke={INK} strokeWidth={4.6} strokeLinejoin="round" />
      <g clipPath={`url(#${clipFace})`}>
        {/* shadow that the fringe throws on the forehead */}
        <g fill={SKIN_SH} transform="translate(0 10)">
          {bangs.map((d, i) => (
            <path key={i} d={d} />
          ))}
          <path d={cap} />
        </g>
        {(f.blush ?? 0.5) > 0.02 ? (
          <g opacity={clamp(f.blush ?? 0.5)}>
            <ellipse cx={r1(fx(-54))} cy={50 + g.py} rx={r1(17 * g.ws(-54))} ry={8} fill="#f79bd3" opacity={0.6} />
            <ellipse cx={r1(fx(54))} cy={50 + g.py} rx={r1(17 * g.ws(54))} ry={8} fill="#f79bd3" opacity={0.6} />
          </g>
        ) : null}
      </g>
      {/* small glowing marks on the cheeks */}
      <g fill="#8ff6ff">
        <path transform={tf(fx(-62), 44 + g.py, g.ws(-62))} d="M-5,0 L0,-5 L5,0 L0,5Z" />
        <path transform={tf(fx(62), 44 + g.py, g.ws(62))} d="M-5,0 L0,-5 L5,0 L0,5Z" />
      </g>
      <Eye side={-1} f={f} uid={uid} />
      <Eye side={1} f={f} uid={uid} />
      <path
        d={`M${r1(nose - 2 + yaw * 3)},${48 + g.py} l${r1(3 + yaw * 5)},6`}
        fill="none"
        stroke={SKIN_SH}
        strokeWidth={3.6}
        strokeLinecap="round"
      />
      <MouthShape f={f} />
      {f.sweat ? <path transform={tf(fx(70), -8)} d="M0,-14 C8,0 9,8 0,12 C-9,8 -8,0 0,-14Z" fill="#d9f6ff" stroke="#6cc6e8" strokeWidth={2.5} /> : null}
      {/* hair in front */}
      <Mass d={[sides[0], sides[1]]} fill="url(#andyHair)" sw={5.2} />
      <clipPath id={clipHair}>
        <path d={cap} />
        {bangs.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </clipPath>
      <Mass d={[cap, ...bangs]} fill="url(#andyHair)" sw={5.2} />
      <g clipPath={`url(#${clipHair})`}>
        <path d={smooth([...ring, ...ringBack.reverse()], true)} fill="#f8f2ff" opacity={0.7} />
        <g fill="none" stroke={HAIR_SH} strokeWidth={3} strokeLinecap="round" opacity={0.9}>
          <path d={`M${r1(8 + hx)},-112 C${r1(-30 + hx)},-98 -64,-76 -84,-36`} />
          <path d={`M${r1(20 + hx)},-112 C${r1(54 + hx)},-98 76,-72 88,-36`} />
          <path d={`M${r1(12 + hx)},-110 C${r1(6 + hx)},-90 ${r1(0 + hx)},-70 ${r1(-8 + hx)},-40`} />
        </g>
      </g>
      {/* a single strand that sticks up */}
      <path d={lockPath({x: 12 + hx, y: -112, a: -2.0, len: 50, w: 15, curl: 2.3, wave: 0.2, ph: 5, stiff: 0.5}, wind, f.t)} fill="url(#andyHair)" stroke={HAIR_LINE} strokeWidth={4} strokeLinejoin="round" />
      {f.goggles ? (
        <g>
          <path d={`M-98,-58 Q${r1(hx)},-96 98,-58 L97,-40 Q${r1(hx)},-78 -97,-40Z`} fill="#3a3550" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {[-1, 1].map((s) => (
            <g key={s} transform={tf(fx(s * 38), -70, 1, s * 9)}>
              <rect x={-27 * g.ws(s * 38)} y={-20} width={54 * g.ws(s * 38)} height={38} rx={15} fill="#ffb35c" stroke={INK} strokeWidth={5} />
              <rect x={-19 * g.ws(s * 38)} y={-13} width={38 * g.ws(s * 38)} height={24} rx={10} fill="#ffe3a6" />
              <path d={`M${-12 * g.ws(s * 38)},6 L${2 * g.ws(s * 38)},-10`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : null}
      {/* planet hair clip */}
      <g transform={tf(mx - 6, -58, 1, -22)}>
        <ellipse rx={22} ry={6.5} fill="none" stroke="#49d8d0" strokeWidth={4.5} />
        <circle r={11.5} fill="#ff8ccf" stroke={INK} strokeWidth={3.5} />
        <path d="M-9,-3 Q0,-8 9,-3" fill="none" stroke="#ffc4e8" strokeWidth={3} strokeLinecap="round" />
        <path d="M-22,0 A22,6.5 0 0 0 22,0" fill="none" stroke="#49d8d0" strokeWidth={4.5} />
      </g>
    </g>
  );
};

export type Bust = Face & {
  /** Head tilt in degrees. */
  tilt?: number;
  /** Lean of the upper body in degrees. */
  lean?: number;
  /** Hands on a steering yoke; the value is the steering angle in degrees. */
  steer?: number | null;
  /** Right fist raised, 0…1. */
  fist?: number;
};

const limb = (pts: Pt[], w: number, fill: string, key?: string | number) => {
  const d = `M${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')}`;
  return (
    <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 10} />
      <path d={d} stroke={fill} strokeWidth={w} />
    </g>
  );
};

const Hand: FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 25, rot = 0}) => (
  <g transform={tf(x, y, r / 25, rot)}>
    <path d="M-22,-6 C-24,-22 -8,-28 6,-26 C22,-24 28,-10 24,6 C20,22 4,28 -10,24 C-22,20 -24,8 -22,-6Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-10,-24 L-8,-6 M2,-26 L3,-8 M13,-22 L12,-6" fill="none" stroke={SKIN_SH} strokeWidth={3} strokeLinecap="round" />
  </g>
);

/** Head and upper body; origin at the middle of the head. */
export const AndyBust: FC<{f: Bust}> = ({f}) => {
  const tilt = f.tilt ?? 0;
  const lean = f.lean ?? 0;
  const head = `rotate(${r1(tilt)} 0 96)`;
  const steer = f.steer;
  const fist = f.fist ?? 0;
  const sa = ((steer ?? 0) * Math.PI) / 180;
  const yoke: Pt = [0, 452];
  const hl: Pt = [yoke[0] - Math.cos(sa) * 118, yoke[1] - Math.sin(sa) * 118];
  const hr: Pt = [yoke[0] + Math.cos(sa) * 118, yoke[1] + Math.sin(sa) * 118];
  const fistAt: Pt = [lerp(196, 214, fist), lerp(380, 96, fist)];
  return (
    <g transform={`rotate(${r1(lean)} 0 420)`}>
      <g transform={head}>
        <AndyHairBack f={f} />
      </g>
      {/* neck */}
      <path d="M-25,80 L-29,138 Q0,150 29,138 L25,80Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-25,92 Q0,120 25,92 L27,116 Q0,138 -28,118Z" fill={SKIN_SH} />
      {/* jumper */}
      <path d="M-42,128 Q0,156 42,128 L128,166 L140,560 L-140,560 L-128,166Z" fill={KNIT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-42,128 Q0,156 42,128 L34,146 Q0,200 -34,146Z" fill={SKIN} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-34,146 Q0,200 34,146 L40,158 Q0,216 -40,158Z" fill={KNIT_SH} />
      <path d="M-60,300 Q0,330 60,300 M-66,380 Q0,410 66,380 M-70,460 Q0,490 70,460" fill="none" stroke={KNIT_SH} strokeWidth={4} strokeLinecap="round" />
      {/* jacket */}
      <path d="M-40,122 C-92,128 -142,146 -168,182 C-196,224 -204,360 -210,560 L-98,560 L-76,320 L-62,196Z" fill={JACKET} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M40,122 C92,128 142,146 168,182 C196,224 204,360 210,560 L98,560 L76,320 L62,196Z" fill={JACKET} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-168,182 C-190,220 -200,330 -206,500 L-176,500 C-172,350 -162,250 -144,200Z" fill={JACKET_SH} />
      <path d="M168,182 C190,220 200,330 206,500 L176,500 C172,350 162,250 144,200Z" fill={JACKET_SH} />
      <path d="M-40,120 L-70,206 L-108,160 L-64,124Z" fill={JACKET_HI} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M40,120 L70,206 L108,160 L64,124Z" fill={JACKET_HI} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-160} y={250} width={46} height={30} rx={5} fill="#e9e3d3" stroke={INK} strokeWidth={4} transform="rotate(-8 -137 265)" />
      {/* bag strap */}
      <path d="M-78,132 L-46,124 L152,560 L108,560Z" fill={STRAP} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {steer !== null && steer !== undefined ? (
        <>
          <g transform={`rotate(${r1(steer)} ${yoke[0]} ${yoke[1]})`}>
            <path d={`M${yoke[0] - 118},${yoke[1]} L${yoke[0] + 118},${yoke[1]}`} stroke={INK} strokeWidth={32} strokeLinecap="round" />
            <path d={`M${yoke[0] - 118},${yoke[1]} L${yoke[0] + 118},${yoke[1]}`} stroke="#6b6f8f" strokeWidth={21} strokeLinecap="round" />
            <rect x={yoke[0] - 34} y={yoke[1] - 26} width={68} height={130} rx={18} fill="#4d5273" stroke={INK} strokeWidth={5} />
            <circle cx={yoke[0]} cy={yoke[1] + 2} r={13} fill="#ff6fb5" stroke={INK} strokeWidth={4} />
          </g>
          {limb([[-176, 214], [-214, 372], hl], 64, JACKET, 'l')}
          <Hand x={hl[0]} y={hl[1]} r={31} rot={steer} />
        </>
      ) : null}
      {steer !== null && steer !== undefined && fist < 0.02 ? (
        <>
          {limb([[176, 214], [214, 372], hr], 64, JACKET, 'r')}
          <Hand x={hr[0]} y={hr[1]} r={31} rot={steer + 180} />
        </>
      ) : null}
      {fist >= 0.02 ? (
        <>
          {limb([[176, 214], [lerp(214, 300, fist), lerp(372, 318, fist)], fistAt], 64, JACKET, 'f')}
          <Hand x={fistAt[0]} y={fistAt[1]} r={33} rot={-20} />
        </>
      ) : null}
      <g transform={head}>
        <AndyHead f={f} />
      </g>
    </g>
  );
};

export const ANDY_COLORS = {SKIN, SKIN_SH, JACKET, JACKET_HI, JACKET_SH, KNIT, KNIT_SH, STRAP, CARGO, CARGO_SH, BOOT, HAIR_LINE, HAIR_SH};
