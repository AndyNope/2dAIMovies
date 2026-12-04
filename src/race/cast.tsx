import type {FC, ReactNode} from 'react';
import {ANDY_COLORS as A, AndyHairBack, AndyHead, type Face} from './andy';
import {Glow, INK, Sparkle, tf} from './kit';
import {lerp, r1, type Pt} from './time';

/* ------------------------------------------------------------------ Bolt */

export type BoltEyes = 'happy' | 'open' | 'wide' | 'angry' | 'squeeze' | 'heart' | 'sad' | 'star' | 'wink' | 'off' | 'low';
export type BoltMouth = 'smile' | 'open' | 'o' | 'flat' | 'zig' | 'none';
export type BoltP = {
  eyes?: BoltEyes;
  mouth?: BoltMouth;
  /** Arm angles in degrees: 0 hangs down, 90 points sideways, 180 straight up. */
  armL?: number;
  armR?: number;
  tilt?: number;
  /** Hover jet under the feet, 0…1. */
  jet?: number;
  look?: Pt;
  t: number;
  /** Something Bolt holds in the right hand. */
  held?: ReactNode;
  /** Seen from behind: no face. */
  back?: boolean;
};

const BOLT_W = '#f7f8ff';
const BOLT_SH = '#cdd3ef';
const BOLT_J = '#7d8bc9';
const SCREEN = '#191b38';

const boltEyes = (kind: BoltEyes, look: Pt, t: number) => {
  const c = '#74f3ff';
  const lx = look[0] * 7;
  const ly = look[1] * 5;
  const stroke = {fill: 'none', stroke: c, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (kind) {
    case 'happy':
      return <path d={`M${-46 + lx},${2 + ly} Q${-32 + lx},${-22 + ly} ${-18 + lx},${2 + ly} M${18 + lx},${2 + ly} Q${32 + lx},${-22 + ly} ${46 + lx},${2 + ly}`} {...stroke} />;
    case 'wide':
      return (
        <g fill={c}>
          <circle cx={-32 + lx} cy={-6 + ly} r={15} />
          <circle cx={32 + lx} cy={-6 + ly} r={15} />
          <circle cx={-36 + lx} cy={-11 + ly} r={5} fill="#fff" />
          <circle cx={28 + lx} cy={-11 + ly} r={5} fill="#fff" />
        </g>
      );
    case 'angry':
      return (
        <g fill={c}>
          <path d={`M${-48 + lx},${-16 + ly} L${-16 + lx},${-4 + ly} L${-18 + lx},${8 + ly} L${-46 + lx},${6 + ly}Z`} />
          <path d={`M${48 + lx},${-16 + ly} L${16 + lx},${-4 + ly} L${18 + lx},${8 + ly} L${46 + lx},${6 + ly}Z`} />
        </g>
      );
    case 'squeeze':
      return <path d="M-46,-18 L-22,-6 L-46,6 M46,-18 L22,-6 L46,6" {...stroke} />;
    case 'heart':
      return (
        <g fill="#ff7fc8">
          {[-32, 32].map((x) => (
            <path key={x} transform={tf(x, -6, 1 + 0.12 * Math.sin(t * 14))} d="M0,12 C-22,-4 -12,-20 0,-9 C12,-20 22,-4 0,12Z" />
          ))}
        </g>
      );
    case 'sad':
      return <path d={`M-46,-10 Q-32,6 -18,-4 M18,-4 Q32,6 46,-10`} {...stroke} />;
    case 'star':
      return (
        <>
          <Sparkle x={-32} y={-6} r={19} c={c} rot={t * 90} />
          <Sparkle x={32} y={-6} r={19} c={c} rot={-t * 90} />
        </>
      );
    case 'wink':
      return (
        <>
          <ellipse cx={-32} cy={-6} rx={10} ry={14} fill={c} />
          <path d="M18,2 Q32,-22 46,2" {...stroke} />
        </>
      );
    case 'off':
      return null;
    case 'low':
      return (
        <g fill="none" stroke="#ff5d6e" strokeWidth={6} strokeLinejoin="round" opacity={0.55 + 0.45 * Math.sin(t * 9)}>
          <rect x={-30} y={-16} width={54} height={28} rx={5} />
          <path d="M28,-6 L28,2" strokeWidth={9} />
          <rect x={-24} y={-10} width={10} height={16} fill="#ff5d6e" stroke="none" />
        </g>
      );
    default:
      return (
        <g fill={c}>
          <ellipse cx={-32 + lx} cy={-6 + ly} rx={10} ry={14} />
          <ellipse cx={32 + lx} cy={-6 + ly} rx={10} ry={14} />
        </g>
      );
  }
};

const boltMouth = (kind: BoltMouth) => {
  const c = '#74f3ff';
  const stroke = {fill: 'none', stroke: c, strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (kind) {
    case 'open':
      return <path d="M-14,18 Q0,22 14,18 Q10,38 0,38 Q-10,38 -14,18Z" fill={c} />;
    case 'o':
      return <ellipse cx={0} cy={26} rx={7} ry={9} {...stroke} />;
    case 'flat':
      return <path d="M-10,26 L10,26" {...stroke} />;
    case 'zig':
      return <path d="M-18,26 L-9,20 L0,28 L9,20 L18,26" {...stroke} />;
    case 'none':
      return null;
    default:
      return <path d="M-12,20 Q0,32 12,20" {...stroke} />;
  }
};

/** Bolt, the little robot. Origin: middle of the head; he is about 250 units tall. */
export const Bolt: FC<{p: BoltP}> = ({p}) => {
  const arm = (side: 1 | -1, deg: number) => {
    const a = (deg * Math.PI) / 180;
    const sx = side * 58;
    const sy = 96;
    const ex = sx + side * Math.sin(a) * 44;
    const ey = sy + Math.cos(a) * 44;
    const bend = a + 0.5 * Math.sin(a);
    const hx = ex + side * Math.sin(bend) * 42;
    const hy = ey + Math.cos(bend) * 42;
    const d = `M${r1(sx)},${sy} L${r1(ex)},${r1(ey)} L${r1(hx)},${r1(hy)}`;
    return (
      <g key={side}>
        <path d={d} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d={d} fill="none" stroke={BOLT_W} strokeWidth={21} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={r1(ex)} cy={r1(ey)} r={9} fill={BOLT_J} />
        {side === 1 && p.held ? <g transform={tf(hx, hy, 1, (-bend * 180) / Math.PI)}>{p.held}</g> : null}
        <circle cx={r1(hx)} cy={r1(hy)} r={17} fill={BOLT_W} stroke={INK} strokeWidth={4.5} />
        <circle cx={r1(hx)} cy={r1(hy)} r={7} fill={BOLT_J} />
      </g>
    );
  };
  const jet = p.jet ?? 0;
  return (
    <g transform={`rotate(${r1(p.tilt ?? 0)} 0 60)`}>
      {jet > 0.02 ? (
        <>
          <Glow x={0} y={205} r={70 * jet} c="Cyan" o={0.9} sy={0.6} />
          <path d={`M-26,186 Q0,${r1(200 + 60 * jet + 10 * Math.sin(p.t * 40))} 26,186Z`} fill="#bff9ff" opacity={0.9} />
        </>
      ) : null}
      {/* legs */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 22},150 L${s * 25},180`} stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d={`M${s * 22},150 L${s * 25},180`} stroke={BOLT_W} strokeWidth={21} strokeLinecap="round" />
          <path d={`M${s * 25 - 17},188 Q${s * 25},170 ${s * 25 + 17},188 Z`} fill={BOLT_J} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        </g>
      ))}
      {arm(-1, p.armL ?? 12)}
      {/* body */}
      <path d="M-50,84 Q0,70 50,84 L42,150 Q0,166 -42,150Z" fill={BOLT_W} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M20,80 Q40,82 50,84 L42,150 Q30,156 16,158Z" fill={BOLT_SH} />
      <path d="M-15,102 L15,102 L0,128Z" fill="#74f3ff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {arm(1, p.armR ?? 12)}
      {/* antennae */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M${s * 84},-20 L${s * 112},-70`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d={`M${s * 84},-20 L${s * 112},-70`} stroke={BOLT_J} strokeWidth={6} strokeLinecap="round" />
          <circle cx={s * 113} cy={-74} r={11} fill="#74f3ff" stroke={INK} strokeWidth={4.5} />
          <rect x={s * 92 - 13} y={-30} width={26} height={50} rx={10} fill={BOLT_SH} stroke={INK} strokeWidth={4.5} />
        </g>
      ))}
      {/* head */}
      <rect x={-88} y={-68} width={176} height={136} rx={50} fill={BOLT_W} stroke={INK} strokeWidth={5.5} />
      <path d="M52,-62 C80,-50 88,-20 88,18 C88,46 70,66 40,68 C66,50 74,10 52,-62Z" fill={BOLT_SH} />
      {p.back ? (
        <rect x={-34} y={-30} width={68} height={40} rx={10} fill={BOLT_SH} stroke={INK} strokeWidth={4.5} />
      ) : (
        <>
          <rect x={-68} y={-46} width={136} height={92} rx={32} fill={SCREEN} stroke={INK} strokeWidth={4.5} />
          <path d="M-56,-20 Q-50,-36 -30,-38" fill="none" stroke="#3d4273" strokeWidth={5} strokeLinecap="round" />
          {boltEyes(p.eyes ?? 'happy', p.look ?? [0, 0], p.t)}
          {boltMouth(p.mouth ?? 'smile')}
        </>
      )}
    </g>
  );
};

/* ------------------------------------------------------------------- Vex */

export type VexEyes = 'smug' | 'angry' | 'shock' | 'laugh' | 'dizzy' | 'glare';
export type VexP = {eyes?: VexEyes; yaw?: number; tilt?: number; t: number; glow?: number};

const VEX = '#241a3d';
const VEX_HI = '#43306e';
const VEX_SH = '#150e27';
const VEX_RED = '#a3123f';

/** Baron Vex, the champion who cheats. Origin: middle of the helmet. */
export const Vex: FC<{p: VexP}> = ({p}) => {
  const yaw = p.yaw ?? 0;
  const sh = yaw * 26;
  const eyes = p.eyes ?? 'smug';
  const eye = (s: 1 | -1) => {
    const x = s * 40 * (1 - 0.25 * s * yaw) + sh;
    const flip = `translate(${r1(x)} 2) scale(${s} 1)`;
    switch (eyes) {
      case 'angry':
      case 'glare':
        return <path key={s} transform={flip} d="M-24,-14 L22,4 L18,16 L-22,10Z" fill="#fff" />;
      case 'shock':
        return <circle key={s} cx={r1(x)} cy={2} r={12} fill="none" stroke="#fff" strokeWidth={6} />;
      case 'laugh':
        return <path key={s} transform={flip} d="M-22,10 Q0,-18 22,10" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" />;
      case 'dizzy':
        return <path key={s} transform={flip} d="M-16,-12 L16,14 M16,-12 L-16,14" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />;
      default:
        return <path key={s} transform={flip} d="M-24,-2 L22,-2 Q20,16 0,16 Q-20,16 -24,-2Z" fill="#fff" />;
    }
  };
  return (
    <g transform={`rotate(${r1(p.tilt ?? 0)} 0 120)`}>
      {/* cape and shoulders */}
      <path d="M-250,470 C-240,300 -190,200 -70,160 L70,160 C190,200 240,300 250,470Z" fill={VEX_RED} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-150,470 C-140,330 -110,240 -60,190 L60,190 C110,240 140,330 150,470Z" fill={VEX} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-70,160 L-150,90 L-112,200Z M70,160 L150,90 L112,200Z" fill={VEX_HI} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-22,300 L0,340 L22,300 L0,260Z" fill="#ff4fb0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* neck */}
      <rect x={-46} y={96} width={92} height={80} rx={18} fill={VEX_SH} stroke={INK} strokeWidth={5} />
      {/* helmet */}
      <path d="M-104,-10 L-178,-128 L-92,-76Z M104,-10 L178,-128 L92,-76Z" fill={VEX_HI} stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d={`M-108,0 C-112,-92 -60,-128 0,-128 C60,-128 112,-92 108,0 C106,70 ${r1(70 + sh * 0.4)},122 ${r1(sh * 0.7)},128 C${r1(-70 + sh * 0.4)},122 -106,70 -108,0Z`} fill={VEX} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-86,-60 C-70,-100 -30,-116 6,-116 C-30,-104 -60,-86 -72,-44Z" fill={VEX_HI} />
      <path d={`M${r1(sh * 0.5)},-128 L${r1(sh * 0.5 - 10)},-176 L${r1(sh * 0.5 + 16)},-128Z`} fill={VEX_RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* visor */}
      <path d={`M${r1(-96 + sh * 0.4)},-26 L${r1(96 + sh * 0.4)},-26 L${r1(84 + sh * 0.5)},30 L${r1(18 + sh)},38 L${r1(sh)},26 L${r1(-18 + sh)},38 L${r1(-84 + sh * 0.5)},30Z`} fill="#e21f8e" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d={`M${r1(-90 + sh * 0.4)},-22 L${r1(90 + sh * 0.4)},-22 L${r1(88 + sh * 0.4)},-10 L${r1(-88 + sh * 0.4)},-10Z`} fill="#ff7fd0" opacity={0.7} />
      {p.glow ? <Glow x={sh} y={2} r={150 * p.glow} c="Hot" o={0.7} sy={0.5} /> : null}
      {eye(-1)}
      {eye(1)}
      {/* mouth grill */}
      <path d={`M${r1(-40 + sh * 0.8)},62 L${r1(40 + sh * 0.8)},62 L${r1(28 + sh * 0.8)},102 L${r1(-28 + sh * 0.8)},102Z`} fill={VEX_SH} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M${r1(-24 + sh * 0.8)},72 L${r1(24 + sh * 0.8)},72 M${r1(-20 + sh * 0.8)},82 L${r1(20 + sh * 0.8)},82 M${r1(-16 + sh * 0.8)},92 L${r1(16 + sh * 0.8)},92`} stroke={VEX_HI} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/* ----------------------------------------------------------- Andy, whole */

export type Pose = {
  /** [shoulder, elbow] in degrees; 0 hangs down, positive lifts the arm away from the body. */
  armL?: Pt;
  armR?: Pt;
  /** [hip, knee] in degrees; positive hip swings the leg outwards. */
  legL?: Pt;
  legR?: Pt;
  lean?: number;
  tilt?: number;
  /** Lowers the hips (crouch), in units. */
  crouch?: number;
  back?: boolean;
  /** Something in the raised right hand. */
  held?: ReactNode;
};

const rad = (d: number) => (d * Math.PI) / 180;

const chain = (s: Pt, side: number, a1: number, l1: number, a2: number, l2: number): [Pt, Pt, Pt] => {
  const e: Pt = [s[0] + side * Math.sin(rad(a1)) * l1, s[1] + Math.cos(rad(a1)) * l1];
  const h: Pt = [e[0] + side * Math.sin(rad(a1 + a2)) * l2, e[1] + Math.cos(rad(a1 + a2)) * l2];
  return [s, e, h];
};

const tube = (pts: Pt[], w: number, fill: string, key: string) => {
  const d = `M${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')}`;
  return (
    <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 9} />
      <path d={d} stroke={fill} strokeWidth={w} />
    </g>
  );
};

/** AndyNope from head to toe. Origin: between the feet; she is about 480 units tall. */
export const AndyFigure: FC<{f: Face; pose?: Pose}> = ({f, pose = {}}) => {
  const crouch = pose.crouch ?? 0;
  const hipY = -150 + crouch;
  const back = pose.back ?? false;
  const legL = pose.legL ?? [4, 0];
  const legR = pose.legR ?? [4, 0];
  const armL = pose.armL ?? [10, 8];
  const armR = pose.armR ?? [10, 8];
  // legs: keep the feet on the ground while the hips sink
  const leg = (side: 1 | -1, a: Pt) => {
    const [s, k, foot] = chain([side * 22, hipY], side, a[0] + crouch * 0.35, 76, a[1] - crouch * 0.7, 74);
    return (
      <g key={side}>
        {tube([s, k, foot], 40, A.CARGO, 'leg')}
        <path d={`M${r1(k[0] - side * 16)},${r1(k[1] - 4)} l${side * 14},10`} stroke={A.CARGO_SH} strokeWidth={5} strokeLinecap="round" />
        <path
          d={`M${r1(foot[0] - 24)},${r1(foot[1] - 22)} L${r1(foot[0] + 24)},${r1(foot[1] - 22)} L${r1(foot[0] + (back ? 26 : 30 * side + 6))},${r1(foot[1] + 14)} L${r1(foot[0] - (back ? 26 : -30 * side + 6))},${r1(foot[1] + 14)}Z`}
          fill={A.BOOT}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      </g>
    );
  };
  const arm = (side: 1 | -1, a: Pt) => {
    const [s, e, h] = chain([side * 46, -268 + crouch], side, a[0], 66, a[1], 62);
    return (
      <g key={side}>
        {tube([s, e, h], 34, A.JACKET, 'arm')}
        {side === 1 && pose.held ? <g transform={tf(h[0], h[1])}>{pose.held}</g> : null}
        <circle cx={r1(h[0])} cy={r1(h[1])} r={17} fill={A.SKIN} stroke={INK} strokeWidth={4.5} />
      </g>
    );
  };
  const headAt = `translate(0 ${-352 + crouch}) scale(0.64) rotate(${r1(pose.tilt ?? 0)} 0 96)`;
  return (
    <g transform={`rotate(${r1(pose.lean ?? 0)})`}>
      {!back ? (
        <g transform={headAt}>
          <AndyHairBack f={f} />
        </g>
      ) : null}
      {leg(-1, legL)}
      {leg(1, legR)}
      <g transform={`translate(0 ${crouch})`}>
        {/* neck */}
        <rect x={-13} y={-300} width={26} height={30} fill={A.SKIN} stroke={INK} strokeWidth={4} />
        {/* hips and jumper */}
        <path d="M-40,-176 L40,-176 L46,-140 Q0,-126 -46,-140Z" fill={A.CARGO} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M-34,-284 Q0,-270 34,-284 L44,-170 Q0,-158 -44,-170Z" fill={A.KNIT} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {back ? (
          <path d="M-52,-286 Q0,-300 52,-286 L58,-168 Q0,-154 -58,-168Z" fill={A.JACKET} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        ) : (
          <>
            <path d="M-20,-290 C-44,-290 -56,-280 -58,-262 L-60,-166 L-28,-160 L-22,-240Z" fill={A.JACKET} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M20,-290 C44,-290 56,-280 58,-262 L60,-166 L28,-160 L22,-240Z" fill={A.JACKET} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-20,-290 L-30,-246 L-48,-270Z M20,-290 L30,-246 L48,-270Z" fill={A.JACKET_HI} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </>
        )}
        <path d={back ? 'M30,-286 L46,-280 L-40,-164 L-56,-172Z' : 'M-34,-284 L-18,-290 L52,-170 L36,-162Z'} fill={A.STRAP} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <g transform={`translate(${back ? -62 : 58} -168)`}>
          <rect x={-30} y={-6} width={60} height={50} rx={10} fill="#75653a" stroke={INK} strokeWidth={5} />
          <path d="M-30,10 Q0,26 30,10 L30,2 Q30,-6 22,-6 L-22,-6 Q-30,-6 -30,2Z" fill={A.STRAP} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <rect x={-6} y={12} width={12} height={12} rx={3} fill="#d8c98a" stroke={INK} strokeWidth={3} />
        </g>
      </g>
      {armL[0] <= 95 ? arm(-1, armL) : null}
      {armR[0] <= 95 ? arm(1, armR) : null}
      <g transform={headAt}>
        {back ? (
          <>
            <AndyHairBack f={f} />
            {[-1, 1].map((s) => (
              <path key={s} d={`M${s * 84},-10 C${s * 106},-26 ${s * 130},-40 ${s * 150},-46 C${s * 138},-18 ${s * 118},22 ${s * 84},42Z`} fill={A.SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            ))}
            <path d="M-100,-6 C-104,-84 -60,-120 0,-120 C60,-120 104,-84 100,-6 C100,60 60,104 0,104 C-60,104 -100,60 -100,-6Z" fill="url(#andyHair)" stroke={A.HAIR_LINE} strokeWidth={5.5} />
            <path d="M0,-118 C-8,-60 -6,20 -14,100 M-52,-100 C-66,-40 -62,30 -70,70 M52,-100 C66,-40 62,30 70,70" fill="none" stroke={A.HAIR_SH} strokeWidth={4} strokeLinecap="round" />
          </>
        ) : (
          <AndyHead f={f} />
        )}
      </g>
      {armL[0] > 95 ? arm(-1, armL) : null}
      {armR[0] > 95 ? arm(1, armR) : null}
    </g>
  );
};

/** Handy poses. */
export const POSES = {
  stand: {} as Pose,
  cheer: {armL: [138, 24], armR: [138, 24], legL: [10, 0], legR: [10, 0]} as Pose,
  fist: {armL: [14, 20], armR: [140, 40]} as Pose,
  hips: {armL: [50, -110], armR: [50, -110]} as Pose,
  lookUp: {armL: [8, 6], armR: [8, 6], tilt: -6} as Pose,
};

export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const m = (x: Pt | undefined, y: Pt | undefined, d: Pt): Pt => [lerp((x ?? d)[0], (y ?? d)[0], k), lerp((x ?? d)[1], (y ?? d)[1], k)];
  return {
    armL: m(a.armL, b.armL, [10, 8]),
    armR: m(a.armR, b.armR, [10, 8]),
    legL: m(a.legL, b.legL, [4, 0]),
    legR: m(a.legR, b.legR, [4, 0]),
    lean: lerp(a.lean ?? 0, b.lean ?? 0, k),
    tilt: lerp(a.tilt ?? 0, b.tilt ?? 0, k),
    crouch: lerp(a.crouch ?? 0, b.crouch ?? 0, k),
    back: k < 0.5 ? a.back : b.back,
    held: k < 0.5 ? a.held : b.held,
  };
};
