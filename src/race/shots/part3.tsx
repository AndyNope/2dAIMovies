import type {FC, ReactNode} from 'react';
import {AndyBust, SKIN, blink} from '../andy';
import {Bolt, Vex} from '../cast';
import {Bars, FocusLines, G, Glow, INK, Say, Streaks, Txt, Wash, shake, tf} from '../kit';
import type {Cue} from '../RaceFilm';
import {Backdrop, Card, Cockpit, Place, Slam, Sparks} from '../sets';
import {AndyShipFront, AndyShipRear, AndyShipSide, RivalRear, RivalSide, Smoke, VexShipRear, VexShipSide} from '../ships';
import {BEAT, clamp, hash, in2, in3, io3, keys, lerp, out3, out5, outBack, r1, ramp, seg, type ShotProps} from '../time';
import {Burst, Candy, Cloud, CloudSea, GumPlanet, GumSplat, Lane3D, SKY, Scene3D, Sky, Spire, Stars, field, type CandyKind, type Item3, type View3} from '../world';

const KINDS: CandyKind[] = ['donut', 'ball', 'wrap', 'rock', 'lolly', 'mallow'];
const kindOf = (id: number) => KINDS[((id % 6) + 6) % 6];

/** Candy drifting in space, for the chase camera. */
export const candyField = (n: number, seed: number, dist: number, t: number, spread = 3000, clear = 260): Item3[] =>
  field(n, seed, 6400, dist, (id) => {
    const x = (hash(id, seed + 1) - 0.5) * spread;
    return {
      x: Math.abs(x) < clear ? x + Math.sign(x || 1) * clear * 1.6 : x,
      y: -300 + (hash(id, seed + 2) - 0.5) * 1500,
      el: (
        <g transform={`scale(${r1(1 + hash(id, seed + 3) * 1.6)})`}>
          <Candy kind={kindOf(id)} seed={id} rot={id * 50 + t * (20 + hash(id, seed + 4) * 60)} />
        </g>
      ),
    };
  });

/** Angry gum missile, flying at the camera. */
const GumMissile: FC<{t: number}> = ({t}) => (
  <g>
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={r1(30 * Math.sin(t * 20 + i * 2))} cy={r1(-70 - i * 46)} r={30 - i * 6} fill="#ffb3e0" opacity={0.7 - i * 0.14} />
    ))}
    <circle r={78} fill="#ff6fbe" stroke={INK} strokeWidth={6} />
    <ellipse cx={-28} cy={-34} rx={20} ry={11} fill="#ffc9ea" transform="rotate(-30 -28 -34)" />
    <path d="M-44,-12 L-12,0 L-14,16 L-42,10Z M44,-12 L12,0 L14,16 L42,10Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M-22,38 Q0,24 22,38" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);

/* --------------------------------------------------------------- act four */

/** The gum bomb swells in her exhaust; p runs from -1.5 beats up to the pop at 0. */
export const Swell: FC<{t: number; p: number}> = ({t, p}) => {
  const k = seg(p, -1.5, 0);
  const [sx, sy] = shake(t, 2 + k * 8);
  return (
    <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
      <Backdrop zone="gum" scroll={2700 * BEAT * p} t={t} />
      <Streaks t={BEAT * p} n={30} speed={5200} o={0.6} />
      <G x={1020} y={540 + 10 * Math.sin(t * 5)} s={1.45}>
        <AndyShipSide
          p={{
            t,
            flame: 1.2 - 0.6 * k + 0.3 * Math.sin(p * 14) * k,
            gum: lerp(0.4, 1.38, in2(k)),
            face: k > 0.5 ? {mouth: 'o', mo: 0.5, brow: -0.3, yaw: 0, look: [-0.8, 0]} : {mouth: 'grin', brow: 0.5, mo: 0.7},
            bolt: {eyes: k > 0.5 ? 'wide' : 'happy', mouth: k > 0.5 ? 'o' : 'smile', look: [-0.8, 0]},
          }}
        />
      </G>
      <Txt x={420 + 6 * Math.sin(t * 60)} y={300} size={80 + k * 50} fill="#fff" stroke="#ff3fa4" sw={12} italic o={k}>
        blub… blub…
      </Txt>
    </g>
  );
};

/** Pop. Her engine is dead and everybody flies past. */
const S15GumPop: FC<ShotProps> = ({t, b}) => {
  const slowed = b < 3 ? (b * b) / 6 : 1.5 + (b - 3);
  const run = BEAT * (b - 0.8 * slowed);
  if (b >= 5.6) {
    const p = b - 5.6;
    const cough = Math.max(0, Math.sin(p * Math.PI * 2));
    return (
      <>
        <Backdrop zone="gum" scroll={2700 * run} t={t} />
        <G x={1890 + 10 * cough} y={560 + 6 * Math.sin(t * 4)} s={2.6} r={4}>
          <AndyShipSide p={{t, flame: 0, face: null, gum: 1.05 + 0.05 * cough, smoke: 1}} />
        </G>
        <Sparks x={1150} y={560} t={t} k={0.5 + 0.5 * cough} c="#ffd0ec" r={260} ang={Math.PI} spread={2.2} />
        <Txt x={520} y={330 + 10 * cough} size={130} fill="#fff" stroke="#ff3fa4" sw={16} italic>
          pfft… pfft…
        </Txt>
        <Wash c="#ff2d4d" o={0.12 * cough} />
      </>
    );
  }
  const [sx, sy] = shake(t, 2 + 16 * (1 - seg(b, 0, 1.4)));
  const pass = (from: number) => lerp(-700, 2700, seg(b, from, from + 0.75));
  const ax = lerp(1020, 820, seg(b, 0, 4));
  const ay = lerp(540, 660, io3(seg(b, 0, 4)));
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="gum" scroll={2700 * run} t={t} />
        <Streaks t={run} n={30} speed={5200} o={0.6 * (1 - 0.7 * seg(b, 0, 3))} />
        {b > 1.2 && b < 2 ? (
          <G x={pass(1.2)} y={300} s={0.8}>
            <RivalSide kind="needle" t={t} flame={1.6} />
          </G>
        ) : null}
        <G x={ax} y={ay + 10 * Math.sin(t * 5)} s={1.45} r={7 * seg(b, 0, 3)}>
          <AndyShipSide
            p={{
              t,
              flame: 0,
              gum: 1.05,
              smoke: 1,
              face: {mouth: 'o', mo: 1, brow: -0.5, browUp: 1, yaw: -0.3, sweat: true, wind: {ang: Math.PI, amt: 0.3}},
              bolt: {eyes: 'wide', mouth: 'o'},
            }}
          />
        </G>
        <GumSplat x={ax - 430} y={ay} k={seg(b, 0, 1.2) * (1 - seg(b, 1.4, 2.2))} r={210} />
        <Burst x={600} y={540} k={seg(b, 0, 0.9)} r={520} c="#ff8fd8" n={20} />
        {b > 2.3 && b < 3.1 ? (
          <G x={pass(2.3)} y={830} s={1.1}>
            <RivalSide kind="twin" t={t} flame={1.6} />
          </G>
        ) : null}
      </g>
      <Wash c="#ffb3e6" o={clamp(0.8 - b * 1.6)} />
      <Slam x={520} y={300} text="POP!" p={b} size={260} c="#fff" c2="#ff3fa4" hold={1.7} rot={-9} />
      <Say at={[1500, 220]} to={[1230, 400]} text="WHAT?!" p={b - 0.9} hold={2.2} size={66} shout />
      <Place n={4} p={b - 3.2} />
    </>
  );
};

/** Alarm in the cockpit. Bolt goes out to fix it. */
const S16Alarm: FC<ShotProps> = ({t, b}) => {
  const turn = keys(b, [
    [0, 0],
    [2.5, 0],
    [3.1, 0.62],
    [5.6, 0.62],
    [6.3, 0],
  ]);
  return (
    <>
      <Cockpit
        t={t}
        dash="alarm"
        zoom={1.22}
        dy={70}
        f={{t, yaw: turn, brow: b > 3 ? 0.7 : -0.5, browUp: b > 3 ? 0 : 0.8, mouth: b > 3 && b < 5.4 ? 'shout' : b > 5.4 ? 'grit' : 'o', mo: 1, sweat: true, goggles: true, steer: 10 * Math.sin(t * 9), look: [turn, 0], open: 1}}
        bolt={{t, eyes: b > 3.4 ? 'angry' : 'wide', mouth: b > 3.4 ? 'flat' : 'o', armR: ramp(b, 4.2, 4.7, 20, 165, outBack), armL: 24}}
        boltY={-ramp(b, 5.7, 6.6, 0, 1100, in2)}
      >
        <G x={-200} y={-100} s={1.2}>
          <Backdrop zone="gum" scroll={t * 500} t={t} />
        </G>
        <Smoke t={t} k={1.3} x={2000} y={330} n={12} spread={5} />
      </Cockpit>
      <Say at={[440, 210]} to={[730, 380]} text="THE ENGINE!" p={b - 0.3} hold={2} size={58} shout />
      <Say at={[440, 210]} to={[760, 380]} text={'BOLT!\nFIX IT!'} p={b - 3.1} hold={2.3} size={62} shout />
      <Say at={[1640, 120]} to={[1560, 290]} text="BEEP!!" p={b - 4.4} hold={1.3} size={60} />
    </>
  );
};

/** Gum between the engine and Bolt's hands. */
const Strand: FC<{from: [number, number]; to: [number, number]; k: number}> = ({from, to, k}) => {
  const w = lerp(96, 12, k);
  const sag = lerp(60, 6, k);
  const d = `M${from[0]},${from[1]} Q${(from[0] + to[0]) / 2},${(from[1] + to[1]) / 2 + sag} ${to[0]},${to[1]}`;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={w + 10} />
      <path d={d} stroke="#ff7fc6" strokeWidth={w} />
      <path d={d} stroke="#ffc3e6" strokeWidth={w * 0.25} transform="translate(0 -8)" opacity={0.8} />
    </g>
  );
};

/** Bolt pulls, she pumps: faster and faster. */
const S17Repair: FC<ShotProps> = ({t, b}) => {
  const k = b / 8;
  const onBolt = b < 2 || (b >= 3 && b < 4.5) || (b >= 5.5 && b < 6.5) || (b >= 7 && b < 7.5);
  const [sx, sy] = shake(t, 3 + k * 9);
  if (onBolt) {
    const bx = lerp(840, 380, k) + 8 * Math.sin(t * 40);
    return (
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="gum" scroll={500 + t * 700} t={t} />
        <G x={1900} y={600} s={2.1}>
          <AndyShipSide p={{t, flame: 0, face: null, gum: 0.95 - 0.35 * k, smoke: 0.5}} />
        </G>
        <Strand from={[1240, 600]} to={[bx + 110, 640]} k={k} />
        <G x={bx} y={540} s={1.4}>
          <Bolt p={{t, eyes: 'squeeze', mouth: 'zig', armR: 92, armL: 60, tilt: -14 - 16 * k, jet: 1}} />
        </G>
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={r1(bx - 60 - ((t * 300 + i * 60) % 180))} cy={r1(420 - ((t * 200 + i * 40) % 120))} r={9} fill="#d9f6ff" stroke="#6cc6e8" strokeWidth={3} />
        ))}
        <Txt x={bx + 30} y={320} size={70 + k * 40} fill="#fff" stroke="#ff3fa4" sw={12} italic>
          {k > 0.6 ? 'NNNGGH!!' : 'NNGH…'}
        </Txt>
      </g>
    );
  }
  return (
    <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
      <Cockpit
        t={t}
        dash="alarm"
        zoom={1.25}
        dy={70}
        f={{t, brow: 1, mouth: 'grit', goggles: true, steer: null, fist: 0.5 + 0.5 * Math.sin(t * (14 + k * 16)), lean: 5 * Math.sin(t * (14 + k * 16)), yaw: 0.2, sweat: true, open: 0.85}}
      >
        <G x={-200} y={-100} s={1.2}>
          <Backdrop zone="gum" scroll={500 + t * 700} t={t} />
        </G>
      </Cockpit>
      <FocusLines t={t} o={0.2 + k * 0.4} inner={520} color="#fff" />
      <g transform="translate(1560 820)">
        <path d="M-170,60 A170,170 0 0 1 170,60" fill="#1c1a3c" stroke={INK} strokeWidth={10} />
        <path d="M-140,60 A140,140 0 0 1 140,60" fill="none" stroke="#3d4273" strokeWidth={26} />
        <path d="M-140,60 A140,140 0 0 1 140,60" fill="none" stroke="#7ff4ff" strokeWidth={26} strokeDasharray={`${r1(440 * k)} 600`} />
        <path d={`M0,60 L${r1(-130 * Math.cos(Math.PI * k))},${r1(60 - 130 * Math.sin(Math.PI * k))}`} stroke="#ff4d5e" strokeWidth={12} strokeLinecap="round" />
        <circle cx={0} cy={60} r={16} fill="#fff" stroke={INK} strokeWidth={6} />
        <Txt x={0} y={130} size={44} fill="#fff" stroke={INK} sw={9}>
          POWER
        </Txt>
      </g>
    </g>
  );
};

/** The gum lets go. The engine wakes up. */
const S18Snap: FC<ShotProps> = ({t, b}) => {
  const snap = b - 1;
  const fly = seg(snap, 0, 1.3);
  const bx = snap < 0 ? 250 + 8 * Math.sin(t * 40) : lerp(250, 1010, out3(fly));
  const by = snap < 0 ? 560 : lerp(560, 430, fly) - Math.sin(fly * Math.PI) * 260;
  const charge = seg(b, 2, 4);
  const [sx, sy] = shake(t, 4 + charge * 14);
  return (
    <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
      <Backdrop zone="gum" scroll={900 + t * 700} t={t} />
      <Glow x={700} y={570} r={120 + charge * 620} c="Cyan" o={charge} />
      <G x={1040} y={570} s={1.15}>
        <AndyShipSide
          p={{
            t,
            flame: charge > 0 ? 0.18 + 0.1 * Math.sin(t * 60) : 0,
            boost: true,
            gum: snap < 0 ? 0.55 : 0,
            face: {mouth: charge > 0 ? 'grin' : 'o', brow: charge > 0 ? 1 : 0, mo: 0.8, wind: {ang: Math.PI, amt: 0.25 + charge * 0.3}},
            bolt: fly >= 1 ? {eyes: 'squeeze', mouth: 'o'} : null,
          }}
        />
      </G>
      {snap < 0 ? <Strand from={[700, 570]} to={[bx + 100, 640]} k={0.92 + 0.08 * b} /> : null}
      {snap >= 0 && snap < 1.2 ? (
        <g transform={tf(lerp(600, -500, seg(snap, 0, 0.8)), 600, 1, snap * 300)}>
          <path d="M-70,-30 C-40,-80 60,-70 80,-10 C100,50 20,80 -50,60 C-100,40 -100,0 -70,-30Z" fill="#ff7fc6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
      {fly < 1 ? (
        <G x={bx} y={by} s={snap < 0 ? 1.0 : lerp(1, 0.5, fly)} r={snap < 0 ? -30 : fly * 760}>
          <Bolt p={{t, eyes: snap < 0 ? 'squeeze' : 'wide', mouth: snap < 0 ? 'zig' : 'o', armR: snap < 0 ? 92 : 150, armL: snap < 0 ? 60 : 150, jet: snap < 0 ? 1 : 0}} />
        </G>
      ) : null}
      <Burst x={700} y={570} k={seg(snap, 0, 0.7)} r={380} c="#ff8fd8" />
      <Slam x={520} y={300} text="SNAP!" p={snap} size={220} c="#fff" c2="#ff3fa4" hold={1.2} rot={-8} />
      {charge > 0 ? (
        <Txt x={520 + 6 * Math.sin(t * 70)} y={880} size={90 + charge * 70} fill="#eaffff" stroke="#16a4d8" sw={14} italic spacing={8}>
          VRRRRRR
        </Txt>
      ) : null}
    </g>
  );
};

/** Silence. Her eyes. The lever. */
const S19Lever: FC<ShotProps> = ({t, b}) => {
  if (b < 2.4) {
    return (
      <>
        <rect x={0} y={0} width={1920} height={1080} fill="#1b1040" />
        <FocusLines t={t} o={0.16} inner={500} color="#7ff4ff" rate={5} />
        <G x={960} y={ramp(b, 0, 2.4, 470, 440, out3)} s={ramp(b, 0, 2.4, 3.5, 4.0, out3)}>
          <AndyBust f={{t, brow: 1, open: keys(b, [[0, 0.08], [0.7, 0.08], [1.1, 0.9, outBack]]), sparkle: b > 1 ? 0.7 : 0, goggles: true, mouth: 'flat', blush: 0.15}} />
        </G>
        <Glow x={960} y={540} r={800} c="Cyan" o={0.12 + 0.2 * seg(b, 1, 2.4)} />
        <Bars k={1} size={210} />
      </>
    );
  }
  const p = b - 2.4;
  const push = ramp(p, 0.7, 1.05, 0, 1, in3);
  const ang = lerp(-34, 34, push);
  const a = (ang * Math.PI) / 180;
  const kx = 960 + Math.sin(a) * 430;
  const ky = 900 - Math.cos(a) * 430;
  return (
    <>
      <rect x={0} y={0} width={1920} height={1080} fill="#221a4c" />
      <path d="M-100,1180 L160,560 L1760,560 L2020,1180Z" fill="#33364f" stroke={INK} strokeWidth={8} />
      <path d="M560,1080 L640,640 L1280,640 L1360,1080Z" fill="#232540" stroke={INK} strokeWidth={8} />
      <path d="M700,720 L1220,720" stroke="#11122a" strokeWidth={46} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={1420} y={960 - i * 62} width={150} height={44} rx={10} fill={push > i / 5 ? '#7ff4ff' : '#3d4273'} stroke={INK} strokeWidth={6} />
      ))}
      <Txt x={1495} y={640} size={54} fill="#7ff4ff" stroke={INK} sw={10} spacing={6}>
        BOOST
      </Txt>
      <path d={`M960,900 L${r1(kx)},${r1(ky)}`} stroke={INK} strokeWidth={54} strokeLinecap="round" />
      <path d={`M960,900 L${r1(kx)},${r1(ky)}`} stroke="#9aa0c4" strokeWidth={38} strokeLinecap="round" />
      <circle cx={r1(kx)} cy={r1(ky)} r={72} fill="#ff4d5e" stroke={INK} strokeWidth={8} />
      <circle cx={r1(kx - 22)} cy={r1(ky - 24)} r={18} fill="#ffb3bd" />
      {/* her hand comes down on the knob */}
      <g transform={`translate(${r1(kx)} ${r1(ky - lerp(520, 0, out3(seg(p, 0, 0.6))))}) rotate(${r1(ang * 0.6 + 16)})`}>
        <path d="M-70,-760 L-84,-90 L84,-90 L70,-760Z" fill="#33364f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-92,-110 L92,-110 L92,-60 L-92,-60Z" fill="#4d5273" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-80,-66 C-96,10 -70,74 0,80 C70,74 96,10 80,-66Z" fill={SKIN} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M-40,40 L-36,-10 M0,52 L0,-6 M40,40 L36,-10" stroke="#9aaae8" strokeWidth={6} strokeLinecap="round" />
      </g>
      <Burst x={kx} y={ky} k={seg(p, 1.05, 1.6)} r={700} c="#7ff4ff" n={22} />
      <Bars k={1} size={130} />
      <Wash o={ramp(p, 1.05, 1.6, 0, 1, in2)} />
    </>
  );
};

/* --------------------------------------------------------------- act five */

/** Full power. */
const S20Boost: FC<ShotProps> = ({t, b}) => {
  const [sx, sy] = shake(t, 5 + 18 * (1 - seg(b, 0, 3)));
  const wide = ramp(b, 4.4, 7, 0, 1, io3);
  const s = lerp(1.3, 0.62, wide);
  const x = keys(b, [
    [0, 260],
    [0.9, 1120, out5],
    [4.4, 980],
    [8, 1240],
  ]);
  const stretch = 1 + 0.45 * (1 - seg(b, 0, 1.2));
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="gum" scroll={t * 9500} t={t} />
        <Streaks t={t} n={70} speed={10000} o={0.85} thick={11} len={900} />
        <Streaks t={t} n={30} speed={12000} o={0.8} thick={5} len={600} color="#9ff7ff" seed={4} />
        <G x={x} y={560 + 14 * Math.sin(t * 9)} s={s * stretch} sy={s} r={-4}>
          <AndyShipSide p={{t, flame: 1.5 + wide * 0.8, boost: true, face: {mouth: 'shout', mo: 1, brow: 1, wind: {ang: Math.PI, amt: 0.95}}, bolt: {eyes: b > 3 ? 'star' : 'squeeze', mouth: 'open', armL: 150, armR: 150}}} />
        </G>
        <Burst x={x - 380} y={560} k={seg(b, 0, 0.9)} r={700} c="#7ff4ff" n={22} />
      </g>
      <Wash o={1 - seg(b, 0, 0.7)} />
      <Slam x={720} y={270} text="BOOOST!" p={b - 0.25} size={250} c="#eaffff" c2="#16a4d8" hold={2.7} rot={-7} />
      <Say at={[640, 850]} to={[940, 660]} text="YAHOOOO!" p={b - 3.3} hold={2.6} size={70} shout />
    </>
  );
};

/** Past two of them, and up out of the clouds into space. */
const S21Overtake: FC<ShotProps> = ({t, b}) => {
  const dist = 300 + t * 6000;
  const px = 300 * Math.sin(b * 0.9);
  const bank = -20 * Math.cos(b * 0.9);
  const up = ramp(b, 5.3, 7.6, 0, 1, io3);
  const c = 60 * Math.sin(b * 0.7 + 1);
  const v: View3 = {horizon: 430 + up * 900, camY: -270, camX: px * 0.55, curve: (z) => (z / 1000) ** 2 * c};
  return (
    <>
      <Sky stops={SKY.gum} />
      <g opacity={1 - up}>
        <GumPlanet x={520 - c * 3} y={230 + up * 400} s={0.5} t={t} />
        <CloudSea y={470 + up * 900} scroll={c * 6} c="#ffc2e6" sh="#f59fd2" size={64} seed={3} />
        <Lane3D v={v} dist={dist} y={0} />
        <Scene3D
          v={v}
          items={[
            ...field(16, 1, 6400, dist, (id) => ({x: (id % 2 ? 1 : -1) * (760 + hash(id, 2) * 520), y: 0, el: <Spire h={760 + hash(id, 3) * 700} w={170} a={id % 3 ? '#ff6fb5' : '#5fd8ff'} top={id % 4 ? 'ball' : 'swirl'} />})),
            ...field(8, 4, 6400, dist, (id) => ({x: (hash(id, 5) - 0.5) * 2600, y: -700 - hash(id, 6) * 500, el: <Cloud x={0} y={0} s={2.2} seed={id} />})),
            {x: -280, y: -260, z: keys(b, [[0, 2600], [2.1, 140], [2.4, 20]]), key: 'needle', el: <RivalRear kind="needle" t={t} bank={10 * Math.sin(t * 3)} />},
            {x: 320, y: -250, z: keys(b, [[0, 5600], [4.5, 140], [4.8, 20]]), key: 'twin', el: <RivalRear kind="twin" t={t} bank={-8 * Math.sin(t * 2.4)} />},
          ]}
        />
      </g>
      {up > 0 ? (
        <g opacity={up}>
          <Sky stops={SKY.space} />
          <Stars t={t} n={200} dy={t * 300} />
        </g>
      ) : null}
      <FocusLines t={t} o={0.3 + up * 0.3} inner={560} n={70} color={up > 0.5 ? '#9ff7ff' : '#fff'} />
      <G x={960 + px * 0.45} y={810 + 8 * Math.sin(t * 7) - up * 120} s={0.98}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.5, boost: true}} />
      </G>
      <Place n={b > 4.6 ? 2 : 3} p={b > 4.6 ? b - 4.6 : b - 2.2} />
    </>
  );
};

/** The candy belt, seen from in front: she dances through it. */
const S22Belt: FC<ShotProps> = ({t, b}) => {
  const dist = -t * 2600;
  const roll = ramp(b, 4, 5.5, 0, 360, io3);
  const x = 520 * Math.sin(b * 0.95);
  const y = -40 + 220 * Math.sin(b * 1.35 + 1);
  const v: View3 = {horizon: 540, camY: 0, far: 6400, near: 200};
  return (
    <>
      <Sky stops={SKY.space} />
      <Stars t={t} n={200} />
      <GumPlanet x={1500} y={900} s={1.1} t={t} />
      <Scene3D
        v={v}
        items={[
          ...candyField(22, 3, dist, t, 4200, 0),
          {x: -60, y: 20, z: keys(b, [[3.6, 210], [6, 5200, in2]]), key: 'big', el: b > 3.6 ? <g transform="scale(3.4)"><Candy kind="donut" seed={2} rot={t * 40} /></g> : null, solid: true},
          {
            x,
            y,
            z: 860,
            key: 'ship',
            solid: true,
            el: <AndyShipFront p={{t, bank: -26 * Math.cos(b * 0.95) + roll, boost: true, face: {mouth: 'grin', mo: 0.9, brow: 0.8}, bolt: {eyes: roll > 20 && roll < 340 ? 'squeeze' : 'wide', mouth: 'o'}}} />,
          },
        ]}
      />
      <FocusLines t={t} o={0.22} inner={640} n={60} color="#b48cff" />
      <Card x={80} y={170} title="THE CANDY BELT" p={b - 0.3} hold={3.2} c="#7a58cf" />
      <Say at={[960 + x * 0.9 + 330, 300 + y * 0.9]} to={[960 + x * 0.9 + 120, 440 + y * 0.9]} text="BEEEEP!!" p={b - 4.2} hold={1.8} size={58} />
    </>
  );
};

/** In the cockpit: hard left, hard right. */
const S23Steer: FC<ShotProps> = ({t, b}) => {
  const steer = 30 * Math.sin((b * Math.PI) / 2);
  const dist = -t * 3000;
  const v: View3 = {horizon: 400, camY: 0, far: 6400, near: 260, camX: steer * 6};
  const whoosh = (at: number, kind: CandyKind, y: number, dir: number): ReactNode => {
    const k = seg(b, at, at + 0.4);
    return k > 0 && k < 1 ? (
      <g transform={tf(lerp(dir > 0 ? -500 : 2420, dir > 0 ? 2420 : -500, k), y, 3.2, k * 200)} opacity={0.9}>
        <Candy kind={kind} seed={at} />
      </g>
    ) : null;
  };
  const [sx, sy] = shake(t, 5);
  return (
    <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
      <Cockpit
        t={t}
        dash="boost"
        zoom={1.18}
        dy={-90}
        f={{t, steer, lean: steer * 0.3, yaw: -steer / 70, tilt: steer * 0.2, brow: 0.9, mouth: b > 5 ? 'grin' : 'grit', mo: 0.9, goggles: true, wind: {ang: -Math.PI / 2 + steer / 60, amt: 0.35}, open: blink(t)}}
        bolt={{t, eyes: b > 5 ? 'star' : 'squeeze', mouth: 'open', armL: 140 + 30 * Math.sin(t * 16), armR: 140 - 30 * Math.sin(t * 16), tilt: -steer * 0.5}}
      >
        <g transform={`rotate(${r1(-steer * 0.5)} 960 400)`}>
          <Sky stops={SKY.space} />
          <Stars t={t} n={160} dx={-steer * 30} />
          <Scene3D v={v} items={candyField(24, 6, dist, t, 4600, 0)} />
          <FocusLines t={t} cy={400} o={0.3} inner={380} color="#b48cff" />
        </g>
      </Cockpit>
      {whoosh(1.9, 'ball', 420, 1)}
      {whoosh(3.9, 'wrap', 700, -1)}
      {whoosh(5.9, 'rock', 380, 1)}
      <Say at={[430, 200]} to={[740, 370]} text={'HOLD ON,\nBOLT!'} p={b - 0.4} hold={2.6} size={60} shout />
      <Say at={[1660, 130]} to={[1560, 300]} text="BEEEP!" p={b - 3.2} hold={1.9} size={58} />
    </g>
  );
};

/** Vex shoots gum at her. She is not there any more. */
const S24Missiles: FC<ShotProps> = ({t, b}) => {
  if (b < 3) {
    const shots = [1, 1.5, 2];
    const recoil = shots.reduce((acc, s) => acc + (b > s ? 26 * Math.exp(-(b - s) * 7) : 0), 0);
    return (
      <>
        <Backdrop zone="space" scroll={t * 1800} t={t} />
        <Streaks t={t} n={26} speed={4000} o={0.4} />
        <G x={1180 + recoil} y={470 + 10 * Math.sin(t * 5)} s={1.05}>
          <VexShipSide p={{t, flame: 1.2, eyes: 'laugh', cannon: ramp(b, 0, 0.8, 0, 1, outBack)}} />
        </G>
        {shots.map((s) =>
          b > s ? (
            <g key={s}>
              <G x={1120 - (b - s) * 1500} y={562 + (b - s) * 40} s={0.62} r={90}>
                <GumMissile t={t} />
              </G>
              <Burst x={1110} y={560} k={seg(b, s, s + 0.4)} r={170} c="#ff8fd8" />
            </g>
          ) : null,
        )}
        <Say at={[640, 220]} to={[1180, 380]} text={'CHEW ON\nTHIS!'} p={b - 0.2} hold={2.6} size={62} shout />
      </>
    );
  }
  const p = b - 3;
  const dist = 4000 + t * 3600;
  const px = keys(p, [
    [0, 0],
    [0.9, 330],
    [1.9, -340],
    [2.9, 0],
    [5, 0],
  ]);
  const py = keys(p, [
    [0, 0],
    [2.5, 0],
    [3.1, -170, out3],
    [4, 0],
  ]);
  const bank = keys(p, [
    [0, 0],
    [0.5, 24],
    [1.3, -26],
    [2.3, 22],
    [3, 0],
  ]);
  const v: View3 = {horizon: 470, camY: -200, camX: px * 0.6};
  const hits: Array<[number, number, number]> = [
    [1.2, -150, 200],
    [2.2, 200, 1700],
    [3.2, 0, 960],
  ];
  return (
    <>
      <Sky stops={SKY.space} />
      <Stars t={t} n={200} />
      <GumPlanet x={1500} y={840} s={0.9} t={t} />
      <Scene3D
        v={v}
        items={[
          ...candyField(18, 9, dist, t, 4200),
          {x: 200 * Math.sin(t * 2), y: -330, z: 3400, key: 'vex', el: <VexShipRear p={{t, bank: 10 * Math.sin(t * 2)}} />},
          ...hits.map(([at, x], i): Item3 => ({x, y: -250, z: lerp(5600, 120, seg(p, at - 1.2, at)), key: `m${i}`, el: p < at ? <GumMissile t={t} /> : null})),
        ]}
      />
      {hits.map(([at, , sx], i) => (
        <GumSplat key={i} x={sx} y={i === 2 ? 1010 : 880} k={seg(p, at, at + 1.6) * (1 - seg(p, at + 1.6, at + 2.2))} r={230} seed={i} />
      ))}
      <FocusLines t={t} o={0.22} inner={640} n={60} color="#b48cff" />
      <G x={960 + px * 0.5} y={800 + py + 8 * Math.sin(t * 7)} s={0.95}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.4, boost: true}} />
      </G>
      <Say at={[520, 300]} to={[840, 640]} text="NICE TRY!" p={p - 3.4} hold={1.5} size={64} shout />
    </>
  );
};

/** A giant doughnut. There is a hole in it. */
const S25Donut: FC<ShotProps> = ({t, b}) => {
  const dist = 9000 + t * 3800;
  const through = b - 4.2;
  const bank = keys(b, [
    [0, 0],
    [3.1, 0],
    [3.8, 88, outBack],
    [4.6, 88],
    [5.3, 0],
  ]);
  const v: View3 = {horizon: 470, camY: -260};
  return (
    <>
      <Sky stops={SKY.space} />
      <Stars t={t} n={200} />
      <Scene3D
        v={v}
        items={[
          ...candyField(18, 12, dist, t, 4600, 700),
          {x: 0, y: -260, z: lerp(6400, 40, seg(b, 0, 4.25)), key: 'donut', solid: true, el: <g transform="scale(6.2)"><Candy kind="donut" seed={0} rot={t * 14} /></g>},
          {x: 160 * Math.sin(t * 2), y: -330, z: keys(b, [[4.4, 3000], [8, 1700]]), key: 'vex', el: b > 4.4 ? <VexShipRear p={{t, bank: 8 * Math.sin(t * 2)}} /> : null},
        ]}
      />
      <FocusLines t={t} o={0.22 + 0.4 * seg(b, 3, 4.2) * (1 - seg(through, 0, 1))} inner={600} n={70} color="#ffd0ea" />
      <G x={960} y={800 + 8 * Math.sin(t * 7)} s={0.95}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.4, boost: true}} />
      </G>
      {through > 0 && through < 2
        ? Array.from({length: 40}, (_, i) => {
            const a = hash(i, 1) * Math.PI * 2;
            const d = 200 + through * (500 + hash(i, 2) * 900);
            return <rect key={i} x={-20} y={-7} width={40} height={14} rx={7} fill={['#fff', '#7ff4ff', '#ffe27a', '#ff6fb5'][i % 4]} opacity={1 - through / 2} transform={`translate(${r1(960 + Math.cos(a) * d)} ${r1(520 + Math.sin(a) * d)}) rotate(${r1(i * 47 + t * 300)})`} />;
          })
        : null}
      <Wash c="#ffb3e6" o={clamp(0.9 - Math.abs(through) * 2.2)} />
      <Say at={[1500, 620]} to={[1150, 760]} text={'TOO\nSMALL!!'} p={b - 0.8} hold={1.7} size={56} />
      <Say at={[440, 620]} to={[800, 760]} text="TRUST ME!" p={b - 2.3} hold={1.6} size={62} shout />
      <Slam x={960} y={330} text="SHORTCUT!" p={through - 0.35} size={210} c="#fff" c2="#ff3fa4" hold={2.6} />
    </>
  );
};

/** The big one rams her. Twice. The third time she brakes. */
const S26Ram: FC<ShotProps> = ({t, b}) => {
  const hit = (at: number) => (b > at ? Math.exp(-(b - at) * 4.5) : 0);
  const h1 = hit(2);
  const h2 = hit(4);
  const dive = seg(b, 5.6, 6.1);
  const ax = keys(b, [
    [0, 900],
    [5.4, 900],
    [6, 400, out3],
    [6.6, 400],
    [8, 1260, io3],
  ]);
  const ay = 640 + 60 * h1 + 90 * h2 - ramp(b, 6.6, 7.6, 0, 170, io3);
  const tx = keys(b, [
    [0, -600],
    [1.3, 760, out3],
    [5.6, 780],
    [6.7, 1420, out3],
    [8, 500, in2],
  ]);
  const ty = keys(b, [
    [0, 380],
    [1.7, 380],
    [2, 500, in3],
    [2.6, 390, out3],
    [3.7, 380],
    [4, 510, in3],
    [4.6, 380, out3],
    [5.6, 340],
    [6.1, 720, in2],
    [8, 740],
  ]);
  const mx = keys(b, [
    [5.4, 2700],
    [6.7, 1640],
    [8, 720, in2],
  ]);
  const crash = b - 6.7;
  const [sx, sy] = shake(t, 4 + 26 * Math.max(h1, h2, crash > 0 ? Math.exp(-crash * 4) : 0));
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="space" scroll={t * 2600} t={t} />
        <Streaks t={t} n={30} speed={5000} o={0.45} />
        {b > 5.3 ? (
          <g transform={tf(mx, 740, 3.1, 8)}>
            <Candy kind="mallow" />
          </g>
        ) : null}
        <G x={tx} y={ty + 8 * Math.sin(t * 6)} s={0.95} r={dive * 14 * (1 - seg(crash, 0, 0.3))}>
          <RivalSide kind="tank" t={t} flame={crash > 0 ? 0 : 1.2} />
        </G>
        <G x={ax} y={ay + 10 * Math.sin(t * 6)} s={0.92} r={3 * h1 + 5 * h2}>
          <AndyShipSide
            p={{
              t,
              flame: b > 5.4 && b < 6.6 ? 0.15 : 1.2,
              boost: true,
              face: b < 5.4 ? {mouth: 'grit', brow: 1, sweat: h1 + h2 > 0.2} : b < 6.8 ? {mouth: 'smirk', brow: 0.6} : {mouth: 'grin', happy: true, mo: 1},
              bolt: {eyes: b < 5.4 ? 'angry' : 'happy', mouth: b < 5.4 ? 'zig' : 'open'},
            }}
          />
        </G>
        <Sparks x={ax - 20} y={ay - 90} t={t} k={Math.max(h1, h2) * 1.5} r={240} n={16} />
        <Burst x={1500} y={720} k={seg(crash, 0, 1)} r={520} c="#fff" c2="#ffe6f6" n={18} />
        {crash > 0
          ? Array.from({length: 9}, (_, i) => (
              <circle key={i} cx={r1(mx - 160 + (hash(i, 1) - 0.5) * 500 - crash * 60)} cy={r1(740 + (hash(i, 2) - 0.5) * 380)} r={r1(50 + hash(i, 3) * 60 + crash * 20)} fill="#fff8fc" opacity={clamp(1 - crash * 1.1)} />
            ))
          : null}
      </g>
      <Slam x={1340} y={300} text="BAM!" p={b - 2} size={220} c="#ffe27a" c2="#e0401f" hold={1.2} rot={8} />
      <Slam x={1340} y={300} text="WHAM!" p={b - 4} size={220} c="#ffe27a" c2="#e0401f" hold={1.2} rot={-8} />
      <Slam x={1300} y={300} text="POOF!" p={crash} size={220} c="#fff" c2="#b48cff" hold={1.2} rot={6} />
      <Say at={[420, 300]} to={[760, 520]} text="HEY! WATCH IT!" p={b - 2.4} hold={1.4} size={54} shout />
    </>
  );
};

/** Second place, right behind him. He does not take it well. */
const S27Second: FC<ShotProps> = ({t, b}) => {
  if (b < 3) {
    return (
      <>
        <Backdrop zone="space" scroll={t * 2600} t={t} />
        <Streaks t={t} n={30} speed={5000} o={0.45} />
        <G x={1380} y={420 + 10 * Math.sin(t * 5)} s={0.9}>
          <VexShipSide p={{t, flame: 1.2, eyes: 'angry'}} />
        </G>
        <G x={ramp(b, 0, 3, 60, 760, out3)} y={650 + 10 * Math.sin(t * 6)} s={0.92} r={-2}>
          <AndyShipSide p={{t, flame: 1.3, boost: true, face: {mouth: 'grin', brow: 0.8, mo: 0.7}, bolt: {eyes: 'happy', armR: 150}}} />
        </G>
        <Place n={2} p={b - 0.9} />
      </>
    );
  }
  if (b < 6) {
    const p = b - 3;
    const flip = ramp(p, 1.5, 1.8, 0, 1, outBack);
    return (
      <>
        <rect x={0} y={0} width={1920} height={1080} fill="#1a0f2e" />
        <Glow x={960} y={400} r={900} c="Hot" o={0.2 + 0.5 * flip} />
        <FocusLines t={t} o={0.3} inner={480} color="#5a1c6e" />
        <G x={820 + 8 * Math.sin(t * 50)} y={560} s={1.9}>
          <Vex p={{t, eyes: 'angry', glow: 0.6 + 0.4 * flip, tilt: 3 * Math.sin(t * 40)}} />
        </G>
        <g transform="translate(1560 720)">
          <rect x={-170} y={-230} width={340} height={460} rx={30} fill="#33224f" stroke={INK} strokeWidth={8} />
          <circle cx={0} cy={-140} r={44} fill={flip > 0.5 ? '#ff4d5e' : '#4a3d6e'} stroke={INK} strokeWidth={7} />
          {flip > 0.5 ? <Glow x={0} y={-140} r={160} c="Red" o={0.8} /> : null}
          <rect x={-40} y={-60} width={80} height={220} rx={40} fill="#150e27" stroke={INK} strokeWidth={7} />
          <circle cx={0} cy={r1(lerp(110, -10, flip))} r={56} fill="#ffe27a" stroke={INK} strokeWidth={8} />
          <Txt x={0} y={210} size={50} fill="#ffe27a" stroke={INK} sw={9} spacing={8}>
            ZAP
          </Txt>
        </g>
        <Say at={[480, 190]} to={[720, 380]} text="ENOUGH!!" p={p - 0.2} hold={2.4} size={76} shout />
      </>
    );
  }
  const p = b - 6;
  const charge = seg(p, 0, 2);
  const [sx, sy] = shake(t, charge * 14);
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="space" scroll={t * 2600} t={t} />
        <G x={1300} y={430} s={0.9}>
          <path d="M-40,-50 L-40,-150" stroke={INK} strokeWidth={16} strokeLinecap="round" />
          <path d="M-110,-150 Q-40,-90 30,-150Z" fill="#c9cde4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <VexShipSide p={{t, flame: 1.2, eyes: 'glare'}} />
        </G>
        <G x={700} y={660 + 10 * Math.sin(t * 6)} s={0.92}>
          <AndyShipSide p={{t, flame: 1.3, boost: true, face: {mouth: 'o', mo: 0.8, brow: -0.3, browUp: 1}, bolt: {eyes: 'wide', mouth: 'o'}}} />
        </G>
        {[0, 1, 2].map((i) => {
          const k = (((p * 1.6 + i / 3) % 1) + 1) % 1;
          return <circle key={i} cx={1264} cy={280} r={r1(lerp(520, 30, k))} fill="none" stroke={i % 2 ? '#fff' : '#ff8fe0'} strokeWidth={r1(10 + 14 * k)} opacity={r1(k * charge)} />;
        })}
        <Glow x={1264} y={280} r={120 + charge * 500} c="Hot" o={charge} />
        <Sparks x={1264} y={280} t={t} k={charge} r={260} c="#ffb3ec" spread={Math.PI * 2} n={16} />
      </g>
      <Wash o={ramp(p, 1.5, 2, 0, 1, in2)} />
    </>
  );
};

export const ACT4: Cue[] = [
  [8, S15GumPop],
  [8, S16Alarm],
  [8, S17Repair],
  [4, S18Snap],
  [4, S19Lever],
];

export const ACT5: Cue[] = [
  [8, S20Boost],
  [8, S21Overtake],
  [8, S22Belt],
  [8, S23Steer],
  [8, S24Missiles],
  [8, S25Donut],
  [8, S26Ram],
  [8, S27Second],
];

