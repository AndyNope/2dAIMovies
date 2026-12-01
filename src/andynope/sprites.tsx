import type {FC} from 'react';
import {INK, Pix, S, memo, rnd, type Spr} from './engine';

/* ---------------------------------------------------------------- palette */

export const P = {
  hairL: '#e3e6f8',
  hairM: '#b5aae3',
  hairP: '#d79fe2',
  hairD: '#8377bd',
  skin: '#d2eaf8',
  skinD: '#a8cbe6',
  glow: '#7ff3f0',
  eye: '#3a2f6b',
  iris: '#8a6be6',
  white: '#ffffff',
  blush: '#f29cc2',
  mouth: '#b5567f',
  jacket: '#33455f',
  jacketD: '#202d44',
  jacketL: '#52709a',
  shirt: '#eddfc0',
  pants: '#5f7447',
  pantsD: '#44542f',
  bag: '#8a7850',
  bagD: '#5e5036',
  boot: '#22263a',
  clip: '#7de0ea',
  clipP: '#f59bc8',
  star: '#ffe37a',
  starL: '#fff7cf',
  red: '#ff3b4e',
} as const;

/* -------------------------------------------------- AndyNope, whole body */

type AndyOpt = {
  /** Walk-cycle phase in radians, or null to stand. */
  leg?: number | null;
  stride?: number;
  lift?: number;
  /** Arm angles in degrees: 0 hangs down, 90 points forward, 180 up. */
  armF?: number;
  armB?: number;
  gun?: boolean;
  lean?: number;
  expr?: 'n' | 'c' | 'w' | 's';
  seat?: boolean;
  blow?: number;
  crouch?: number;
  /** Arm length; raised arms are longer so they clear the big head. */
  len?: number;
  tablet?: boolean;
};

const andyPix = ({
  leg = null,
  stride = 3,
  lift = 2,
  armF = 8,
  armB = -8,
  gun = false,
  lean = 0,
  expr = 'n',
  seat = false,
  blow = 0,
  crouch = 0,
  len = 6,
  tablet = false,
}: AndyOpt) => {
  const p = new Pix(42, 38);
  const X = 2;
  const Y = 2 + crouch;
  const hx = X + lean;
  const tx = X + Math.round(lean / 2);

  // long hair falling behind the back
  for (let y = 10; y <= 24; y++) {
    const sh = Math.round((blow * (y - 10)) / 14);
    p.rect(hx + 6 - sh, Y + y, 6, 1, y >= 20 ? P.hairP : y >= 17 && (y + sh) % 2 ? P.hairP : P.hairM);
  }

  const arm = (sx: number, sy: number, deg: number, sleeve: string) => {
    const a = (deg * Math.PI) / 180;
    const ex = Math.round(sx + Math.sin(a) * len);
    const ey = Math.round(sy + Math.cos(a) * len);
    p.limb(sx, sy, ex, ey, sleeve, 2);
    const steep = Math.abs(Math.cos(a)) >= Math.abs(Math.sin(a));
    p.rect(steep ? ex - 1 : ex, steep ? ey : ey - 1, 2, 2, P.skin);
    return [ex, ey];
  };

  if (len <= 6) {
    arm(tx + 12, Y + 21, armB, P.jacketD);
  }

  if (crouch > 0) {
    p.rect(tx + 11, 31, 10, 4, P.pants);
    p.rect(tx + 10, 35, 4, 2, P.boot);
    p.rect(tx + 18, 35, 5, 2, P.boot);
  } else if (seat) {
    p.rect(tx + 12, Y + 26, 8, 3, P.pants);
    p.rect(tx + 19, Y + 27, 3, 5, P.pantsD);
    p.rect(tx + 19, Y + 32, 4, 2, P.boot);
  } else {
    [0, 1].forEach((i) => {
      const ph = leg === null ? 0 : leg + i * Math.PI;
      const hip = i ? 16 : 13;
      const fx = leg === null ? hip : hip + Math.round(stride * Math.sin(ph));
      const fl = leg === null ? 0 : Math.round(Math.max(0, Math.cos(ph)) * lift);
      p.limb(X + hip, Y + 27, X + fx, Y + 32 - fl, i ? P.pants : P.pantsD, 3);
      p.rect(X + fx - 1, Y + 33 - fl, 4, 2, P.boot);
    });
  }

  // torso: jacket, shirt, strap and bag
  p.rect(tx + 11, Y + 19, 8, 9, P.jacket);
  p.rect(tx + 11, Y + 19, 1, 9, P.jacketD);
  p.rect(tx + 15, Y + 19, 3, 8, P.shirt);
  p.set(tx + 14, Y + 19, P.jacketL).set(tx + 18, Y + 19, P.jacketL);
  p.rect(tx + 11, Y + 27, 8, 1, P.pantsD);
  p.line(tx + 17, Y + 19, tx + 12, Y + 26, P.bagD);
  p.rect(tx + 7, Y + 24, 5, 5, P.bag).rect(tx + 7, Y + 24, 5, 1, P.bagD).set(tx + 9, Y + 26, '#e2cf8e');

  // head
  p.ell(hx + 15, Y + 10, 8.5, 8, P.hairM);
  p.ell(hx + 14.5, Y + 8.5, 7.5, 6, P.hairL);
  p.rect(hx + 9, Y + 10, 2, 8, P.hairM);
  p.ell(hx + 16.5, Y + 12.5, 5.5, 5.2, P.skin);
  p.rect(hx + 10, Y + 5, 12, 4, P.hairL);
  [10, 11, 14, 15, 19, 21].forEach((x) => p.set(hx + x, Y + 9, P.hairL));
  p.set(hx + 16, Y + 10, P.glow);
  [13, 18].forEach((ex) => {
    if (expr === 'c') {
      p.rect(hx + ex, Y + 12, 2, 1, P.eye);
    } else if (expr === 's') {
      p.rect(hx + ex, Y + 13, 2, 1, P.eye).set(hx + ex, Y + 14, P.glow);
    } else {
      p.rect(hx + ex, Y + (expr === 'w' ? 10 : 11), 2, expr === 'w' ? 4 : 3, P.eye);
      p.set(hx + ex, Y + 12, P.white);
      p.rect(hx + ex, Y + 13, 2, 1, P.iris);
    }
  });
  p.set(hx + 12, Y + 14, P.blush).set(hx + 20, Y + 14, P.blush);
  if (expr === 'c') {
    p.rect(hx + 16, Y + 15, 2, 1, P.mouth);
  } else if (expr === 'w') {
    p.rect(hx + 16, Y + 15, 1, 2, P.eye);
  } else {
    p.set(hx + 16, Y + (expr === 's' ? 16 : 15), P.mouth);
  }
  // pointed ear, side lock and the planet hair clip
  p.set(hx + 10, Y + 13, P.skin).set(hx + 9, Y + 12, P.skin).set(hx + 8, Y + 12, P.skinD).set(hx + 7, Y + 11, P.skin);
  p.rect(hx + 22, Y + 10, 2, 7, P.hairM).rect(hx + 22, Y + 15, 2, 2, P.hairP);
  p.rect(hx + 20, Y + 5, 2, 2, P.clip).set(hx + 19, Y + 6, P.clipP).set(hx + 22, Y + 5, P.clipP);

  if (len > 6) {
    arm(tx + 12, Y + 21, armB, P.jacketD);
  }
  const [ex, ey] = arm(tx + 17, Y + 21, armF, P.jacket);
  if (gun) {
    p.rect(ex, ey - 2, 8, 3, '#40506e').rect(ex + 8, ey - 1, 2, 1, '#aebfdd');
    p.rect(ex + 2, ey - 1, 2, 1, P.star).rect(ex + 1, ey + 1, 2, 2, '#2a3550');
  }
  if (tablet) {
    p.rect(ex + 1, ey - 4, 5, 6, '#2c4a6e').rect(ex + 2, ey - 3, 3, 4, P.glow);
  }
  return p.outline();
};

export type AndyPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'rungun'
  | 'aim'
  | 'jump'
  | 'fall'
  | 'cheer'
  | 'sad'
  | 'ride'
  | 'carry'
  | 'hold'
  | 'tablet';

const andySpr = (pose: AndyPose, f: number, expr: AndyOpt['expr']): Spr => {
  const cyc = (speed: number) => Math.floor(f / speed) % 8;
  const make = (key: string, o: AndyOpt) => memo(`andy:${pose}:${expr}:${key}`, () => andyPix({expr, ...o}));
  switch (pose) {
    case 'walk': {
      const i = cyc(3);
      const s = Math.sin((i * Math.PI) / 4);
      return make(`${i}`, {leg: (i * Math.PI) / 4, armF: -s * 28, armB: s * 28});
    }
    case 'carry': {
      const i = cyc(3);
      return make(`${i}`, {leg: (i * Math.PI) / 4, armF: 62, armB: 55});
    }
    case 'run': {
      const i = cyc(2);
      const s = Math.sin((i * Math.PI) / 4);
      return make(`${i}`, {leg: (i * Math.PI) / 4, stride: 5, lift: 3, lean: 2, blow: 3, armF: -s * 60, armB: s * 60});
    }
    case 'rungun': {
      const i = cyc(2);
      return make(`${i}`, {leg: (i * Math.PI) / 4, stride: 5, lift: 3, lean: 1, blow: 3, armF: 90, armB: -30, gun: true});
    }
    case 'aim':
      return make('', {armF: 90, armB: -20, gun: true});
    case 'jump':
      return make('', {leg: 0.9, stride: 4, lift: 3, armF: 150, armB: -70, blow: 2});
    case 'fall':
      return make('', {leg: 2.4, stride: 4, lift: 3, armF: 120, armB: -120, len: 9, blow: -3});
    case 'cheer':
      return make('', {armF: 128, armB: -128, len: 9});
    case 'sad':
      return make('', {crouch: 4, armF: 40, armB: 30});
    case 'hold':
      return make('', {armF: 62, armB: 55});
    case 'tablet':
      return make('', {armF: 62, armB: 55, tablet: true});
    case 'ride':
      return make('', {seat: true, armF: 68, armB: 60, lean: 1, blow: 4});
    default:
      return make('', {});
  }
};

type CharProps = {x: number; y: number; f: number; flip?: boolean; z?: number; r?: number; tint?: string | false; o?: number};

export const Andy: FC<CharProps & {pose?: AndyPose; expr?: AndyOpt['expr']}> = ({
  x,
  y,
  f,
  pose = 'idle',
  expr = 'n',
  flip,
  z,
  r,
  tint,
  o,
}) => {
  const blink = expr === 'n' && f % 97 < 4 ? 'c' : expr;
  const bob = pose === 'idle' || pose === 'aim' ? Math.round(Math.sin(f / 9) * 0.6) : 0;
  return (
    <S s={andySpr(pose, f, blink)} x={x} y={y + 1 + bob} ax={0.42} flip={flip} z={z} r={r} tint={tint} o={o} />
  );
};

/* ------------------------------------------------ AndyNope, seen from behind */

const andyBackPix = (seat: boolean) => {
  const p = new Pix(30, 36);
  if (!seat) {
    p.rect(11, 28, 3, 6, P.pants).rect(16, 28, 3, 6, P.pants);
    p.rect(10, 33, 4, 2, P.boot).rect(16, 33, 4, 2, P.boot);
  }
  p.rect(10, 19, 10, 10, P.jacket).rect(8, 21, 2, 7, P.jacketD).rect(20, 21, 2, 7, P.jacketD);
  p.rect(18, 25, 5, 5, P.bag).rect(18, 25, 5, 1, P.bagD);
  p.ell(15, 11, 9, 9, P.hairM).ell(14.5, 8, 7.5, 5, P.hairL);
  p.rect(8, 15, 14, 8, P.hairM);
  p.map((c, x, y) => (c === P.hairM && (y >= 20 || (y >= 17 && (x + y) % 2 === 0)) ? P.hairP : c));
  p.set(5, 12, P.skin).set(4, 11, P.skin).set(24, 12, P.skin).set(25, 11, P.skin);
  p.rect(20, 5, 2, 2, P.clip);
  return p.outline();
};

export const AndyBack: FC<CharProps & {seat?: boolean}> = ({seat = false, ...rest}) => (
  <S s={memo(`andyBack:${seat}`, () => andyBackPix(seat))} {...rest} />
);

/* ----------------------------------------------------- AndyNope, close-up */

export type Face =
  | 'neutral'
  | 'blink'
  | 'soft'
  | 'happy'
  | 'wow'
  | 'det'
  | 'shout'
  | 'sad'
  | 'cry'
  | 'crysmile';

const TEAR = '#bff3ff';
const MOUTH_IN = '#7a2b4a';

const portraitPix = (face: Face) => {
  const p = new Pix(100, 106);
  // hair, fading from silver over lilac to pink tips
  p.ell(50, 46, 34, 36, P.hairM).ell(21, 72, 12, 23, P.hairM).ell(79, 72, 12, 23, P.hairM);
  p.map((c, x, y) => {
    if (y < 34 || (y < 41 && (x + y) % 2 === 0)) {
      return P.hairL;
    }
    if (y >= 76 || (y >= 66 && (x + y) % 2 === 0)) {
      return P.hairP;
    }
    return c;
  });
  // neck, jacket, shirt, strap
  p.rect(44, 76, 12, 10, P.skinD);
  p.poly([[16, 106], [23, 91], [40, 84], [60, 84], [77, 91], [84, 106]], P.jacket);
  p.poly([[16, 106], [23, 91], [28, 90], [24, 106]], P.jacketD);
  p.poly([[41, 84], [59, 84], [50, 101]], P.shirt);
  p.line(41, 84, 49, 100, P.jacketL).line(59, 84, 51, 100, P.jacketL);
  p.line(63, 86, 46, 105, P.bagD, 3);
  // pointed ears
  p.poly([[27, 50], [9, 41], [25, 61]], P.skin).line(23, 52, 14, 45, P.skinD);
  p.poly([[73, 50], [91, 41], [75, 61]], P.skin).line(77, 52, 86, 45, P.skinD);
  // face
  p.ell(50, 52, 23, 24, P.skin).ell(50, 64, 16, 14, P.skin);
  p.ell(34.5, 64, 4.5, 2.2, '#f6c3da').ell(65.5, 64, 4.5, 2.2, '#f6c3da');
  p.rect(49, 61, 2, 1, P.skinD);
  [[31, 59], [33, 61], [69, 59], [67, 61]].forEach(([x, y]) => p.set(x, y, P.glow));

  const sharp = face === 'det' || face === 'shout';
  const smiling = face === 'happy' || face === 'crysmile';
  [39, 61].forEach((cx) => {
    const cy = 53;
    if (smiling) {
      p.line(cx - 5, cy + 3, cx, cy - 2, P.eye, 2).line(cx, cy - 2, cx + 6, cy + 3, P.eye, 2);
      return;
    }
    if (face === 'blink') {
      p.rect(cx - 5, cy + 1, 12, 2, P.eye).set(cx - 6, cy, P.eye).set(cx + 7, cy, P.eye);
      return;
    }
    const big = face === 'wow' ? 1 : 0;
    p.ell(cx + 0.5, cy, 6 + big, 7 + big, P.white);
    p.ell(cx + 0.5, cy + 1, 5, 6, P.iris);
    p.ell(cx + 0.5, cy + 1.5, big ? 2 : 3, big ? 2.5 : 4, P.eye);
    p.rect(cx - 3, cy - 4, 3, 3, P.white).set(cx + 3, cy + 4, '#d7c9ff');
    if (face === 'sad' || face === 'cry') {
      p.rect(cx + 1, cy + 3, 2, 2, P.white).rect(cx - 4, cy + 7, 10, 1, TEAR);
    }
    if (sharp) {
      p.rect(cx - 7, cy - 9, 15, 5, P.skin).rect(cx - 6, cy - 4, 13, 2, P.eye);
    } else {
      p.rect(cx - 5 - big, cy - 8 - big, 11 + 2 * big, 2, P.eye);
      p.rect(cx - 7 - big, cy - 7 - big, 2, 3, P.eye).rect(cx + 6 + big, cy - 7 - big, 2, 3, P.eye);
    }
    if (face === 'cry') {
      p.rect(cx - 1, cy + 8, 2, 9, TEAR);
    }
  });
  if (face === 'crysmile') {
    p.rect(31, 58, 2, 6, TEAR).rect(68, 58, 2, 6, TEAR);
  }

  // fringe
  p.rect(27, 22, 46, 13, P.hairL);
  [[[27, 34], [38, 34], [30, 46]], [[38, 34], [47, 34], [43, 42]], [[52, 34], [62, 34], [58, 43]], [[62, 34], [73, 34], [71, 47]]].forEach(
    (t) => p.poly(t, P.hairL),
  );
  p.line(40, 20, 36, 37, P.hairM).line(59, 20, 63, 37, P.hairM).line(49, 14, 49, 30, P.hairM);
  p.set(49, 36, P.glow).set(48, 37, P.glow).set(50, 37, P.glow).set(49, 38, P.glow).set(49, 37, P.white);

  // eyebrows and mouth carry the expression
  if (sharp) {
    p.line(31, 41, 45, 46, P.hairD, 2).line(69, 41, 55, 46, P.hairD, 2);
  } else if (face === 'sad' || face === 'cry') {
    p.line(32, 46, 44, 42, P.hairD).line(68, 46, 56, 42, P.hairD);
  } else if (face === 'wow') {
    p.line(33, 40, 44, 39, P.hairD).line(56, 39, 67, 40, P.hairD);
  } else {
    p.line(33, 43, 44, 42, P.hairD).line(56, 42, 67, 43, P.hairD);
  }
  if (smiling) {
    p.poly([[43, 67], [58, 67], [54, 74], [46, 74]], MOUTH_IN).rect(47, 72, 6, 2, P.blush);
  } else if (face === 'shout') {
    p.ell(50, 71, 6, 5.5, MOUTH_IN).rect(46, 67, 8, 2, P.white).ell(50, 74, 3, 2, P.blush);
  } else if (face === 'wow') {
    p.ell(50, 71, 3, 3.5, MOUTH_IN);
  } else if (face === 'det') {
    p.line(45, 70, 53, 70, P.mouth).set(54, 69, P.mouth).set(55, 68, P.mouth);
  } else if (face === 'sad' || face === 'cry') {
    p.line(46, 71, 54, 71, P.mouth).set(45, 72, P.mouth).set(55, 72, P.mouth);
  } else {
    p.line(46, 70, 54, 70, P.mouth);
    if (face !== 'neutral') {
      p.set(45, 69, P.mouth).set(55, 69, P.mouth);
    }
  }

  // planet hair clip
  p.ell(72, 25, 4.5, 4.5, P.clip).line(64, 28, 80, 22, P.clipP).ell(77, 34, 2.2, 2.2, '#b79cf0');
  return p.outline();
};

type PortraitProps = {x: number; y: number; f: number; face: Face; z?: number; flip?: boolean; r?: number; o?: number};

/** Bust of AndyNope; (x, y) is the centre of the face. */
export const Portrait: FC<PortraitProps> = ({x, y, f, face, z = 2, flip, r, o}) => {
  const canBlink = face === 'neutral' || face === 'soft';
  const shown: Face = canBlink && f % 83 < 4 ? 'blink' : face;
  return (
    <S s={memo(`portrait:${shown}`, () => portraitPix(shown))} x={x} y={y} ax={0.5} ay={0.5} z={z} flip={flip} r={r} o={o} />
  );
};

/* ------------------------------------------------------------------ Lumi */

export type LumiMood = 'ok' | 'happy' | 'wow' | 'sad' | 'weak' | 'off';

const lumiPix = (mood: LumiMood) => {
  const p = new Pix(17, 17);
  const body = mood === 'off' ? '#7f8498' : mood === 'weak' ? '#c5c3ae' : mood === 'sad' ? '#f0dc8c' : P.star;
  const pts: number[][] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((-90 + i * 36) * Math.PI) / 180;
    const r = i % 2 ? 3.6 : 7.4;
    pts.push([8.5 + Math.cos(a) * r, 8.5 + Math.sin(a) * r]);
  }
  p.poly(pts, body).ell(8.5, 8.8, 4.3, 4, body);
  if (mood !== 'off') {
    p.ell(7.3, 6.6, 2, 1.3, mood === 'weak' ? '#dedccb' : P.starL);
  }
  const ink = mood === 'off' ? '#4a4e60' : '#5a3418';
  if (mood === 'happy' || mood === 'off' || mood === 'weak') {
    p.rect(5, 8, 2, 1, ink).rect(10, 8, 2, 1, ink);
  } else if (mood === 'sad') {
    p.set(6, 9, ink).set(10, 9, ink).set(5, 8, ink).set(11, 8, ink);
  } else {
    p.rect(6, mood === 'wow' ? 7 : 8, 1, mood === 'wow' ? 3 : 2, ink).rect(10, mood === 'wow' ? 7 : 8, 1, mood === 'wow' ? 3 : 2, ink);
  }
  if (mood !== 'off' && mood !== 'weak') {
    p.set(5, 10, '#ff9bb0').set(11, 10, '#ff9bb0');
  }
  if (mood === 'happy') {
    p.set(7, 10, ink).set(9, 10, ink).set(8, 11, ink);
  } else if (mood === 'wow') {
    p.rect(8, 10, 1, 2, ink);
  } else if (mood === 'ok') {
    p.set(8, 10, ink);
  } else {
    p.set(8, 11, ink);
  }
  return p.outline(mood === 'off' || mood === 'weak' ? '#4a4e60' : '#a8721c');
};

export const lumiSpr = (mood: LumiMood) => memo(`lumi:${mood}`, () => lumiPix(mood));

type LumiProps = CharProps & {mood?: LumiMood; glow?: number; still?: boolean};

/** The fallen star; (x, y) is its centre. */
export const Lumi: FC<LumiProps> = ({x, y, f, mood = 'ok', glow, z = 1, still, flip, r, o = 1}) => {
  const bright = glow ?? (mood === 'off' ? 0 : mood === 'weak' ? 0.25 : mood === 'sad' ? 0.55 : 1);
  const by = still ? 0 : Math.sin(f / 7) * 2;
  return (
    <g opacity={o}>
      {bright > 0 ? (
        <circle cx={x} cy={y + by} r={(15 + Math.sin(f / 5) * 2) * z * (0.6 + 0.4 * bright)} fill="url(#glowY)" opacity={0.85 * bright} />
      ) : null}
      {bright > 0.5
        ? [0, 1, 2].map((i) => {
            const a = f / 14 + (i * Math.PI * 2) / 3;
            const tw = (f + i * 7) % 12 < 6;
            return (
              <rect
                key={i}
                x={Math.round(x + Math.cos(a) * 12 * z)}
                y={Math.round(y + by + Math.sin(a) * 9 * z)}
                width={tw ? 2 : 1}
                height={tw ? 2 : 1}
                fill="#fffbe0"
              />
            );
          })
        : null}
      <S s={lumiSpr(mood)} x={x} y={Math.round(y + by)} ax={0.5} ay={0.5} z={z} flip={flip} r={r} />
    </g>
  );
};

/* ------------------------------------------------------------------ Bolt */

export type BoltMood = 'off' | 'on' | 'happy' | 'alert' | 'sad' | 'love';
type BoltArms = 'down' | 'up' | 'punch';

const boltPix = (mood: BoltMood, arms: BoltArms, core: boolean, tread: number) => {
  const p = new Pix(28, 27);
  const G = '#8a93a6';
  const cy = '#7df9ff';
  p.line(12, 2, 12, 5, G).rect(11, 1, 3, 2, mood === 'alert' ? P.red : mood === 'off' ? '#565c6c' : cy);
  if (arms === 'down') {
    p.line(5, 17, 3, 21, G).set(2, 22, G).set(4, 22, G);
    p.line(19, 17, 21, 21, G).set(20, 22, G).set(22, 22, G);
  } else if (arms === 'up') {
    p.line(5, 17, 2, 12, G).set(1, 11, G).set(3, 11, G);
    p.line(19, 17, 22, 12, G).set(21, 11, G).set(23, 11, G);
  } else {
    p.line(5, 17, 3, 21, G).set(2, 22, G).set(4, 22, G);
    p.rect(19, 17, 6, 2, G).rect(24, 15, 3, 5, '#c9773c');
  }
  p.rect(5, 6, 15, 9, '#e0954f').rect(5, 6, 15, 1, '#f6bd84').rect(5, 14, 15, 1, '#a8612f').rect(19, 7, 1, 7, '#a8612f');
  p.rect(4, 9, 1, 3, G).rect(20, 9, 1, 3, G);
  p.rect(7, 8, 11, 5, '#152028');
  const eyeC = mood === 'alert' ? P.red : mood === 'love' ? '#ff8fb8' : cy;
  [8, 14].forEach((ex) => {
    if (mood === 'off') {
      p.rect(ex, 10, 3, 1, '#2d3b45');
    } else if (mood === 'happy') {
      p.set(ex, 11, eyeC).set(ex + 1, 10, eyeC).set(ex + 2, 11, eyeC);
    } else if (mood === 'sad') {
      p.set(ex, ex === 8 ? 10 : 11, eyeC).set(ex + 1, 10, eyeC).set(ex + 1, 11, eyeC).set(ex + 2, ex === 8 ? 11 : 10, eyeC);
    } else if (mood === 'love') {
      p.set(ex, 9, eyeC).set(ex + 2, 9, eyeC).rect(ex, 10, 3, 1, eyeC).set(ex + 1, 11, eyeC);
    } else {
      p.rect(ex, 9, mood === 'alert' ? 3 : 2, 3, eyeC);
    }
  });
  p.rect(11, 15, 3, 1, '#555c6e');
  p.rect(7, 16, 11, 6, '#c9773c').rect(7, 16, 11, 1, '#e0954f').rect(17, 17, 1, 5, '#8f4f24');
  p.rect(11, 17, 3, 3, core ? P.star : '#3a2a22');
  if (core) {
    p.set(12, 18, P.white);
  }
  p.set(8, 19, '#8a4a25').set(15, 20, '#8a4a25').set(16, 8, '#8a4a25').set(6, 12, '#8a4a25');
  p.rect(6, 22, 13, 3, '#2a2f3a');
  [0, 1, 2].forEach((i) => p.set(7 + ((i * 4 + tread) % 12), 23, '#7a8399'));
  return p.outline();
};

type BoltProps = CharProps & {mood?: BoltMood; arms?: BoltArms; core?: boolean; roll?: boolean};

/** The little scrap robot; (x, y) is where its treads touch the ground. */
export const Bolt: FC<BoltProps> = ({x, y, f, mood = 'on', arms = 'down', core = true, roll, ...rest}) => {
  const tread = roll ? Math.floor(f / 2) % 4 : 0;
  const hop = mood === 'happy' || mood === 'love' ? Math.round(Math.abs(Math.sin(f / 4)) * 3) : 0;
  return (
    <S
      s={memo(`bolt:${mood}:${arms}:${core}:${tread}`, () => boltPix(mood, arms, core, tread))}
      x={x}
      y={y + 1 - hop + (roll ? f % 4 < 2 ? 0 : 1 : 0)}
      ax={0.45}
      {...rest}
    />
  );
};

/* ----------------------------------------------------------------- drones */

const dronePix = (alive: boolean) => {
  const p = new Pix(26, 21);
  const G = '#8a93a6';
  p.line(13, 1, 13, 3, G).set(13, 1, alive ? P.red : '#555');
  p.line(4, 13, 2, 17, G).line(2, 17, 4, 18, G).line(22, 13, 24, 17, G).line(24, 17, 22, 18, G);
  p.ell(13, 10, 9.5, 7, '#4b5468').ell(12, 7.5, 7.5, 4, '#6a7590');
  p.map((c, _x, y) => (y >= 14 && c === '#4b5468' ? '#353c4f' : c));
  p.ell(13, 10.5, 4, 4, '#1a0d12');
  if (alive) {
    p.ell(13, 10.5, 2.6, 2.6, P.red).set(12, 9, '#ffd0d4');
  }
  p.set(6, 9, '#8a4a25').set(19, 12, '#8a4a25').set(8, 14, '#8a4a25').set(20, 8, '#8a4a25');
  return p.outline('#12101f');
};

type DroneProps = CharProps & {alive?: boolean};

/** Scrap drone; (x, y) is its centre. Symmetric, so it also works head-on. */
export const Drone: FC<DroneProps> = ({x, y, f, alive = true, z = 1, tint, ...rest}) => {
  const by = Math.sin(f / 6 + x * 0.05) * 2;
  return (
    <>
      {alive && !tint ? <circle cx={x} cy={y + by} r={11 * z} fill="url(#glowR)" opacity={0.55} /> : null}
      {alive ? (
        <rect x={x - 2 * z} y={y + by + 9 * z} width={4 * z} height={(2 + (f % 3)) * z} fill={f % 2 ? '#ffd27a' : '#ff8a3b'} />
      ) : null}
      <S s={memo(`drone:${alive}`, () => dronePix(alive))} x={x} y={Math.round(y + by)} ax={0.5} ay={0.5} z={z} tint={tint} {...rest} />
    </>
  );
};

/* ---------------------------------------------------------------- Nimbus */

const NT = '#6277c9';
const NB = '#e8f0ff';
const ND = '#4a5aa6';

const nimbusPix = (flap: number, happy: boolean) => {
  const p = new Pix(92, 48);
  p.poly([[18, 24], [5, 13], [2, 15], [9, 25], [2, 35], [5, 37], [18, 28]], ND);
  p.ell(44, 24, 30, 11, NT).ell(68, 23, 13, 10.5, NT);
  p.map((c, x, y) => (c === NT && (y >= 27 || (y === 26 && x % 2 === 0)) ? NB : c));
  [[30, 16], [38, 14], [47, 14], [56, 15], [24, 19]].forEach(([x, y]) => p.set(x, y, P.glow).set(x + 1, y, P.glow));
  const tip = 22 - flap * 9;
  p.poly([[36, 22], [56, 22], [38, tip]], '#8499e3');
  p.line(36, 22, 38, tip, ND).line(38, tip, 56, 22, '#a9b8f0');
  if (happy) {
    p.line(69, 22, 71, 20, INK).line(71, 20, 73, 22, INK);
  } else {
    p.ell(71.5, 21, 2.2, 2.6, INK).set(70, 20, P.white);
  }
  p.line(79, 27, 73, 28, '#32407f').rect(74, 25, 2, 1, P.blush);
  return p.outline();
};

type NimbusProps = CharProps & {happy?: boolean};

/** The sky whale; (x, y) is the middle of its back, where riders sit. */
export const Nimbus: FC<NimbusProps> = ({x, y, f, happy = false, ...rest}) => {
  const flap = Math.round(Math.sin(f / 7) * 2);
  return (
    <S s={memo(`nimbus:${flap}:${happy}`, () => nimbusPix(flap, happy))} x={x} y={y + Math.round(Math.sin(f / 11) * 2)} ax={0.47} ay={0.27} {...rest} />
  );
};

const nimbusBackPix = (flap: number) => {
  const p = new Pix(100, 44);
  const wy = 22 - flap * 6;
  p.poly([[42, 20], [4, wy], [10, wy + 7], [42, 29]], '#8499e3').line(42, 20, 4, wy, '#a9b8f0');
  p.poly([[58, 20], [96, wy], [90, wy + 7], [58, 29]], '#8499e3').line(58, 20, 96, wy, '#a9b8f0');
  p.poly([[46, 32], [40, 42], [50, 37], [60, 42], [54, 32]], ND);
  p.ell(50, 23, 13, 11, NT).ell(50, 28, 11, 6, ND);
  [[44, 16], [55, 16], [50, 19]].forEach(([x, y]) => p.set(x, y, P.glow).set(x + 1, y, P.glow));
  return p.outline();
};

export const NimbusBack: FC<CharProps> = ({f, ...rest}) => {
  const flap = Math.round(Math.sin(f / 6) * 2);
  return <S s={memo(`nimbusBack:${flap}`, () => nimbusBackPix(flap))} ax={0.5} ay={0.5} {...rest} />;
};

/* ------------------------------------------------------------- hoverbike */

const bikePix = () => {
  const p = new Pix(58, 22);
  p.poly([[9, 9], [5, 3], [13, 8]], P.jacketL);
  p.poly([[6, 12], [14, 7], [37, 7], [49, 11], [51, 14], [43, 16], [10, 16]], '#34425f');
  p.line(14, 7, 37, 7, '#6c82ab').line(10, 14, 45, 14, P.glow);
  p.rect(18, 6, 13, 2, '#1b2338').line(39, 7, 41, 3, '#9aa5bd').set(42, 3, '#9aa5bd');
  p.rect(51, 12, 2, 2, '#fff4b0').rect(2, 10, 5, 5, '#1f2840').rect(1, 11, 1, 3, P.glow);
  return p.outline();
};

const bikeBackPix = () => {
  const p = new Pix(34, 18);
  p.rect(10, 4, 14, 10, '#34425f').rect(10, 4, 14, 1, '#6c82ab');
  p.rect(3, 7, 7, 6, '#273350').rect(24, 7, 7, 6, '#273350').rect(4, 9, 5, 2, P.glow).rect(25, 9, 5, 2, P.glow);
  p.ell(17, 10, 3.5, 3.5, '#1b2338').ell(17, 10, 2, 2, '#fff4b0');
  return p.outline();
};

type BikeProps = {x: number; y: number; f: number; rider?: boolean; thrust?: number; r?: number; z?: number; expr?: AndyOpt['expr']; shadow?: boolean};

/** Hoverbike seen from the side; (x, y) is the ground point below its middle. */
export const Bike: FC<BikeProps> = ({x, y, f, rider = true, thrust = 1, r = 0, z = 1, expr = 'n', shadow = true}) => {
  const hover = Math.round(Math.sin(f / 5) * 1.5);
  const flame = thrust > 0 ? Math.round((6 + (f % 3) * 3) * thrust) : 0;
  return (
    <g transform={`translate(${x} ${y - 8 + hover}) rotate(${r}) scale(${z})`}>
      {shadow ? <ellipse cx={0} cy={9 - hover} rx={20} ry={2.5} fill="#000" opacity={0.25} /> : null}
      {flame > 0 ? (
        <>
          <rect x={-28 - flame} y={-9} width={flame} height={5} fill="#7ff3f0" />
          <rect x={-28 - flame * 0.6} y={-8} width={flame * 0.6} height={3} fill="#ffffff" />
        </>
      ) : null}
      {rider ? <S s={andySpr('ride', f, expr)} x={-3} y={-8} ax={0.42} /> : null}
      <S s={memo('bike', bikePix)} x={0} y={2} />
      <rect x={-18} y={3} width={30} height={1} fill="#7ff3f0" opacity={0.5 + 0.3 * Math.sin(f / 2)} />
    </g>
  );
};

/** Hoverbike and rider from behind; (x, y) is the bottom centre. */
export const BikeBack: FC<{x: number; y: number; f: number; z?: number; r?: number}> = ({x, y, f, z = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${z})`}>
    <S s={memo('andyBack:true', () => andyBackPix(true))} x={0} y={-10} />
    <S s={memo('bikeBack', bikeBackPix)} x={0} y={0} />
    <rect x={-2} y={-9 + (f % 2)} width={4} height={3} fill="#ffffff" />
  </g>
);

/* ---------------------------------------------------------------- Warden */

const wardenPix = (eye: number, dmg: number, core: boolean) => {
  const p = new Pix(152, 200);
  const I = '#3b4257';
  const D = '#252a3a';
  const L = '#5b6688';
  const K = '#12080c';
  // arms and fists
  p.rect(6, 72, 24, 72, I).rect(6, 72, 5, 72, D).ell(18, 152, 17, 15, D).rect(8, 147, 20, 3, L);
  p.rect(122, 72, 24, 72, I).rect(141, 72, 5, 72, D).ell(134, 152, 17, 15, D).rect(124, 147, 20, 3, L);
  // torso and waist
  p.poly([[30, 52], [122, 52], [112, 126], [40, 126]], I);
  p.poly([[30, 52], [42, 52], [50, 126], [40, 126]], D);
  p.rect(48, 126, 56, 22, D).rect(52, 148, 48, 52, I).rect(52, 148, 6, 52, D);
  p.line(44, 68, 108, 68, D).line(47, 112, 105, 112, D);
  // shoulders and cannons
  if (dmg < 1) {
    p.rect(10, 32, 20, 18, D).rect(13, 24, 6, 9, I).rect(22, 24, 6, 9, I).rect(14, 24, 4, 2, P.red).rect(23, 24, 4, 2, P.red);
  }
  if (dmg < 2) {
    p.rect(122, 32, 20, 18, D).rect(124, 24, 6, 9, I).rect(133, 24, 6, 9, I).rect(125, 24, 4, 2, P.red).rect(134, 24, 4, 2, P.red);
  }
  p.ell(24, 62, 22, 15, L).ell(24, 67, 21, 10, I).ell(128, 62, 22, 15, L).ell(128, 67, 21, 10, I);
  // head
  p.rect(66, 44, 20, 9, D);
  p.poly([[54, 16], [43, 2], [55, 26]], D).poly([[98, 16], [109, 2], [97, 26]], D);
  p.rect(54, 8, 44, 32, I).rect(54, 8, 44, 3, L).rect(92, 11, 6, 29, D).rect(58, 40, 36, 7, D);
  [0, 1, 2, 3, 4, 5].forEach((i) => p.rect(60 + i * 6, 41, 3, 4, L));
  p.rect(60, 18, 32, 11, K);
  if (eye > 0) {
    p.ell(76, 23.5, eye > 1 ? 9 : 6, eye > 1 ? 5 : 3.5, P.red).rect(73, 21, 3, 2, '#ffd0d4');
  }
  // chest core
  p.ell(76, 92, 17, 17, D);
  if (core) {
    p.ell(76, 92, 13, 13, '#ff7a3b').ell(76, 92, 8, 8, '#ffd27a').ell(76, 92, 3.5, 3.5, P.white);
  } else {
    p.ell(76, 92, 13, 13, L).line(64, 92, 88, 92, D).line(76, 80, 76, 104, D);
  }
  p.map((c, x, y) => (c === I && rnd(Math.floor(x / 2) * 7 + Math.floor(y / 2) * 131, 5) < 0.035 ? '#6b4636' : c));
  [[36, 58], [116, 58], [44, 120], [108, 120], [58, 12], [94, 36], [12, 80], [140, 80], [12, 136], [140, 136]].forEach(([x, y]) =>
    p.rect(x, y, 2, 2, L),
  );
  const crack = (pts: number[][]) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], '#ff9a4a').line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], K);
    }
  };
  if (dmg >= 1) {
    crack([[34, 56], [46, 70], [42, 84], [52, 96]]);
    p.rect(10, 44, 20, 6, K);
  }
  if (dmg >= 2) {
    crack([[112, 58], [100, 72], [104, 88]]);
    crack([[62, 9], [68, 18], [64, 28]]);
    p.rect(122, 44, 20, 6, K);
  }
  if (dmg >= 3) {
    crack([[60, 106], [70, 118], [66, 132], [78, 146]]);
    crack([[124, 80], [134, 100], [128, 120]]);
    crack([[90, 10], [84, 22], [90, 34]]);
  }
  return p.outline('#0c0a14');
};

type WardenProps = {x: number; y: number; eye?: number; dmg?: number; core?: boolean; z?: number; tint?: string | false; o?: number; r?: number};

/** The giant guardian; (x, y) is the centre of its chest core. */
export const Warden: FC<WardenProps> = ({x, y, eye = 1, dmg = 0, core = false, ...rest}) => (
  <S s={memo(`warden:${eye}:${dmg}:${core}`, () => wardenPix(eye, dmg, core))} x={x} y={y} ax={0.5} ay={0.46} {...rest} />
);
