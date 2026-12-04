import type {FC, ReactNode} from 'react';
import {AndyHairBack, AndyHead, type Face} from './andy';
import {Bolt, Vex, type BoltP, type VexEyes} from './cast';
import {Glow, INK, tf} from './kit';
import {clamp, hash, noise, r1} from './time';

export type FlameKind = 'Warm' | 'Cyan' | 'Hot';

/** Engine flame that points to the left of its origin. */
export const Flame: FC<{len: number; h: number; t: number; kind?: FlameKind; seed?: number}> = ({len, h, t, kind = 'Warm', seed = 0}) => {
  if (len < 4) {
    return null;
  }
  const l = len * (0.86 + 0.14 * noise(t * 38, seed)) ;
  const hh = h * (0.92 + 0.08 * noise(t * 45, seed + 2));
  const shape = (L: number, Hh: number) => `M0,${r1(-Hh)} C${r1(L * 0.3)},${r1(-Hh * 1.15)} ${r1(L * 0.7)},${r1(-Hh * 0.45)} ${r1(L)},0 C${r1(L * 0.7)},${r1(Hh * 0.45)} ${r1(L * 0.3)},${r1(Hh * 1.15)} 0,${r1(Hh)}Z`;
  return (
    <g transform="scale(-1 1)">
      <Glow x={len * 0.12} y={0} r={h * 3} c={kind === 'Warm' ? 'Orange' : kind === 'Cyan' ? 'Cyan' : 'Hot'} o={0.75} />
      <path d={shape(l, hh)} fill={`url(#flame${kind})`} />
      <path d={shape(l * 0.45, hh * 0.5)} fill="#fff" opacity={0.9} />
    </g>
  );
};

const rivets = (pts: Array<[number, number]>) => pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill={INK} opacity={0.6} />);

export type AndyShipP = {
  t: number;
  /** Flame length 0…1.6 (1 = cruising, more = boost). */
  flame?: number;
  boost?: boolean;
  /** Pilot expression; leave out for an empty seat. */
  face?: Omit<Face, 't'> | null;
  bolt?: Omit<BoltP, 't'> | null;
  /** 0…1: a blob of gum swells in the exhaust. */
  gum?: number;
  smoke?: number;
  /** The side wing has been torn off. */
  wingOff?: boolean;
  /** Bolt stands in for the missing wing (chase camera). */
  boltWing?: boolean;
  /** Everything dark: no power. */
  dead?: boolean;
  /** Extra things drawn on top (in ship coordinates). */
  extra?: ReactNode;
};

const TEAL = '#41c9c4';
const TEAL_SH = '#2c9ea3';
const TEAL_HI = '#8ae9e0';
const CREAM = '#f6eed6';
const CREAM_SH = '#d9cba6';
const ORANGE = '#ff9a4a';
const ORANGE_SH = '#e0703a';
const METAL = '#7f86a8';
const METAL_SH = '#565b7c';

const GumBlob: FC<{k: number; t: number}> = ({k, t}) =>
  k > 0.01 ? (
    <g transform={tf(-282, 0, k * (1 + 0.04 * Math.sin(t * 20)))}>
      <path d="M10,-52 C-40,-60 -70,-30 -66,6 C-64,44 -30,62 8,52 C30,46 36,-48 10,-52Z" fill="#ff7fc6" stroke={INK} strokeWidth={5 / Math.max(0.3, k)} strokeLinejoin="round" />
      <ellipse cx={-34} cy={-18} rx={14} ry={9} fill="#ffc3e6" transform="rotate(-30 -34 -18)" />
    </g>
  ) : null;

/** AndyNope's patched-up racer, seen from the side and flying to the right. About 560 units long. */
export const AndyShipSide: FC<{p: AndyShipP}> = ({p}) => {
  const flame = p.flame ?? 1;
  const face = p.face;
  const wind = {ang: Math.PI * 1.02, amt: clamp(0.35 + flame * 0.4, 0, 0.95)};
  return (
    <g>
      {!p.dead && (p.gum ?? 0) < 0.5 ? (
        <g transform="translate(-270 0)">
          <Flame len={p.boost ? 520 * flame : 210 * flame} h={p.boost ? 46 : 32} t={p.t} kind={p.boost ? 'Cyan' : 'Warm'} />
        </g>
      ) : null}
      {/* far wing */}
      <path d="M-20,-10 L-120,-64 L-60,-66 L50,-14Z" fill={ORANGE_SH} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* crew */}
      {p.bolt ? (
        <g transform="translate(-64 -116) scale(0.43)">
          <Bolt p={{...p.bolt, t: p.t}} />
        </g>
      ) : null}
      {face ? (
        <g transform="translate(46 -122) scale(0.47)">
          <AndyHairBack f={{...face, yaw: face.yaw ?? 0.5, wind: face.wind ?? wind, t: p.t}} />
          <path d="M-60,96 Q0,84 60,96 L80,200 L-80,200Z" fill="#33364f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <AndyHead f={{goggles: true, ...face, yaw: face.yaw ?? 0.5, wind: face.wind ?? wind, t: p.t}} />
        </g>
      ) : null}
      {/* tail fin */}
      <path d="M-128,-70 L-236,-156 L-268,-150 L-206,-62Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-200,-110 L-236,-140 L-250,-136 L-222,-98Z" fill={CREAM} />
      {/* engine bell */}
      <path d="M-222,-46 L-282,-60 L-282,60 L-222,46Z" fill={METAL} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-222,10 L-282,16 L-282,60 L-222,46Z" fill={METAL_SH} />
      <path d="M-244,-52 L-244,52 M-264,-56 L-264,56" stroke={INK} strokeWidth={3} opacity={0.5} />
      <GumBlob k={p.gum ?? 0} t={p.t} />
      {/* hull */}
      <path d="M262,10 C250,-42 160,-78 40,-80 L-150,-72 C-200,-66 -228,-42 -232,-4 C-228,42 -192,66 -142,70 L60,74 C170,70 252,52 262,10Z" fill={TEAL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M262,10 C252,52 170,70 60,74 L-142,70 C-192,66 -226,44 -231,12Z" fill={CREAM} />
      <path d="M262,10 C252,52 170,70 60,74 L-142,70 C-176,67 -204,54 -220,36 C-150,56 60,58 150,48 C200,42 244,28 262,10Z" fill={CREAM_SH} />
      <path d="M263,6 L-232,6 L-231,20 L260,20Z" fill={ORANGE} />
      <path d="M40,-80 C-30,-80 -110,-76 -150,-72 C-180,-68 -204,-56 -218,-40 C-150,-60 -40,-66 60,-66 C140,-64 200,-44 236,-22 C210,-56 130,-78 40,-80Z" fill={TEAL_HI} opacity={0.75} />
      <path d="M262,10 C256,-18 232,-40 200,-56 C226,-30 232,-6 230,6 L263,6Z" fill={TEAL_SH} />
      <path d="M262,10 C250,-42 160,-78 40,-80 L-150,-72 C-200,-66 -228,-42 -232,-4 C-228,42 -192,66 -142,70 L60,74 C170,70 252,52 262,10Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* headlamp */}
      <circle cx={222} cy={-6} r={15} fill="#ffe27a" stroke={INK} strokeWidth={4.5} />
      <circle cx={218} cy={-10} r={5} fill="#fff" />
      {/* patches */}
      <g transform="rotate(-6 -110 -34)">
        <rect x={-150} y={-56} width={78} height={44} rx={5} fill={METAL} stroke={INK} strokeWidth={4} />
        {rivets([[-142, -48], [-80, -48], [-142, -20], [-80, -20]])}
      </g>
      <g transform="rotate(8 96 44)">
        <rect x={66} y={30} width={62} height={30} rx={4} fill="#b9bdd6" stroke={INK} strokeWidth={4} />
        {rivets([[73, 37], [121, 37], [73, 53], [121, 53]])}
      </g>
      <path d="M-30,-52 l26,22 M-4,-52 l-26,22" stroke="#fff3c8" strokeWidth={9} strokeLinecap="round" />
      <text x={-196} y={-8} fontFamily="Manrope, Arial" fontWeight={800} fontSize={40} fill={CREAM} stroke={INK} strokeWidth={3} paintOrder="stroke" transform="rotate(-4 -190 -10)">
        7
      </text>
      {/* cockpit rim and windscreen */}
      <path d="M-104,-76 Q0,-92 122,-74 L110,-64 Q0,-78 -96,-66Z" fill={METAL_SH} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M122,-74 C120,-112 104,-140 78,-150 C96,-122 98,-96 96,-70Z" fill="url(#glass)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      {/* near wing */}
      {p.wingOff ? (
        <path d="M-30,26 l12,16 l10,-10 l12,18 l14,-12 l8,10 L50,30Z" fill={METAL_SH} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      ) : (
        <>
          <path d="M-40,22 L-166,98 L-78,100 L70,34Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <path d="M-126,82 L-166,98 L-78,100 L-40,84Z" fill={ORANGE_SH} />
          <path d="M-40,22 L-166,98 L-78,100 L70,34Z" fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        </>
      )}
      {(p.smoke ?? 0) > 0.02 ? <Smoke t={p.t} k={p.smoke ?? 0} x={-290} y={0} /> : null}
      {p.dead ? <path d="M262,10 C250,-42 160,-78 40,-80 L-150,-72 C-200,-66 -228,-42 -232,-4 C-228,42 -192,66 -142,70 L60,74 C170,70 252,52 262,10Z" fill="#0c0822" opacity={0.6} /> : null}
      {p.extra}
    </g>
  );
};

/** Puffs of smoke streaming to the left from (x, y). */
export const Smoke: FC<{t: number; k: number; x: number; y: number; c?: string; n?: number; spread?: number}> = ({t, k, x, y, c = '#6d6787', n = 9, spread = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const life = (((t * 1.6 + i / n) % 1) + 1) % 1;
      const px = x - life * 420 * spread;
      const py = y - life * life * 120 + 30 * Math.sin(i * 2.3 + life * 4);
      return <circle key={i} cx={r1(px)} cy={r1(py)} r={r1((18 + life * 60) * k)} fill={c} opacity={r1((1 - life) * 0.75 * k)} />;
    })}
  </g>
);

/** The same ship from behind, for the chase camera. About 470 units wide. */
export const AndyShipRear: FC<{p: AndyShipP & {bank?: number}}> = ({p}) => {
  const flame = p.flame ?? 1;
  const lit = !p.dead && (p.gum ?? 0) < 0.5;
  return (
    <g transform={`rotate(${r1(p.bank ?? 0)})`}>
      {/* wings */}
      {p.wingOff ? null : <path d="M70,6 L236,40 L230,66 L60,52Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />}
      <path d="M-70,6 L-236,40 L-230,66 L-60,52Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-70,34 L-232,56 L-230,66 L-60,52Z" fill={ORANGE_SH} />
      {p.wingOff ? <path d="M64,10 l16,6 l-6,10 l18,6 l-8,10 l10,8 L60,52Z" fill={METAL_SH} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /> : <path d="M70,34 L232,56 L230,66 L60,52Z" fill={ORANGE_SH} />}
      {p.wingOff && p.boltWing ? (
        <g>
          <path d="M70,6 L236,40 L230,66 L60,52Z" fill="#b9bdd6" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
          <g transform="translate(152 -8) scale(0.4)">
            <Bolt p={{t: p.t, back: true, armL: 80, armR: 80}} />
          </g>
        </g>
      ) : null}
      {/* tail fin */}
      <path d="M-22,-66 L-2,-182 L26,-66Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      {lit ? <Glow x={0} y={22} r={(p.boost ? 300 : 190) * (0.8 + 0.25 * flame)} c={p.boost ? 'Cyan' : 'Orange'} o={0.8} /> : null}
      {/* crew from behind */}
      {p.face !== null ? (
        <g transform="translate(-4 -84)">
          <ellipse cx={0} cy={-18} rx={44} ry={42} fill="url(#andyHair)" stroke="#5b3f9b" strokeWidth={5} />
          <path d="M-40,-10 C-70,10 -84,40 -100,36 C-80,20 -60,-10 -44,-30Z M40,-10 C70,10 84,40 100,36 C80,20 60,-10 44,-30Z" fill="url(#andyHairBack)" stroke="#5b3f9b" strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M-42,-28 L-74,-46 L-46,-8Z M42,-28 L74,-46 L46,-8Z" fill="#bfcdf7" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M0,-58 C-4,-30 -2,0 -6,20 M-22,-50 C-28,-24 -26,0 -30,16 M22,-50 C28,-24 26,0 30,16" fill="none" stroke="#a58fe2" strokeWidth={3.5} strokeLinecap="round" />
        </g>
      ) : null}
      {p.bolt ? (
        <g transform="translate(58 -70)">
          <path d="M-22,-26 L-34,-52 M22,-26 L34,-52" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <circle cx={-35} cy={-54} r={7} fill="#74f3ff" stroke={INK} strokeWidth={3.5} />
          <circle cx={35} cy={-54} r={7} fill="#74f3ff" stroke={INK} strokeWidth={3.5} />
          <rect x={-34} y={-34} width={68} height={54} rx={20} fill="#f7f8ff" stroke={INK} strokeWidth={4.5} />
        </g>
      ) : null}
      {/* hull */}
      <path d="M-98,-10 C-98,-66 -54,-84 0,-84 C54,-84 98,-66 98,-10 C98,50 60,84 0,84 C-60,84 -98,50 -98,-10Z" fill={TEAL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-98,-4 C-96,52 -60,84 0,84 C60,84 96,52 98,-4 C60,14 -60,14 -98,-4Z" fill={CREAM} />
      <path d="M-98,-4 C-60,14 60,14 98,-4 L98,8 C60,26 -60,26 -98,8Z" fill={ORANGE} />
      <path d="M-70,-58 C-40,-76 40,-76 70,-58 C40,-66 -40,-66 -70,-58Z" fill={TEAL_HI} />
      <path d="M-98,-10 C-98,-66 -54,-84 0,-84 C54,-84 98,-66 98,-10 C98,50 60,84 0,84 C-60,84 -98,50 -98,-10Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* engine */}
      <circle cx={0} cy={22} r={56} fill={METAL} stroke={INK} strokeWidth={5.5} />
      <circle cx={0} cy={22} r={42} fill={lit ? (p.boost ? '#b8fbff' : '#ffd27a') : '#2a2740'} stroke={INK} strokeWidth={4.5} />
      {lit ? (
        <>
          <Glow x={0} y={22} r={(p.boost ? 92 : 70) * (0.8 + 0.25 * flame) * (0.92 + 0.08 * noise(p.t * 40))} c={p.boost ? 'Cyan' : 'Orange'} o={0.95} />
          <circle cx={0} cy={22} r={22 + 6 * noise(p.t * 50, 3)} fill="#fff" />
        </>
      ) : null}
      {(p.gum ?? 0) > 0.01 ? (
        <g transform={tf(0, 22, p.gum ?? 0)}>
          <circle r={62} fill="#ff7fc6" stroke={INK} strokeWidth={5} />
          <ellipse cx={-22} cy={-24} rx={16} ry={10} fill="#ffc3e6" transform="rotate(-30 -22 -24)" />
        </g>
      ) : null}
      {(p.smoke ?? 0) > 0.02
        ? Array.from({length: 7}, (_, i) => {
            const life = (((p.t * 1.4 + i / 7) % 1) + 1) % 1;
            return <circle key={i} cx={r1(40 * Math.sin(i * 2.1 + life * 3))} cy={r1(20 - life * 230)} r={r1((20 + life * 70) * (p.smoke ?? 0))} fill="#6d6787" opacity={r1((1 - life) * 0.7)} />;
          })
        : null}
      {p.extra}
    </g>
  );
};

/** …and head-on, flying at the camera. */
export const AndyShipFront: FC<{p: AndyShipP & {bank?: number}}> = ({p}) => (
  <g transform={`rotate(${r1(p.bank ?? 0)})`}>
    {!p.dead ? <Glow x={0} y={10} r={p.boost ? 330 : 210} c={p.boost ? 'Cyan' : 'Orange'} o={0.8} /> : null}
    <path d="M-70,6 L-246,36 L-240,62 L-60,52Z M70,6 L246,36 L240,62 L60,52Z" fill={ORANGE} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M-22,-66 L-2,-176 L26,-66Z" fill={ORANGE_SH} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    {p.bolt ? (
      <g transform="translate(62 -96) scale(0.36)">
        <Bolt p={{...p.bolt, t: p.t}} />
      </g>
    ) : null}
    {p.face ? (
      <g transform="translate(-6 -104) scale(0.5)">
        <AndyHairBack f={{...p.face, wind: p.face.wind ?? {ang: -Math.PI / 2, amt: 0.75}, t: p.t}} />
        <AndyHead f={{goggles: true, ...p.face, wind: p.face.wind ?? {ang: -Math.PI / 2, amt: 0.75}, t: p.t}} />
      </g>
    ) : null}
    <path d="M-98,-8 C-98,-62 -54,-78 0,-78 C54,-78 98,-62 98,-8 C98,52 60,86 0,86 C-60,86 -98,52 -98,-8Z" fill={TEAL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-98,0 C-96,54 -60,86 0,86 C60,86 96,54 98,0 C60,18 -60,18 -98,0Z" fill={CREAM} />
    <path d="M-98,0 C-60,18 60,18 98,0 L98,12 C60,30 -60,30 -98,12Z" fill={ORANGE} />
    <path d="M-98,-8 C-98,-62 -54,-78 0,-78 C54,-78 98,-62 98,-8 C98,52 60,86 0,86 C-60,86 -98,52 -98,-8Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-80,-52 Q0,-84 80,-52 L70,-40 Q0,-66 -70,-40Z" fill="url(#glass)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" opacity={0.85} />
    <circle cx={0} cy={18} r={30} fill={TEAL_SH} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={18} r={15} fill="#ffe27a" stroke={INK} strokeWidth={4} />
    <circle cx={-5} cy={13} r={5} fill="#fff" />
    <rect x={-62} y={40} width={44} height={22} rx={4} fill="#b9bdd6" stroke={INK} strokeWidth={4} transform="rotate(10 -40 51)" />
    {p.extra}
  </g>
);

/* ------------------------------------------------------------ Vex's ship */

export type VexShipP = {t: number; flame?: number; eyes?: VexEyes | null; cannon?: number; claw?: number; clawAng?: number; clawLen?: number; clawHolds?: ReactNode; gummed?: number; dead?: boolean; bank?: number};

const V = '#2a1d47';
const V_HI = '#4a3580';
const V_SH = '#171029';
const V_GLOW = '#ff4fb8';

/** The Black Fang from the side, flying to the right. About 620 units long. */
export const VexShipSide: FC<{p: VexShipP}> = ({p}) => {
  const flame = p.flame ?? 1;
  const claw = p.claw ?? 0;
  const cannon = p.cannon ?? 0;
  return (
    <g>
      {!p.dead ? (
        <>
          <g transform="translate(-286 -22)">
            <Flame len={260 * flame} h={20} t={p.t} kind="Hot" seed={4} />
          </g>
          <g transform="translate(-286 22)">
            <Flame len={260 * flame} h={20} t={p.t} kind="Hot" seed={9} />
          </g>
        </>
      ) : null}
      <path d="M-120,-40 L-290,-150 L-250,-36Z" fill={V_HI} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      {p.eyes !== null ? (
        <g transform="translate(72 -66) scale(0.34)">
          <Vex p={{t: p.t, eyes: p.eyes ?? 'smug', yaw: 0.6}} />
        </g>
      ) : null}
      {/* claw arm */}
      {claw > 0.01 ? (
        <g transform={`translate(60 40) rotate(${r1(p.clawAng ?? 60 - 70 * claw)})`}>
          <path d={`M0,0 L${r1((p.clawLen ?? 130) * claw)},0`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d={`M0,0 L${r1((p.clawLen ?? 130) * claw)},0`} stroke="#8d93b5" strokeWidth={13} strokeLinecap="round" />
          <g transform={`translate(${r1((p.clawLen ?? 130) * claw)} 0)`}>
            {p.clawHolds}
            <path d="M0,-6 L46,-40 L62,-22 L26,0 L62,22 L46,40 L0,6Z" fill="#c9cde4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        </g>
      ) : null}
      {/* hull */}
      <path d="M330,2 L150,-34 L-110,-52 L-262,-36 L-290,0 L-262,36 L-110,48 L150,30Z" fill={V} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M330,2 L150,30 L-110,48 L-262,36 L-286,6Z" fill={V_SH} />
      <path d="M150,-34 L-110,-52 L-240,-38 L-110,-40 L150,-22 L300,0 L330,2Z" fill={V_HI} />
      <path d="M300,2 L-280,2" stroke={V_GLOW} strokeWidth={6} strokeLinecap="round" />
      <path d="M330,2 L150,-34 L-110,-52 L-262,-36 L-290,0 L-262,36 L-110,48 L150,30Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* canopy */}
      <path d="M150,-34 C130,-78 60,-90 20,-74 L-20,-46Z" fill="#b01d79" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.6} />
      <path d="M128,-46 C110,-70 70,-78 40,-70" fill="none" stroke="#ff9fe0" strokeWidth={5} strokeLinecap="round" />
      {/* engines */}
      <path d="M-250,-40 L-292,-42 L-292,-4 L-250,-6Z M-250,6 L-292,4 L-292,42 L-250,40Z" fill="#6c6f93" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* lower fin */}
      <path d="M-60,46 L-200,120 L-170,44Z" fill={V_HI} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      {/* gum cannon under the belly */}
      {cannon > 0.01 ? (
        <g transform={`translate(40 ${r1(34 + 26 * cannon)})`}>
          <rect x={-40} y={-16} width={80} height={36} rx={12} fill="#6c6f93" stroke={INK} strokeWidth={5} />
          <rect x={-86} y={-9} width={56} height={22} rx={6} fill="#ff7fc6" stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {(p.gummed ?? 0) > 0.01 ? (
        <g transform={tf(-290, 0, p.gummed ?? 0)}>
          <path d="M20,-70 C-50,-80 -90,-40 -84,8 C-80,58 -40,80 14,68 C44,60 50,-64 20,-70Z" fill="#ff7fc6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={-44} cy={-24} rx={18} ry={11} fill="#ffc3e6" transform="rotate(-30 -44 -24)" />
        </g>
      ) : null}
    </g>
  );
};

export const VexShipRear: FC<{p: VexShipP}> = ({p}) => {
  const lit = !p.dead;
  return (
    <g transform={`rotate(${r1(p.bank ?? 0)})`}>
      <path d="M-60,0 L-290,70 L-270,96 L-40,40Z M60,0 L290,70 L270,96 L40,40Z" fill={V_HI} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-12,-40 L0,-150 L14,-40Z" fill="#a3123f" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M-150,10 L-90,-44 L90,-44 L150,10 L96,56 L-96,56Z" fill={V} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-150,10 L150,10 L96,56 L-96,56Z" fill={V_SH} />
      <path d="M-140,10 L140,10" stroke={V_GLOW} strokeWidth={6} strokeLinecap="round" />
      <path d="M-150,10 L-90,-44 L90,-44 L150,10 L96,56 L-96,56Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-50,-44 Q0,-84 50,-44Z" fill="#b01d79" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[-64, 64].map((x) => (
        <g key={x}>
          <circle cx={x} cy={14} r={38} fill="#6c6f93" stroke={INK} strokeWidth={5} />
          <circle cx={x} cy={14} r={26} fill={lit ? '#ffb3e6' : '#241a3d'} stroke={INK} strokeWidth={4} />
          {lit ? (
            <>
              <Glow x={x} y={14} r={96 * (0.9 + 0.1 * noise(p.t * 44, x))} c="Hot" o={0.95} />
              <circle cx={x} cy={14} r={12} fill="#fff" />
            </>
          ) : null}
        </g>
      ))}
      {(p.gummed ?? 0) > 0.01 ? (
        <g transform={tf(0, 14, p.gummed ?? 0)}>
          <path d="M-130,-30 C-120,-80 120,-80 130,-30 C150,40 90,90 0,86 C-90,90 -150,40 -130,-30Z" fill="#ff7fc6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={-60} cy={-30} rx={26} ry={14} fill="#ffc3e6" transform="rotate(-24 -60 -30)" />
        </g>
      ) : null}
    </g>
  );
};

/* -------------------------------------------------------------- the field */

export type RivalKind = 'tank' | 'twin' | 'needle';
const RIVAL: Record<RivalKind, {main: string; sh: string; hi: string; trim: string; flame: FlameKind}> = {
  tank: {main: '#69c04f', sh: '#3f8f3a', hi: '#a9e88a', trim: '#ffd84f', flame: 'Warm'},
  twin: {main: '#ffcf3f', sh: '#e09a1f', hi: '#fff0a8', trim: '#4b63d8', flame: 'Cyan'},
  needle: {main: '#f4f6ff', sh: '#bfc6e6', hi: '#ffffff', trim: '#ff4d5e', flame: 'Warm'},
};

export const RivalSide: FC<{kind: RivalKind; t: number; flame?: number; stuck?: number}> = ({kind, t, flame = 1}) => {
  const c = RIVAL[kind];
  const line = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const};
  const pilot = (x: number, y: number) => (
    <g transform={tf(x, y)}>
      <circle r={26} fill={c.trim} stroke={INK} strokeWidth={5} />
      <path d="M-4,-12 L24,-10 L24,6 L-4,8Z" fill="#20244a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  if (kind === 'tank') {
    return (
      <g>
        <g transform="translate(-250 0)">
          <Flame len={230 * flame} h={44} t={t} kind={c.flame} seed={1} />
        </g>
        {pilot(60, -92)}
        <path d="M-250,-70 L120,-84 L250,-30 L270,40 L210,84 L-250,84Z" fill={c.main} {...line} />
        <path d="M-250,30 L268,30 L270,40 L210,84 L-250,84Z" fill={c.sh} />
        <path d="M250,-30 L300,-20 L310,60 L270,40Z" fill="#8d93b5" {...line} />
        <path d="M-250,-70 L120,-84 L250,-30 L270,40 L210,84 L-250,84Z" fill="none" {...line} />
        <path d="M110,-84 Q140,-124 60,-128 L0,-84Z" fill="url(#glass)" {...line} strokeWidth={4.5} />
        <rect x={-180} y={-40} width={150} height={50} rx={8} fill={c.trim} {...line} strokeWidth={4.5} />
        <path d="M-160,-40 L-130,10 M-110,-40 L-80,10 M-60,-40 L-40,-6" stroke={INK} strokeWidth={9} />
        <path d="M-250,-60 L-282,-70 L-282,74 L-250,70Z" fill="#6c6f93" {...line} strokeWidth={5} />
      </g>
    );
  }
  if (kind === 'twin') {
    return (
      <g>
        {[-52, 52].map((y, i) => (
          <g key={y} transform={`translate(-210 ${y})`}>
            <Flame len={220 * flame} h={22} t={t} kind={c.flame} seed={i + 2} />
          </g>
        ))}
        <path d="M-90,-52 L-90,52" stroke={INK} strokeWidth={30} />
        <path d="M-90,-52 L-90,52" stroke={c.trim} strokeWidth={19} />
        {pilot(60, -84)}
        {[-52, 52].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d="M260,0 C200,-34 80,-40 -200,-34 L-220,0 L-200,34 C80,40 200,34 260,0Z" fill={c.main} {...line} />
            <path d="M260,0 C200,34 80,40 -200,34 L-218,4Z" fill={c.sh} />
            <path d="M260,0 C200,-34 80,-40 -200,-34 L-220,0 L-200,34 C80,40 200,34 260,0Z" fill="none" {...line} />
            <path d="M120,-30 L60,-30 L80,30 L140,30Z" fill={c.trim} opacity={0.9} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <g transform="translate(-290 0)">
        <Flame len={280 * flame} h={22} t={t} kind={c.flame} seed={6} />
      </g>
      {pilot(10, -52)}
      <path d="M-150,-30 L-250,-110 L-270,-104 L-210,-26Z M-150,30 L-250,110 L-270,104 L-210,26Z" fill={c.trim} {...line} strokeWidth={5.5} />
      <path d="M340,0 C240,-30 60,-40 -260,-30 L-292,0 L-260,30 C60,40 240,30 340,0Z" fill={c.main} {...line} />
      <path d="M340,0 C240,30 60,40 -260,30 L-290,3Z" fill={c.sh} />
      <path d="M200,-22 L60,-34 L60,34 L200,22Z" fill={c.trim} />
      <path d="M340,0 C240,-30 60,-40 -260,-30 L-292,0 L-260,30 C60,40 240,30 340,0Z" fill="none" {...line} />
      <path d="M70,-36 Q40,-72 -20,-38Z" fill="url(#glass)" {...line} strokeWidth={4.5} />
    </g>
  );
};

export const RivalRear: FC<{kind: RivalKind; t: number; bank?: number}> = ({kind, t, bank = 0}) => {
  const c = RIVAL[kind];
  const line = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const};
  const glow = c.flame === 'Cyan' ? 'Cyan' : 'Orange';
  const engine = (x: number, y: number, r: number, i: number) => (
    <g key={i}>
      <circle cx={x} cy={y} r={r} fill="#6c6f93" stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={y} r={r * 0.68} fill={c.flame === 'Cyan' ? '#c4fbff' : '#ffd98a'} stroke={INK} strokeWidth={4} />
      <Glow x={x} y={y} r={r * 2.4 * (0.9 + 0.1 * noise(t * 40, i))} c={glow} o={0.9} />
      <circle cx={x} cy={y} r={r * 0.3} fill="#fff" />
    </g>
  );
  let body: ReactNode;
  if (kind === 'tank') {
    body = (
      <>
        <rect x={-150} y={-90} width={300} height={180} rx={30} fill={c.main} {...line} />
        <path d="M-150,20 L150,20 L150,60 Q150,90 120,90 L-120,90 Q-150,90 -150,60Z" fill={c.sh} />
        <rect x={-150} y={-90} width={300} height={180} rx={30} fill="none" {...line} />
        <rect x={-90} y={-126} width={180} height={50} rx={18} fill={c.trim} {...line} strokeWidth={5} />
        {engine(-70, 20, 52, 0)}
        {engine(70, 20, 52, 1)}
      </>
    );
  } else if (kind === 'twin') {
    body = (
      <>
        <rect x={-120} y={-12} width={240} height={26} fill={c.trim} {...line} strokeWidth={5} />
        <circle cx={0} cy={-34} r={30} fill={c.trim} {...line} strokeWidth={5} />
        {[-130, 130].map((x, i) => (
          <g key={x}>
            <circle cx={x} cy={0} r={64} fill={c.main} {...line} />
            <path d={`M${x - 64},6 A64,64 0 0 0 ${x + 64},6Z`} fill={c.sh} />
            <circle cx={x} cy={0} r={64} fill="none" {...line} />
            {engine(x, 4, 36, i)}
          </g>
        ))}
      </>
    );
  } else {
    body = (
      <>
        <path d="M-40,0 L-210,-80 L-200,-56 L-30,26Z M40,0 L210,-80 L200,-56 L30,26Z M-40,10 L-210,90 L-200,66 L-30,-10Z M40,10 L210,90 L200,66 L30,-10Z" fill={c.trim} {...line} strokeWidth={5.5} />
        <circle cx={0} cy={0} r={70} fill={c.main} {...line} />
        <path d="M-70,6 A70,70 0 0 0 70,6Z" fill={c.sh} />
        <circle cx={0} cy={0} r={70} fill="none" {...line} />
        {engine(0, 6, 42, 0)}
      </>
    );
  }
  return <g transform={`rotate(${r1(bank)})`}>{body}</g>;
};

/* ---------------------------------------------------- the prize starship */

/** The Stardancer, first prize of the Grand Prix. About 900 units long, nose to the right. */
export const PrizeShip: FC<{t: number; holo?: boolean; flame?: number}> = ({t, holo = false, flame = 0}) => {
  const hull = 'M460,10 C400,-40 250,-74 60,-78 L-300,-62 C-380,-54 -430,-30 -440,6 C-430,40 -380,62 -300,66 L80,70 C260,66 400,48 460,10Z';
  const wing = 'M-60,30 L-330,150 L-250,154 L-110,150 L140,44Z';
  const fin = 'M-200,-62 L-380,-200 L-430,-196 L-330,-56Z';
  if (holo) {
    return (
      <g fill="rgba(127,244,255,0.16)" stroke="#9ff7ff" strokeWidth={5} strokeLinejoin="round">
        <path d={fin} />
        <path d={hull} />
        <path d="M250,-70 C210,-112 120,-124 60,-110 L0,-78Z" />
        <path d={wing} />
        <path d="M440,10 L-430,10 M-300,-62 L-300,66 M60,-78 L80,70" strokeWidth={2.5} opacity={0.7} />
        {Array.from({length: 9}, (_, i) => (
          <path key={i} d={`M-460,${-190 + ((i * 45 + t * 60) % 360)} L480,${-190 + ((i * 45 + t * 60) % 360)}`} strokeWidth={2} opacity={0.22} />
        ))}
      </g>
    );
  }
  return (
    <g>
      {flame > 0.02
        ? [-34, 0, 34].map((y, i) => (
            <g key={y} transform={`translate(-438 ${y + 4})`}>
              <Flame len={420 * flame} h={20} t={t} kind="Cyan" seed={i + 11} />
            </g>
          ))
        : null}
      <path d={fin} fill="#ffcf5a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-400,-50 L-456,-56 L-456,62 L-400,56Z" fill="#8d93b5" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d={hull} fill="#fbfbff" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <path d="M460,10 C400,48 260,66 80,70 L-300,66 C-380,62 -428,42 -439,12Z" fill="#cfd6f2" />
      <path d="M458,6 L-440,6 L-439,22 L452,22Z" fill="#ffcf5a" />
      <path d="M60,-78 C-80,-76 -220,-68 -300,-62 C-350,-56 -396,-44 -420,-26 C-300,-52 -100,-62 80,-62 C220,-60 340,-36 420,-8 C360,-50 220,-76 60,-78Z" fill="#ffffff" />
      <path d={hull} fill="none" stroke={INK} strokeWidth={6.5} strokeLinejoin="round" />
      <path d="M250,-70 C210,-112 120,-124 60,-110 L0,-78Z" fill="url(#glass)" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M210,-84 C180,-104 130,-110 90,-104" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      {[-240, -160, -80].map((x) => (
        <circle key={x} cx={x} cy={-26} r={15} fill="url(#glass)" stroke={INK} strokeWidth={4.5} />
      ))}
      <path d={wing} fill="#fbfbff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-250,130 L-330,150 L-250,154 L-110,150 L-80,128Z" fill="#ffcf5a" />
      <path d={wing} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {Array.from({length: 5}, (_, i) => (
        <circle key={i} cx={380 - i * 190} cy={40} r={6} fill="#7ff4ff" opacity={0.5 + 0.5 * Math.sin(t * 6 + i)} />
      ))}
      <Glow x={300} y={-60} r={60 + 20 * hash(Math.floor(t * 3))} c="White" o={0.35} />
    </g>
  );
};
