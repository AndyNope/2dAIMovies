import {useId, type FC, type ReactNode} from 'react';
import {AndyBust, blink} from '../andy';
import {AndyFigure, Bolt, POSES, Vex, mixPose} from '../cast';
import {Cam, FocusLines, G, Glow, INK, Say, Sparkle, Streaks, Txt, Wash, shake, tf} from '../kit';
import type {Cue} from '../RaceFilm';
import {Backdrop, Place, Rush, Slam, Sparks} from '../sets';
import {AndyShipRear, AndyShipSide, PrizeShip, RivalSide, VexShipRear, VexShipSide} from '../ships';
import {clamp, hash, in2, io3, keys, lerp, out3, out5, outBack, poly, pulse, r1, ramp, seg, type Pt, type ShotProps} from '../time';
import {Burst, Checker, CloudSea, Confetti, Crowd, Firework, GumBubble, GumPlanet, GumSplat, Lane3D, SKY, Scene3D, Sky, Skyline, Spire, Stars, field, project, type View3} from '../world';
import {RAINBOW} from './part4';

/** Bolt standing in for the missing wing, in the coordinates of the side-view ship. */
const boltWing = (t: number, eyes: 'angry' | 'happy' | 'star' | 'squeeze' = 'angry', arms = 80): ReactNode => (
  <g transform="translate(-30 58)">
    <path d="M-20,30 L-190,120 L-80,126 L110,44Z" fill="#b9bdd6" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M-40,58 L-150,112 M20,48 L-60,112" stroke={INK} strokeWidth={3} opacity={0.5} />
    <g transform="scale(0.5)">
      <Bolt p={{t, eyes, mouth: eyes === 'angry' ? 'zig' : 'open', armL: arms, armR: arms}} />
    </g>
  </g>
);

/** Small framed picture inside the picture. */
const Inset: FC<{x: number; y: number; w: number; h: number; k?: number; rot?: number; children: ReactNode}> = ({x, y, w, h, k = 1, rot = -4, children}) => {
  const id = useId().replace(/:/g, '');
  if (k <= 0.01) {
    return null;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r1(k)})`}>
      <clipPath id={id}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} />
      </clipPath>
      <rect x={-w / 2 + 12} y={-h / 2 + 14} width={w} height={h} rx={26} fill={INK} opacity={0.6} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${-w / 2} ${-h / 2})`}>{children}</g>
      </g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="none" stroke="#fff" strokeWidth={14} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

/** The rainbow track, as six lanes side by side. */
const RainbowLane: FC<{v: View3; dist: number}> = ({v, dist}) => (
  <>
    {RAINBOW.map((c, i) => (
      <Lane3D key={c} v={{...v, camX: (v.camX ?? 0) - (i - 2.5) * 190}} dist={dist} y={0} width={190} a={c} b={`${c}c8`} edge={c} />
    ))}
  </>
);

/** Finish arch, 1700 wide, standing on (0, 0). */
const FinishGate: FC = () => (
  <g>
    <path d="M-800,0 L-800,-900 M800,0 L800,-900" stroke={INK} strokeWidth={110} />
    <path d="M-800,0 L-800,-900 M800,0 L800,-900" stroke="#fff" strokeWidth={84} />
    {[-800, 800].map((x) => [0, 1, 2, 3].map((j) => <rect key={`${x}${j}`} x={x - 42} y={-200 - j * 200} width={84} height={100} fill="#ff6fb5" />))}
    <Checker x={-860} y={-1080} w={1720} h={240} cell={86} />
    <Glow x={0} y={-600} r={1100} c="Gold" o={0.5} />
  </g>
);

const Trophy: FC = () => (
  <g transform="translate(0 -30)">
    <path d="M-34,-60 L34,-60 L28,-6 Q0,26 -28,-6Z" fill="#ffd76a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M-34,-50 C-64,-50 -62,-10 -30,-12 M34,-50 C64,-50 62,-10 30,-12" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M-34,-50 C-64,-50 -62,-10 -30,-12 M34,-50 C64,-50 62,-10 30,-12" fill="none" stroke="#ffd76a" strokeWidth={6} strokeLinecap="round" />
    <path d="M-8,10 L8,10 L10,34 L-10,34Z" fill="#ffb93a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-26} y={34} width={52} height={16} rx={4} fill="#ffd76a" stroke={INK} strokeWidth={5} />
    <path d="M-18,-48 L-14,-18" stroke="#fff6c8" strokeWidth={7} strokeLinecap="round" />
    <Sparkle x={16} y={-66} r={20} c="#fff" />
  </g>
);

/* ---------------------------------------------------------------- act ten */

/** Out of the slingshot like a comet. */
const S41Comet: FC<ShotProps> = ({t, b}) => {
  const [sx, sy] = shake(t, 5 + 14 * (1 - seg(b, 0, 3)));
  const x = keys(b, [
    [0, 120],
    [1, 1080, out5],
    [8, 1160],
  ]);
  const twin = seg(b, 2, 3.7);
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="dusk" scroll={30000 + t * 12000} t={t} />
        <Streaks t={t} n={60} speed={11000} o={0.8} thick={10} len={900} />
        {RAINBOW.map((c, i) => (
          <Streaks key={c} t={t} n={7} speed={13000} o={0.85} thick={12} len={1100} color={c} seed={i + 20} />
        ))}
        {RAINBOW.map((c, i) => (
          <path key={c} d={`M${r1(x - 250)},${r1(540 + (i - 2.5) * 17)} C${r1(x - 800)},${r1(540 + (i - 2.5) * 22 + 30 * Math.sin(t * 9 + i))} ${r1(x - 1500)},${r1(560 + (i - 2.5) * 30 + 50 * Math.sin(t * 7))} ${r1(x - 2400)},${r1(600 + (i - 2.5) * 40)}`} fill="none" stroke={c} strokeWidth={18} opacity={0.9} />
        ))}
        {twin > 0 && twin < 1 ? (
          <G x={lerp(2300, -500, twin)} y={300 + 80 * Math.sin(twin * 9)} s={0.7} r={twin > 0.45 ? (twin - 0.45) * 900 : 0}>
            <RivalSide kind="twin" t={t} />
          </G>
        ) : null}
        <G x={x} y={540 + 12 * Math.sin(t * 9)} s={1.15 * (1 + 0.4 * (1 - seg(b, 0, 1.2)))} sy={1.15} r={-3}>
          <AndyShipSide p={{t, flame: 1.9, boost: true, wingOff: true, bolt: null, extra: boltWing(t, b > 4 ? 'star' : 'squeeze'), face: {mouth: b > 4 ? 'grin' : 'shout', mo: 1, brow: 1, wind: {ang: Math.PI, amt: 0.95}}}} />
        </G>
      </g>
      <Wash o={1 - seg(b, 0, 0.8)} />
      <Slam x={760} y={250} text="MAX SPEED!" p={b - 0.3} size={220} c="#fff" c2="#ff3fa4" hold={2.5} rot={-6} />
      <Place n={2} p={b - 3.5} />
    </>
  );
};

/** The rainbow straight. One ship left to catch. */
const S42Hunt: FC<ShotProps> = ({t, b}) => {
  const dist = 800 + t * 5200;
  const vx = 260 * Math.sin(t * 2.1);
  const px = keys(b, [
    [0, 0],
    [2, -200],
    [4, 220],
    [6, -160],
    [8, 0],
  ]);
  const v: View3 = {horizon: 430, camY: -270, camX: px * 0.55};
  const vz = keys(b, [
    [0, 3400],
    [7, 760, out3],
    [8, 620],
  ]);
  const [sx2, sy2] = project(vx, -270, vz, v);
  return (
    <>
      <Sky stops={SKY.dusk} y1={700} />
      <Stars t={t} n={70} y1={420} o={0.7} />
      <GumPlanet x={420} y={220} s={0.42} t={t} />
      <CloudSea y={470} c="#f79acb" sh="#e07ab8" size={64} seed={3} />
      <rect x={0} y={520} width={1920} height={600} fill="#f79acb" />
      <Glow x={960} y={430} r={300} c="Gold" o={0.9} />
      <RainbowLane v={v} dist={dist} />
      <Scene3D
        v={v}
        items={[
          ...field(14, 41, 6400, dist, (id) => ({x: (id % 2 ? 1 : -1) * 820, y: 0, el: <Spire h={620} w={110} a="#ffd76a" b="#fff" top="ball" />})),
          {x: vx, y: -270, z: vz, key: 'vex', el: <VexShipRear p={{t, bank: 16 * Math.cos(t * 2.1)}} />},
        ]}
      />
      <FocusLines t={t} o={0.3} inner={600} n={70} />
      <G x={960 + px * 0.45} y={810 + 8 * Math.sin(t * 7)} s={0.98}>
        <AndyShipRear p={{t, bolt: null, boltWing: true, bank: keys(b, [[0, 0], [1, -16], [3, 18], [5, -16], [7, 10], [8, 0]]), flame: 1.6, boost: true, wingOff: true}} />
      </G>
      <Say at={[sx2 + 330, sy2 - 190]} to={[sx2 + 90, sy2 - 60]} text="IMPOSSIBLE!" p={b - 3.2} hold={2} size={58} shout />
    </>
  );
};

/** Side by side. */
const S43Duel: FC<ShotProps> = ({t, b}) => {
  const hit = (at: number) => (b > at ? Math.exp(-(b - at) * 4) : 0);
  const pre = (at: number) => seg(b, at - 0.35, at);
  const h = [hit(2), hit(4), hit(6)];
  const push = Math.max(...h);
  const lunge = Math.max(pre(2) * (b < 2 ? 1 : 0), pre(4) * (b < 4 ? 1 : 0), pre(6) * (b < 6 ? 1 : 0));
  const [sx, sy] = shake(t, 4 + 24 * push);
  const win = seg(b, 6, 7.4);
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="dusk" scroll={30000 + t * 3200} t={t} ground={false} />
        {RAINBOW.map((c, i) => (
          <rect key={c} x={-100} y={930 + i * 26} width={2200} height={27} fill={c} />
        ))}
        <Streaks t={t} n={30} speed={6000} o={0.6} />
        <Streaks t={t} n={14} speed={7000} o={0.9} y0={930} y1={1080} thick={9} />
        <G x={860 + 20 * Math.sin(t * 3)} y={370 + lunge * 110 - push * 30 - win * 120 + 8 * Math.sin(t * 5)} s={1.05} r={lunge * 6 - win * 8 + (win > 0 ? 4 * Math.sin(t * 30) : 0)}>
          <VexShipSide p={{t, flame: 1.3, eyes: win > 0 ? 'shock' : 'angry'}} />
        </G>
        <G x={1000 - 20 * Math.sin(t * 3)} y={720 - lunge * 70 + push * 40 + 8 * Math.sin(t * 6)} s={1.0} r={-lunge * 5}>
          <AndyShipSide p={{t, flame: 1.5, boost: true, wingOff: true, bolt: null, extra: boltWing(t, 'angry'), face: {mouth: 'grit', brow: 1, sweat: push > 0.3, look: [0, -0.6]}}} />
        </G>
        <Sparks x={940} y={560} t={t} k={push * 1.6} r={320} n={18} />
      </g>
      <Inset x={330} y={230} w={460} h={300} k={outBack(seg(b, 0.4, 0.9)) * (1 - seg(b, 7, 7.5))} rot={-5}>
        <Rush t={t} a="#3a1250" b="#7a2488" focus />
        <G x={230} y={190} s={0.92}>
          <Vex p={{t, eyes: win > 0 ? 'shock' : 'angry', glow: 0.6, tilt: 4 * Math.sin(t * 30)}} />
        </G>
      </Inset>
      <Inset x={1590} y={850} w={460} h={300} k={outBack(seg(b, 0.7, 1.2)) * (1 - seg(b, 7, 7.5))} rot={4}>
        <Rush t={t} a="#ff9fdc" b="#ffd3ee" focus />
        <G x={230} y={200} s={1.15}>
          <AndyBust f={{t, brow: 1, mouth: win > 0 ? 'shout' : 'grit', mo: 1, goggles: true, wind: {ang: Math.PI, amt: 0.8}, open: 0.85}} />
        </G>
      </Inset>
      <Slam x={1380} y={300} text="CLANG!" p={b - 2} size={200} c="#ffe27a" c2="#e0401f" hold={1.2} rot={8} />
      <Slam x={520} y={820} text="CRASH!" p={b - 4} size={200} c="#ffe27a" c2="#e0401f" hold={1.2} rot={-8} />
      <Slam x={1380} y={300} text="BANG!" p={b - 6} size={220} c="#fff" c2="#ff3fa4" hold={1.4} rot={8} />
    </>
  );
};

/** He shoots from point-blank. Bolt has a bat. */
const S44Deflect: FC<ShotProps> = ({t, b}) => {
  const vexAt: Pt = [lerp(620, 300, io3(seg(b, 5, 8))), 330 + 8 * Math.sin(t * 5)];
  const andyAt: Pt = [lerp(1240, 1480, io3(seg(b, 5, 8))), 740 + 8 * Math.sin(t * 6)];
  const muzzle: Pt = [vexAt[0] - 20, vexAt[1] + 96];
  const boltAt: Pt = [andyAt[0] - 110, andyAt[1] - 190];
  const pivot: Pt = [boltAt[0] - 30, boltAt[1] + 52];
  const bat: Pt = [pivot[0] - 150, pivot[1] - 6];
  const swing = keys(b, [[0, 24], [2.6, 24], [3.7, 84, out3], [4, 4, in2], [4.5, -46, out3], [5.4, 24, io3]]);
  const engines: Pt = [vexAt[0] - 300, vexAt[1]];
  const out = seg(b, 2.6, 4);
  const back = seg(b, 4, 5);
  const ball: Pt | null =
    b < 0.8 ? null : b < 2.6 ? muzzle : b < 4 ? [lerp(muzzle[0], bat[0], out), lerp(muzzle[1], bat[1], out)] : b < 5 ? [lerp(bat[0], engines[0], back), lerp(bat[1], engines[1], back) - Math.sin(back * Math.PI) * 120] : null;
  const size = b < 2.6 ? ramp(b, 0.8, 2.6, 0.15, 0.7, out3) * (1 + 0.08 * Math.sin(t * 40)) : 0.7;
  const [sx, sy] = shake(t, b > 4 && b < 4.8 ? 22 * (1 - seg(b, 4, 4.8)) : 3);
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="dusk" scroll={30000 + t * 3200} t={t} ground={false} />
        {RAINBOW.map((c, i) => (
          <rect key={c} x={-100} y={930 + i * 26} width={2200} height={27} fill={c} />
        ))}
        <Streaks t={t} n={30} speed={6000} o={0.6} />
        <G x={vexAt[0]} y={vexAt[1]} s={1.0} r={b > 5 ? 6 * Math.sin(t * 24) : 0}>
          <VexShipSide p={{t, flame: b > 5 ? 0.2 * (1 - seg(b, 5, 5.8)) : 1.3, eyes: b > 4 ? 'shock' : 'laugh', cannon: ramp(b, 0, 0.6, 0, 1, outBack), gummed: ramp(b, 5, 5.7, 0, 1.15, outBack) + 0.25 * seg(b, 5.7, 8)}} />
        </G>
        {/* Bolt stands up on the back seat, with the wing panel as a bat */}
        <g transform={`translate(${r1(pivot[0])} ${r1(pivot[1])}) rotate(${r1(swing)})`}>
          <path d="M14,-13 L-150,-44 L-208,-16 L-192,24 L14,13Z" fill="#b9bdd6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-60,-20 L-180,-30 M-40,8 L-186,10" stroke={INK} strokeWidth={3} opacity={0.5} />
        </g>
        <G x={boltAt[0]} y={boltAt[1]} s={0.62} r={(swing - 24) * 0.2}>
          <Bolt p={{t, eyes: b > 4 ? 'star' : 'angry', mouth: b > 4 ? 'open' : 'zig', armL: 100, armR: -80}} />
        </G>
        <G x={andyAt[0]} y={andyAt[1]} s={1.0}>
          <AndyShipSide p={{t, flame: 1.5, boost: true, wingOff: true, bolt: null, face: b < 4 ? {mouth: 'o', mo: 0.9, brow: -0.4, browUp: 1, look: [-0.6, -0.5], sweat: true} : {mouth: 'grin', mo: 1, brow: 0.8}}} />
        </G>
        {ball ? (
          <g transform={tf(ball[0], ball[1], size)}>
            <circle r={100} fill="#ff6fbe" stroke={INK} strokeWidth={8} />
            <ellipse cx={-36} cy={-40} rx={26} ry={14} fill="#ffc9ea" transform="rotate(-30 -36 -40)" />
          </g>
        ) : null}
        <Burst x={bat[0]} y={bat[1]} k={seg(b, 4, 4.7)} r={520} c="#ffe27a" n={20} />
        <GumSplat x={engines[0]} y={engines[1]} k={seg(b, 5, 6) * (1 - seg(b, 5.8, 6.4))} r={220} />
      </g>
      {b > 2.6 && b < 4 ? <FocusLines t={t} cx={bat[0]} cy={bat[1]} o={0.5} inner={420} /> : null}
      <Say at={[vexAt[0] - 250, 180]} to={[vexAt[0] + 60, 320]} text="BYE-BYE!" p={b - 0.3} hold={1.6} size={62} shout />
      <Slam x={1360} y={300} text="BONK!" p={b - 4} size={280} c="#ffe27a" c2="#e0401f" hold={1.3} rot={-8} />
      <Say at={[vexAt[0] + 240, 170]} to={[vexAt[0] + 80, 320]} text={'WHAT?!\nMY ENGINES!'} p={b - 5.6} hold={2.2} size={54} />
    </>
  );
};

/** His own gum swallows him. First place. */
const S45VexBubble: FC<ShotProps> = ({t, b}) => {
  if (b >= 5.6) {
    const p = b - 5.6;
    return (
      <>
        <Backdrop zone="dusk" scroll={30000 + t * 3400} t={t} ground={false} />
        {RAINBOW.map((c, i) => (
          <rect key={c} x={-100} y={930 + i * 26} width={2200} height={27} fill={c} />
        ))}
        <Streaks t={t} n={34} speed={6400} o={0.6} />
        <G x={1040} y={540 + 10 * Math.sin(t * 6)} s={ramp(p, 0, 0.6, 2.0, 1.8, out3)} r={-3}>
          <AndyShipSide
            p={{
              t,
              flame: 1.5,
              boost: true,
              wingOff: true,
              bolt: null,
              face: {mouth: 'grin', mo: 1, happy: p > 0.8, yaw: -0.35, brow: 0.3, blush: 0.9, wind: {ang: Math.PI, amt: 0.7}},
              extra: (
                <g transform="translate(-30 58)">
                  <path d="M-20,30 L-190,120 L-80,126 L110,44Z" fill="#b9bdd6" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
                  <g transform="scale(0.5)">
                    <Bolt p={{t, eyes: 'happy', mouth: 'open', armL: 80, armR: ramp(p, 0.6, 1.1, 80, 165, outBack)}} />
                  </g>
                </g>
              ),
            }}
          />
        </G>
        <Place n={1} p={p + 2} />
      </>
    );
  }
  const grow = out3(seg(b, 0, 3));
  const drift = seg(b, 2.6, 5.6);
  const vx = lerp(820, -200, in2(drift));
  const vy = 430 - drift * 150 + 20 * Math.sin(t * 4);
  return (
    <>
      <Backdrop zone="dusk" scroll={30000 + t * 3200} t={t} ground={false} />
      {RAINBOW.map((c, i) => (
        <rect key={c} x={-100} y={930 + i * 26} width={2200} height={27} fill={c} />
      ))}
      <Streaks t={t} n={30} speed={6000} o={0.6} />
      <G x={ramp(b, 0, 5.6, 260, 1560, io3)} y={760 + 8 * Math.sin(t * 6)} s={0.95}>
        <AndyShipSide p={{t, flame: 1.5, boost: true, wingOff: true, bolt: null, extra: boltWing(t, 'star', 150), face: {mouth: 'grin', mo: 1, brow: 0.6}}} />
      </G>
      <G x={vx} y={vy} s={0.95} r={12 * Math.sin(t * 5) * grow}>
        <VexShipSide p={{t, flame: 0, dead: true, eyes: b > 2.6 ? 'dizzy' : 'shock', gummed: 1.4}} />
        <g transform="translate(-40 0)">
          <GumBubble s={0.6 + grow * 4.2} wob={Math.sin(t * 7)} o={0.5} />
        </g>
      </G>
      <Say at={[clamp(vx + 420, 380, 1500), 170]} to={[clamp(vx + 120, 100, 1300), vy - 90]} text="NOOOOO!" p={b - 1.1} hold={3} size={72} shout />
      <Burst x={1700} y={150} k={seg(b, 3.2, 4.2)} r={420} c="#ffd76a" n={18} />
      <Place n={1} p={b - 3.2} />
    </>
  );
};

/** The finish line comes at her. */
const S46Sprint: FC<ShotProps> = ({t, b}) => {
  const dist = 5000 + t * 5600;
  const v: View3 = {horizon: 430, camY: -270, far: 9000};
  const gz = lerp(8600, 150, seg(b, 0, 8));
  const [sx, sy] = shake(t, 4 + b);
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Sky stops={SKY.dusk} y1={700} />
        <Stars t={t} n={70} y1={420} o={0.7} />
        <CloudSea y={470} c="#f79acb" sh="#e07ab8" size={64} seed={3} />
        <rect x={-100} y={520} width={2200} height={700} fill="#f79acb" />
        <RainbowLane v={v} dist={dist} />
        <Scene3D
          v={v}
          items={[
            ...field(8, 51, 6400, dist, (id) => ({
              x: (id % 2 ? 1 : -1) * 1500,
              y: 0,
              el: (
                <g>
                  <path d="M-520,0 L-520,-520 L520,-520 L520,0Z" fill="#7a58cf" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                  <path d="M-560,-520 L0,-640 L560,-520Z" fill="#ff8fd0" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                  <Crowd x={-480} y={-460} w={960} rows={4} t={t} seed={id} cheer={1} size={64} />
                </g>
              ),
            })),
            {x: 0, y: 0, z: gz, key: 'gate', solid: true, el: <FinishGate />},
          ]}
        />
        <FocusLines t={t} o={0.35 + 0.3 * seg(b, 5, 8)} inner={560} n={80} />
        <G x={960 + 60 * Math.sin(t * 4)} y={810 + 8 * Math.sin(t * 9)} s={0.98}>
          <AndyShipRear p={{t, bolt: null, boltWing: true, bank: 6 * Math.sin(t * 5), flame: 1.7, boost: true, wingOff: true}} />
        </G>
      </g>
      <Confetti t={t} n={60} k={seg(b, 4, 6)} />
      <Inset x={370} y={800} w={560} h={380} k={outBack(seg(b, 1.6, 2.1)) * (1 - seg(b, 7.2, 7.6))}>
        <Rush t={t} a="#ff9fdc" b="#ffd3ee" focus />
        <G x={280} y={250} s={1.5}>
          <AndyBust f={{t, brow: 1, mouth: 'shout', mo: 1, goggles: true, wind: {ang: -Math.PI / 2, amt: 0.8}, open: 0.9}} />
        </G>
      </Inset>
      <Say at={[820, 640]} to={[600, 760]} text="GOOOO!" p={b - 2.4} hold={3} size={74} shout />
      <Wash o={ramp(b, 7.5, 8, 0, 0.9, in2)} />
    </>
  );
};

/** The arch from the side, for the photo finish and the ceremony. */
const FinishSide: FC<{t: number; cheer?: number}> = ({t, cheer = 1}) => (
  <g>
    {[-700, 320].map((x, i) => (
      <g key={x} transform={`translate(${x} 0)`}>
        <path d="M0,820 L0,420 L40,380 L760,380 L800,420 L800,820Z" fill="#7a58cf" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-30,380 L400,290 L830,380Z" fill="#ff8fd0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <Crowd x={40} y={440} w={720} rows={6} t={t} seed={i + 3} cheer={cheer} size={32} />
      </g>
    ))}
    <path d="M1180,880 L1180,200 M1300,880 L1300,200" stroke={INK} strokeWidth={34} />
    <path d="M1180,880 L1180,200 M1300,880 L1300,200" stroke="#fff" strokeWidth={22} />
    <Checker x={1100} y={110} w={280} h={120} cell={40} />
    <Checker x={1196} y={880} w={90} h={170} cell={30} />
  </g>
);

/** Across the line. Freeze. */
const S47Finish: FC<ShotProps> = ({t, b}) => {
  const cross = 1.6;
  const frozen = b >= cross;
  const ft = frozen ? cross * 0.387 : t;
  const x = frozen ? 1330 : lerp(-500, 1330, Math.pow(seg(b, 0, cross), 0.8));
  const p = b - cross;
  return (
    <>
      <Cam z={1 + (frozen ? 0.1 * out3(seg(p, 0, 6.4)) : 0)} x={1100} y={600} rot={frozen ? -2.5 * out3(seg(p, 0, 6.4)) : 0}>
        <Backdrop zone="dusk" scroll={34000} t={ft} ground={false} />
        <FinishSide t={frozen ? ft : t} />
        {RAINBOW.map((c, i) => (
          <rect key={c} x={-600} y={880 + i * 30} width={3200} height={31} fill={c} />
        ))}
        <Checker x={1196} y={880} w={90} h={180} cell={30} />
        {!frozen ? <Streaks t={t} n={40} speed={3000} o={0.6} /> : null}
        {RAINBOW.map((c, i) => (
          <path key={c} d={`M${r1(x - 250)},${r1(660 + (i - 2.5) * 16)} L${r1(x - 2600)},${r1(660 + (i - 2.5) * 34)}`} stroke={c} strokeWidth={17} opacity={0.9} />
        ))}
        <G x={x} y={660} s={1.05} r={-4}>
          <AndyShipSide
            p={{
              t: ft,
              flame: 1.8,
              boost: true,
              wingOff: true,
              bolt: null,
              extra: boltWing(ft, 'star', 150),
              face: {mouth: 'shout', mo: 1, brow: 0.6, wind: {ang: Math.PI, amt: 0.9}},
            }}
          />
        </G>
        {frozen ? <FocusLines t={0.3} cx={1330} cy={640} o={0.55} inner={520} color="#fff6c8" n={90} /> : null}
      </Cam>
      {frozen ? <Wash c="#ffd76a" o={0.16} /> : null}
      <Wash o={frozen ? 1 - seg(p, 0, 0.9) : seg(b, cross - 0.25, cross)} />
      <Confetti t={t} n={110} k={seg(p, 0.6, 2)} />
      <g transform={`translate(960 540) scale(${r1(1 + 0.03 * pulse(Math.max(0, p - 0.4), 5))}) translate(-960 -540)`}>
        <Slam x={900} y={370} text="WINNER!" p={p - 0.3} size={280} c="#fff6c8" c2="#ff8a1f" rot={-6} />
      </g>
      <Place n={1} p={p - 1} x={1660} y={930} />
    </>
  );
};

/** Fireworks and a lap of honour. And Bolt, who cannot keep still. */
const S48Celebrate: FC<ShotProps> = ({t, b}) => {
  if (b < 4) {
    const at = (bb: number): Pt => {
      const a = -Math.PI / 2 + bb * (Math.PI / 2) + 0.6;
      return [960 + Math.cos(a) * 420, 500 + Math.sin(a) * 250];
    };
    const [x, y] = at(b);
    const [x2, y2] = at(b + 0.05);
    const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
    return (
      <>
        <Backdrop zone="dusk" scroll={34000} t={t} ground={false} />
        {[
          [0.1, 400, 300, '#ff8fd8'],
          [1, 1500, 260, '#7ff4ff'],
          [2, 900, 200, '#ffd76a'],
          [3, 1650, 480, '#b48cff'],
          [2.5, 260, 520, '#8dffc8'],
        ].map(([s, fx, fy, c], i) => (
          <Firework key={i} x={fx as number} y={fy as number} k={seg(b, s as number, (s as number) + 1.7)} c={c as string} seed={i} r={300} />
        ))}
        {RAINBOW.map((c, i) => (
          <polyline key={c} points={poly(Array.from({length: 22}, (_, j): Pt => {
            const [px, py] = at(Math.max(-1, b - j * 0.07));
            return [px, py + (i - 2.5) * 9];
          }))} fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
        ))}
        <G x={x} y={y} s={0.6} r={ang}>
          <AndyShipSide p={{t, flame: 1.4, boost: true, wingOff: true, bolt: null, extra: boltWing(t, 'star', 150), face: {mouth: 'grin', mo: 1, happy: true}}} />
        </G>
        <rect x={-100} y={900} width={2200} height={300} fill="#5b3fae" />
        <Crowd x={-20} y={900} w={1980} rows={4} t={t} seed={7} cheer={1} size={44} />
        <Confetti t={t} n={90} />
      </>
    );
  }
  const p = b - 4;
  const hop = Math.abs(Math.sin(p * Math.PI)) * 150;
  return (
    <>
      <Rush t={t} a="#ffc94f" b="#fff1b8" focus />
      {p > 2.2 ? (
        <G x={ramp(p, 2.2, 2.8, -500, 430, outBack)} y={560} s={1.6} r={6}>
          <AndyBust f={{t, happy: true, mouth: 'grin', mo: 1, blush: 1, goggles: true, fist: 1, tilt: 8, yaw: 0.2}} />
        </G>
      ) : null}
      <G x={lerp(960, 1180, seg(p, 2.2, 2.8))} y={560 - hop} s={2.5} r={10 * Math.sin(p * Math.PI * 2)}>
        <Bolt p={{t, eyes: Math.floor(p) % 2 ? 'happy' : 'star', mouth: 'open', armL: 150 + 28 * Math.sin(t * 22), armR: 150 - 28 * Math.sin(t * 22), jet: 1}} />
      </G>
      <Confetti t={t} n={120} />
      <Say at={[lerp(420, 1560, seg(p, 2.2, 2.8)), 210]} to={[lerp(760, 1300, seg(p, 2.2, 2.8)), 380]} text={'BEEP BEEP\nBEEEEP!!'} p={p - 0.3} size={66} shout />
      <Slam x={960} y={960} text="WE WON!" p={p - 1} size={190} c="#fff" c2="#ff3fa4" rot={-4} />
    </>
  );
};

/* ------------------------------------------------------------- act eleven */

/** The ceremony. */
const S49Podium: FC<ShotProps> = ({t, b}) => {
  const bounce = Math.abs(Math.sin(b * Math.PI)) * 34;
  return (
    <>
      <Cam z={ramp(b, 0, 8, 1.0, 1.1, out3)} x={960} y={520}>
        <Sky stops={SKY.dusk} />
        <Stars t={t} n={90} y1={500} o={0.8} />
        <Firework x={330} y={250} k={seg(b, 0.2, 2)} c="#7ff4ff" seed={1} />
        <Firework x={1600} y={220} k={seg(b, 2.2, 4)} c="#ff8fd8" seed={2} />
        <Firework x={900} y={170} k={seg(b, 4.2, 6)} c="#ffd76a" seed={3} />
        <Firework x={1500} y={330} k={seg(b, 6, 7.8)} c="#b48cff" seed={4} />
        {/* Vex drifts past in his bubble */}
        <g transform={tf(ramp(b, 0, 8, 2050, 300), 330 + 26 * Math.sin(t * 3), 0.34, 14 * Math.sin(t * 2))}>
          <VexShipSide p={{t, dead: true, flame: 0, eyes: 'dizzy', gummed: 1.4}} />
          <GumBubble s={4.6} wob={Math.sin(t * 6)} o={0.5} />
        </g>
        <g transform="translate(-140 60)">
          <path d="M0,820 L0,520 L40,480 L620,480 L660,520 L660,820Z" fill="#7a58cf" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Crowd x={30} y={540} w={610} rows={6} t={t} seed={1} cheer={1} size={34} />
        </g>
        <g transform="translate(1400 60)">
          <path d="M0,820 L0,520 L40,480 L620,480 L660,520 L660,820Z" fill="#7a58cf" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Crowd x={30} y={540} w={610} rows={6} t={t} seed={2} cheer={1} size={34} />
        </g>
        <rect x={-200} y={880} width={2400} height={300} fill="#5b3fae" />
        <rect x={-200} y={880} width={2400} height={16} fill="#ff9fdc" />
        <Checker x={620} y={300} w={680} h={70} cell={35} />
        <path d="M640,370 L640,880 M1280,370 L1280,880" stroke={INK} strokeWidth={16} />
        {/* podium */}
        <rect x={520} y={790} width={260} height={110} fill="#c9cde4" stroke={INK} strokeWidth={6} />
        <rect x={1140} y={820} width={260} height={80} fill="#e0a070" stroke={INK} strokeWidth={6} />
        <rect x={780} y={700} width={360} height={200} fill="#ffd76a" stroke={INK} strokeWidth={6} />
        <Txt x={960} y={850} size={130} fill="#fff" stroke={INK} sw={12}>
          1
        </Txt>
        <G x={900} y={700 - bounce} s={0.98}>
          <AndyFigure f={{t, mouth: 'grin', mo: 1, happy: Math.sin(b * Math.PI) > 0, blush: 1, open: blink(t)}} pose={{...mixPose(POSES.stand, POSES.fist, 1), armL: [50, -110], armR: [150, 12], held: <Trophy />}} />
        </G>
        <G x={1230} y={470 - Math.abs(Math.sin(b * Math.PI + 1)) * 60} s={1.05} r={8 * Math.sin(b * Math.PI * 2)}>
          <Bolt p={{t, eyes: 'star', mouth: 'open', jet: 1, armL: 150 + 28 * Math.sin(t * 20), armR: 150 - 28 * Math.sin(t * 20)}} />
        </G>
      </Cam>
      <Confetti t={t} n={110} />
    </>
  );
};

/** The prize. */
const S50Prize: FC<ShotProps> = ({t, b}) => {
  if (b < 6) {
    const walk = seg(b, 0, 5.6);
    const step = Math.sin(t * 8) * (walk < 1 ? 1 : 0);
    return (
      <>
        <Cam z={ramp(b, 0, 6, 1.0, 1.14, io3)} x={1000} y={560}>
          <Sky stops={SKY.night} />
          <Stars t={t} n={170} />
          <GumPlanet x={330} y={230} s={0.55} t={t} />
          <Skyline y={900} seed={2} c="#2c1870" lit="#ff9fdc" scale={0.6} t={t} />
          {[620, 1500].map((x, i) => (
            <polygon key={x} points={`${x},1000 ${x + (i ? -420 : 420)},120 ${x + (i ? -120 : 120)},120`} fill="#fff6c8" opacity={0.13 + 0.05 * Math.sin(t * 2 + i)} />
          ))}
          <ellipse cx={1100} cy={880} rx={760} ry={90} fill="#3a2a78" stroke={INK} strokeWidth={6} />
          <ellipse cx={1100} cy={860} rx={760} ry={90} fill="#5a47a8" stroke={INK} strokeWidth={6} />
          <path d="M860,760 L820,860 M1340,760 L1380,860" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d="M860,760 L820,860 M1340,760 L1380,860" stroke="#8d93b5" strokeWidth={14} strokeLinecap="round" />
          <G x={1100} y={640 + 6 * Math.sin(t * 2)} s={0.98}>
            <PrizeShip t={t} />
          </G>
          {Array.from({length: 8}, (_, i) => (
            <Sparkle key={i} x={700 + hash(i, 1) * 820} y={480 + hash(i, 2) * 260} r={(16 + 20 * hash(i, 3)) * Math.abs(Math.sin(t * 2.4 + i * 1.3))} c="#fff" />
          ))}
          <G x={lerp(250, 520, walk)} y={1010 - Math.abs(step) * 12} s={0.9}>
            <AndyFigure f={{t}} pose={{back: true, legL: [4 + step * 16, 0], legR: [4 - step * 16, 0], armL: [10 - step * 20, 10], armR: [10 + step * 20, 10], tilt: -6}} />
          </G>
          <G x={lerp(440, 700, walk)} y={760 + 12 * Math.sin(t * 4)} s={0.7}>
            <Bolt p={{t, back: true, jet: 1, armL: 40, armR: 40}} />
          </G>
        </Cam>
      </>
    );
  }
  const p = b - 6;
  return (
    <>
      <Sky stops={SKY.night} />
      <Stars t={t} n={170} />
      <Cam z={ramp(p, 0, 6, 1.0, 1.08, out3)} x={960} y={540}>
        <G x={1900} y={760} s={2.6}>
          <PrizeShip t={t} />
        </G>
        {Array.from({length: 6}, (_, i) => (
          <Sparkle key={i} x={980 + hash(i, 1) * 800} y={380 + hash(i, 2) * 400} r={(18 + 24 * hash(i, 3)) * Math.abs(Math.sin(t * 2 + i * 1.3))} c="#fff" />
        ))}
        <G x={560} y={650} s={1.95}>
          <AndyBust f={{t, yaw: 0.5, look: [0.6, -0.2], sparkle: 1, mouth: p > 2.4 ? 'grin' : 'smile', mo: 0.6, blush: 1, browUp: 0.4, open: blink(t, 2), tilt: -4, fist: 0}} />
        </G>
        <path d="M760,900 C900,860 1000,800 1060,720" fill="none" stroke={INK} strokeWidth={84} strokeLinecap="round" />
        <path d="M760,900 C900,860 1000,800 1060,720" fill="none" stroke="#33364f" strokeWidth={70} strokeLinecap="round" />
        <circle cx={1070} cy={706} r={44} fill="#bfcdf7" stroke={INK} strokeWidth={7} />
        <G x={1380} y={820 + 10 * Math.sin(t * 4)} s={1.4} r={-10}>
          <Bolt p={{t, eyes: 'heart', mouth: 'open', armL: 120, armR: 100, jet: 1}} />
        </G>
      </Cam>
      <Say at={[1200, 230]} to={[800, 420]} text={"SHE'S OURS,\nBOLT."} p={p - 0.7} hold={3} size={62} />
      <Say at={[1640, 520]} to={[1470, 700]} text="BEEP ♥" p={p - 3.4} hold={2.5} size={60} />
    </>
  );
};

/** Off to the stars, with the old racer on the roof. */
const S51Depart: FC<ShotProps> = ({t, b}) => {
  const away = io3(seg(b, 5.4, 11.4));
  const s = lerp(0.85, 0.05, away);
  const x = lerp(lerp(640, 900, seg(b, 0, 6)), 1560, away);
  const y = lerp(700, 250, away) + 10 * Math.sin(t * 2) * (1 - away);
  return (
    <>
      <Sky stops={SKY.night} />
      <Stars t={t} n={220} dx={-t * 40} />
      <GumPlanet x={300 - t * 12} y={880} s={1.3} t={t} />
      {Array.from({length: 14}, (_, i) => {
        const k = (((t * 0.5 + i / 14) % 1) + 1) % 1;
        return <Sparkle key={i} x={x - 460 * s - k * 900 * (0.3 + s)} y={y + 20 * s + (hash(i, 1) - 0.5) * 120 * s + k * 60} r={(20 * (1 - k) + 4) * (0.4 + s)} c={i % 2 ? '#7ff4ff' : '#fff'} o={1 - k} />;
      })}
      <G x={x} y={y} s={s} r={lerp(-3, -22, away)}>
        <PrizeShip t={t} flame={1} />
        <path d="M-250,-70 L-250,-150 M20,-78 L20,-150" stroke={INK} strokeWidth={10} />
        <g transform="translate(-120 -150) scale(0.5)">
          <AndyShipSide p={{t, flame: 0, face: null, bolt: null}} />
        </g>
      </G>
      {b > 10.8 ? <Sparkle x={1560} y={250} r={150 * Math.max(0, 1 - Math.abs(seg(b, 10.8, 12) - 0.4) * 1.7)} c="#fff" /> : null}
      <Inset x={1460} y={250} w={640} h={380} k={outBack(seg(b, 0.6, 1.2)) * (1 - seg(b, 4.9, 5.4))} rot={3}>
        <rect x={0} y={0} width={640} height={380} fill="#2a1c66" />
        <Glow x={320} y={120} r={420} c="Cyan" o={0.35} />
        <G x={250} y={230} s={1.1}>
          <AndyBust f={{t, happy: true, mouth: 'grin', mo: 0.9, blush: 1, tilt: 6, fist: 0.9 + 0.1 * Math.sin(t * 9)}} />
        </G>
        <G x={520} y={180 + 10 * Math.sin(t * 5)} s={0.8}>
          <Bolt p={{t, eyes: 'happy', mouth: 'open', armL: 30, armR: 150 + 20 * Math.sin(t * 12)}} />
        </G>
      </Inset>
    </>
  );
};

/** The end. */
const S52End: FC<ShotProps> = ({t, b}) => (
  <>
    <Sky stops={SKY.space} />
    <Stars t={t} n={240} />
    <GumPlanet x={1540} y={840} s={1.2} t={t} />
    {b > 1.5 && b < 4 ? (
      <g>
        <path d={`M${r1(lerp(-200, 2100, seg(b, 1.5, 4)) - 500)},${r1(lerp(120, 320, seg(b, 1.5, 4)) - 44)} L${r1(lerp(-200, 2100, seg(b, 1.5, 4)))},${r1(lerp(120, 320, seg(b, 1.5, 4)))}`} stroke="#7ff4ff" strokeWidth={9} strokeLinecap="round" opacity={0.8} />
        <Glow x={lerp(-200, 2100, seg(b, 1.5, 4))} y={lerp(120, 320, seg(b, 1.5, 4))} r={60} c="Cyan" />
      </g>
    ) : null}
    <g transform={`translate(960 470) scale(${r1(lerp(0.9, 1, out3(seg(b, 0, 3))))}) rotate(-4)`} opacity={r1(seg(b, 0.2, 1.4))}>
      <Txt x={0} y={-120} size={110} fill="#ffe27a" stroke="#3b1f7a" sw={18} italic spacing={4}>
        RACE IN
      </Txt>
      <Txt x={0} y={60} size={176} fill="#fff" stroke="#ff3fa4" sw={22} italic spacing={4}>
        BUBBLEGUM LAND
      </Txt>
      <Txt x={0} y={190} size={70} fill="#7ff4ff" stroke="#3b1f7a" sw={14} spacing={10}>
        AndyNope
      </Txt>
    </g>
    <G x={330} y={800 + 14 * Math.sin(t * 3)} s={1.1} o={seg(b, 2, 3)}>
      <Bolt p={{t, eyes: 'happy', mouth: 'open', jet: 1, armL: 30, armR: 150 + 22 * Math.sin(t * 9)}} />
    </G>
  </>
);

export const ACT10: Cue[] = [
  [8, S41Comet],
  [8, S42Hunt],
  [8, S43Duel],
  [8, S44Deflect],
  [8, S45VexBubble],
  [8, S46Sprint],
  [8, S47Finish],
  [8, S48Celebrate],
];

export const ACT11: Cue[] = [
  [8, S49Podium],
  [12, S50Prize],
  [12, S51Depart],
  [24, S52End],
];
