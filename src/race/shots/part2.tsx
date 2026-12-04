import type {FC} from 'react';
import {AndyBust, blink} from '../andy';
import {Vex} from '../cast';
import {Bars, Cam, FocusLines, G, Glow, INK, Say, Streaks, Txt, Wash, shake, tf} from '../kit';
import type {Cue} from '../RaceFilm';
import {Backdrop, Card, Cockpit, Place, Rush, Slam, Split} from '../sets';
import {AndyShipFront, AndyShipRear, AndyShipSide, RivalRear, RivalSide, VexShipSide, type RivalKind} from '../ships';
import {clamp, hash, in2, io3, keys, lerp, out3, outBack, pulse, r1, ramp, seg, type ShotProps} from '../time';
import {Swell} from './part3';
import {Burst, Checker, Cloud, CloudSea, Crowd, GumBubble, GumPlanet, Lane3D, SKY, Scene3D, Sky, Spire, field, type View3} from '../world';

/** The start platform: track, stands and the light gantry. World x runs to the right. */
export const StartTrack: FC<{t: number; cheer?: number; lamps?: number; green?: boolean}> = ({t, cheer = 0.5, lamps = 0, green = false}) => (
  <g>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i} transform={`translate(${-500 + i * 860} 0)`}>
        <path d="M0,760 L0,420 L40,380 L700,380 L740,420 L740,760Z" fill="#7a58cf" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M-30,380 L370,300 L770,380Z" fill="#ff8fd0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <Crowd x={40} y={440} w={660} rows={6} t={t} seed={i} cheer={cheer} size={30} />
        <rect x={0} y={690} width={740} height={70} fill="#5b3fae" stroke={INK} strokeWidth={6} />
      </g>
    ))}
    {/* the track */}
    <rect x={-2000} y={800} width={9000} height={70} fill="#fff5fb" stroke={INK} strokeWidth={6} />
    {Array.from({length: 60}, (_, i) => (
      <polygon key={i} points={`${-2000 + i * 150},800 ${-1930 + i * 150},800 ${-1960 + i * 150},870 ${-2030 + i * 150},870`} fill="#ff9fdc" />
    ))}
    <rect x={-2000} y={862} width={9000} height={20} fill="#c06fd0" />
    <Checker x={3560} y={800} w={80} h={62} cell={20} />
    {/* gantry */}
    <path d="M3540,800 L3540,250 L3700,250 L3700,800" fill="none" stroke={INK} strokeWidth={36} />
    <path d="M3540,800 L3540,250 L3700,250 L3700,800" fill="none" stroke="#8d93b5" strokeWidth={22} />
    <rect x={3470} y={170} width={300} height={110} rx={30} fill="#2a2d4a" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((i) => (
      <circle key={i} cx={3530 + i * 90} cy={225} r={32} fill={green ? '#6fff9a' : i < lamps ? '#ff4d5e' : '#4a4d6e'} stroke={INK} strokeWidth={5} />
    ))}
  </g>
);

const GRID: Array<[number, RivalKind | 'vex' | 'andy']> = [
  [3150, 'vex'],
  [2450, 'needle'],
  [1750, 'twin'],
  [1050, 'tank'],
  [330, 'andy'],
];

/** The starting grid: the camera travels past the shiny favourites to the little racer at the back. */
const S05Grid: FC<ShotProps> = ({t, b}) => {
  const cx = ramp(b, 0.2, 6, 3300, 520, io3);
  const drop = b - 6.6;
  return (
    <>
      <Backdrop zone="gum" scroll={cx * 0.5} t={t} ground={false} />
      <g transform={`translate(960 540) scale(1.42) translate(${r1(-cx)} -640)`}>
        <StartTrack t={t} cheer={0.5} />
        {GRID.map(([x, kind], i) => (
          <g key={kind} transform={tf(x, 690 + 8 * Math.sin(t * 3 + i), kind === 'vex' ? 0.86 : kind === 'andy' ? 0.82 : 0.74)}>
            <ellipse cx={0} cy={150} rx={260} ry={18} fill="#c06fd0" opacity={0.6} />
            {kind === 'vex' ? (
              <VexShipSide p={{t, flame: 0.25}} />
            ) : kind === 'andy' ? (
              <AndyShipSide p={{t, flame: 0.2, face: {mouth: drop > 0 ? 'wavy' : 'smile', sweat: drop > 0, brow: drop > 0 ? -0.6 : 0.2, yaw: 0.35, open: blink(t), wind: {ang: Math.PI / 2, amt: 0}}, bolt: {eyes: drop > 0 ? 'sad' : 'happy'}}} />
            ) : (
              <RivalSide kind={kind} t={t} flame={0.25} />
            )}
          </g>
        ))}
        {drop > 0 ? <rect x={380} y={r1(Math.min(772, 720 + drop * drop * 260))} width={62} height={30} rx={4} fill="#b9bdd6" stroke={INK} strokeWidth={4} transform={`rotate(${r1(Math.min(drop, 0.45) * 200)} 410 ${r1(Math.min(772, 720 + drop * drop * 260))})`} /> : null}
        {drop > 0.45 ? <Txt x={600} y={760} size={44} fill="#fff" stroke={INK} sw={9} italic>clonk…</Txt> : null}
      </g>
      <CloudSea y={1120} scroll={cx * 1.2} c="#ffcdea" sh="#f9abd9" seed={6} size={150} />
      <Card x={80} y={170} title="STARTING GRID" p={b - 0.4} hold={4.4} c="#7a58cf" />
    </>
  );
};

/** The favourite. */
const S06Vex: FC<ShotProps> = ({t, b}) => (
  <>
    <Rush t={t} a="#2a0f3f" b="#5a1c6e" focus />
    <Cam z={ramp(b, 0, 4, 1, 1.12, out3)} x={1100} y={500}>
      <G x={520} y={780} s={1.15}>
        <VexShipSide p={{t, flame: 0.3, eyes: null}} />
      </G>
      <G x={1230} y={520} s={1.85}>
        <Vex p={{t, eyes: b > 2 ? 'glare' : 'smug', yaw: -0.35, tilt: 3, glow: b > 2 ? 0.6 + 0.4 * pulse(b - 2, 3) : 0}} />
      </G>
    </Cam>
    <Card x={70} y={930} title="BARON VEX" sub="FIVE-TIME CHAMPION" p={b - 0.5} c="#e21f8e" />
  </>
);

/** He laughs at her ship. She does not think it is funny. */
const S07Taunt: FC<ShotProps> = ({t, b}) => {
  const zap = b > 2.2;
  return (
    <>
      <Split
        k={out3(seg(b, 0, 0.7))}
        left={
          <>
            <Rush t={t} a="#3a1250" b="#7a2488" focus />
            <G x={440} y={560 + 16 * Math.sin(t * 19)} s={1.55}>
              <Vex p={{t, eyes: 'laugh', yaw: 0.3, tilt: 4 * Math.sin(t * 19)}} />
            </G>
          </>
        }
        right={
          <>
            <Rush t={t} a="#ff9fdc" b="#ffd3ee" focus />
            <G x={1500} y={620} s={1.85}>
              <AndyBust f={{t, yaw: -0.35, brow: 1, mouth: zap ? 'grit' : 'flat', look: [-0.6, 0], blush: 0.2, goggles: true, open: 0.85}} />
            </G>
          </>
        }
      />
      {zap ? (
        <path
          d={`M1110,-10 ${Array.from({length: 9}, (_, i) => `L${r1(1110 - (i + 1) * 33 + (hash(i, Math.floor(t * 20)) - 0.5) * 120)},${(i + 1) * 122}`).join(' ')}`}
          fill="none"
          stroke="#ffe27a"
          strokeWidth={12}
          strokeLinejoin="round"
        />
      ) : null}
      <Say at={[470, 170]} to={[470, 380]} text={'HA! WHAT A\nTRASH CAN!'} p={b - 0.5} hold={3.4} size={58} />
      <Say at={[1500, 160]} to={[1500, 400]} text={"YOU'LL SEE!"} p={b - 2.2} hold={1.8} size={62} shout />
    </>
  );
};

/** Under her ship a little drone sticks something pink into the engine. */
const S08Sabotage: FC<ShotProps> = ({t, b}) => {
  const dx = keys(b, [
    [0, -160],
    [1.9, 900, out3],
    [2.8, 900],
    [4, -260, in2],
  ]);
  const dy = keys(b, [
    [0, 960],
    [1.9, 640, out3],
    [2.8, 640],
    [4, 1000, in2],
  ]);
  const stuck = b > 2.2;
  return (
    <>
      <Sky stops={SKY.gum} />
      <Cloud x={500} y={300} s={1.6} />
      <CloudSea y={900} c="#ffcdea" sh="#f9abd9" seed={6} size={150} />
      <Cam z={ramp(b, 0, 4, 1, 1.08, out3)} x={1000} y={540}>
        <G x={1890} y={520 + 5 * Math.sin(t * 3)} s={2.6}>
          <AndyShipSide p={{t, flame: 0, face: null, gum: stuck ? ramp(b, 2.2, 2.6, 0.2, 0.4, outBack) : 0}} />
        </G>
        {stuck ? <circle cx={1090} cy={505} r={11} fill={Math.sin(t * 16) > 0 ? '#ff2d4d' : '#7a1030'} stroke={INK} strokeWidth={4} /> : null}
        <g transform={tf(dx, dy, 1.5, b > 2.8 ? -14 : 8)}>
          {[-1, 1].map((s) =>
            [0, 1].map((j) => (
              <path key={`${s}${j}`} d={`M${s * 30},10 L${s * (64 + j * 14)},${r1(-6 + 12 * Math.sin(t * 22 + j * 2 + s))} L${s * (78 + j * 18)},54`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
            )),
          )}
          <path d="M-50,20 C-50,-40 50,-40 50,20Z" fill="#2a1d47" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={b > 2.8 ? -18 : 18} cy={-6} r={13} fill="#ff4fb8" />
          <circle cx={b > 2.8 ? -21 : 21} cy={-9} r={4} fill="#fff" />
          {!stuck ? <circle cx={74} cy={-30} r={30} fill="#ff7fc6" stroke={INK} strokeWidth={5} /> : null}
        </g>
      </Cam>
      <Wash c="#1a0b3a" o={0.42} />
      <Bars k={1} />
      {b > 2.6 && b < 3.8 ? <Txt x={dx + 40} y={dy - 150} size={50} fill="#ff9fdc" stroke={INK} sw={9} italic>hehehe…</Txt> : null}
    </>
  );
};

/** In the cockpit: ready. */
const S09Ready: FC<ShotProps> = ({t, b}) => (
  <>
    <Cockpit
      t={t}
      zoom={1.3}
      dy={90}
      f={{t, yaw: ramp(b, 0.3, 1.2, 0.55, -0.1, io3), brow: 0.7, mouth: b > 2 ? 'grin' : 'smirk', mo: 0.5, goggles: true, steer: 0, open: blink(t, 1), look: [ramp(b, 0.3, 1.2, 0.6, 0, io3), 0]}}
      bolt={{t, eyes: b > 1.9 ? 'happy' : 'open', mouth: b > 1.9 ? 'open' : 'smile', armR: ramp(b, 1.9, 2.4, 20, 165, outBack), armL: 20}}
    >
      <G x={-200} y={-120} s={1.2}>
        <Backdrop zone="gum" scroll={700} t={t} />
      </G>
    </Cockpit>
    <Say at={[400, 200]} to={[700, 360]} text="READY, BOLT?" p={b - 0.3} hold={1.8} size={58} />
    <Say at={[1640, 130]} to={[1540, 300]} text="BEEP!" p={b - 2} hold={1.9} size={62} shout />
  </>
);

/** Three… two… one… */
const S10Countdown: FC<ShotProps> = ({t, b}) => {
  const part = Math.min(3, Math.floor(b / 2));
  const p = b - part * 2;
  const [sx, sy] = shake(t, part === 3 ? 6 + p * 12 : 0);
  return (
    <>
      {part === 0 ? (
        <Cam z={ramp(p, 0, 2, 1.5, 1.65, out3)} x={2800} y={640}>
          <Backdrop zone="gum" scroll={900} t={t} ground={false} />
          <g transform="translate(0 0)">
            <StartTrack t={t} cheer={0.8} lamps={1} />
            {GRID.slice(0, 3).map(([x, kind]) => (
              <g key={kind} transform={tf(x, 690 + 6 * Math.sin(t * 30 + x), kind === 'vex' ? 0.86 : 0.74)}>
                {kind === 'vex' ? <VexShipSide p={{t, flame: 0.5}} /> : <RivalSide kind={kind as RivalKind} t={t} flame={0.5} />}
              </g>
            ))}
          </g>
        </Cam>
      ) : null}
      {part === 1 ? (
        <>
          <Rush t={t} a="#2a0f3f" b="#5a1c6e" focus />
          <G x={960} y={640} s={ramp(p, 0, 2, 2.6, 2.9, out3)}>
            <Vex p={{t, eyes: 'glare', glow: 0.8}} />
          </G>
        </>
      ) : null}
      {part === 2 ? (
        <>
          <Rush t={t} a="#ff9fdc" b="#ffd3ee" focus />
          <G x={960} y={700} s={ramp(p, 0, 2, 3.2, 3.6, out3)}>
            <AndyBust f={{t, brow: 1, mouth: 'grit', goggles: true, open: 0.8, blush: 0.2}} />
          </G>
          <Bars k={1} size={170} />
        </>
      ) : null}
      {part === 3 ? (
        <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
          <Sky stops={SKY.gum} />
          <CloudSea y={560} c="#ffcdea" sh="#f9abd9" seed={6} size={90} />
          <rect x={-100} y={900} width={2200} height={300} fill="#fff5fb" />
          <rect x={-100} y={890} width={2200} height={22} fill="#ff9fdc" />
          <G x={330} y={690} s={1.05}>
            <RivalRear kind="tank" t={t} />
          </G>
          <G x={1590} y={690} s={1.05}>
            <RivalRear kind="twin" t={t} />
          </G>
          <G x={960} y={690} s={1.5}>
            <AndyShipRear p={{t, bolt: {}, flame: 0.4 + p * 0.8}} />
          </G>
          <Glow x={960} y={720} r={300 + p * 500} c="Orange" o={0.6} />
        </g>
      ) : null}
      {/* the lights, always in view */}
      <g transform="translate(960 150)">
        <rect x={-330} y={-96} width={660} height={192} rx={60} fill="#2a2d4a" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((i) => {
          const on = part < 3 && i <= part;
          return (
            <g key={i}>
              <circle cx={(i - 1) * 200} cy={0} r={66} fill={on ? '#ff4d5e' : '#4a4d6e'} stroke={INK} strokeWidth={7} />
              {on ? <Glow x={(i - 1) * 200} y={0} r={170} c="Red" o={0.7} /> : null}
              {on ? <circle cx={(i - 1) * 200 - 20} cy={-22} r={16} fill="#fff" opacity={0.7} /> : null}
            </g>
          );
        })}
      </g>
      {part < 3 ? <Slam x={1560} y={720} text={String(3 - part)} p={p} size={520} c="#fff" c2="#ff3fa4" hold={1.9} rot={-8} /> : null}
      <Wash o={part === 3 ? ramp(p, 1.2, 2, 0, 0.95, in2) : 0} />
    </>
  );
};

/** GO! Everyone shoots off; her engine coughs, then catches. */
const S11Launch: FC<ShotProps> = ({t, b}) => {
  const go = Math.max(0, b - 2);
  const scroll = go * go * 2600 + go * 1500;
  const stretch = 1 + 0.25 * bumpAt(b, 2.15, 0.15, 0.7);
  const [sx, sy] = shake(t, b > 2 ? 5 : b > 0.2 && b < 2 ? 3 : 0);
  const rivalX = (x: number, delay: number) => x + Math.max(0, b - delay) ** 2 * 5200;
  return (
    <>
      <g transform={`translate(${r1(sx + 960)} ${r1(sy + 600)}) scale(1.22) translate(-960 -600)`}>
        <Backdrop zone="gum" scroll={900 + scroll * 0.6} t={t} />
        <g transform={`translate(${r1(960 - 1000 - scroll)} 0)`}>
          <StartTrack t={t} cheer={1} green />
          {GRID.slice(0, 4).map(([x, kind], i) => {
            const rx = rivalX(x, i * 0.12);
            return rx < 6000 ? (
              <g key={kind} transform={tf(rx, 690, kind === 'vex' ? 0.86 : 0.74)}>
                {kind === 'vex' ? <VexShipSide p={{t, flame: 2.2}} /> : <RivalSide kind={kind as RivalKind} t={t} flame={2.2} />}
              </g>
            ) : null;
          })}
        </g>
        {b > 2 ? <Streaks t={t} n={34} speed={3000 + go * 1500} o={0.75} color="#fff" thick={7} /> : null}
        {/* the pack ahead, slowly coming back to her */}
        {b > 4.6 ? (
          <G x={ramp(b, 4.6, 8, 2400, 1560, out3)} y={420 + 14 * Math.sin(t * 5)} s={0.62}>
            <RivalSide kind="twin" t={t} flame={1.2} />
          </G>
        ) : null}
        <G x={lerp(560, 800, seg(go, 0, 1.4)) + (b < 2 ? 5 * Math.sin(t * 60) : 0)} y={690 - seg(go, 0, 2) * 110 + 10 * Math.sin(t * 6)} s={0.9} sy={0.9 / stretch} r={b > 2 ? -3 : 0}>
          <g transform={`scale(${r1(stretch)} 1)`}>
            <AndyShipSide
              p={{
                t,
                flame: b < 2 ? 0.25 + 0.25 * Math.max(0, Math.sin(b * 9.5)) : 1.5,
                smoke: b < 2 ? 0.8 : 0,
                face: b < 2 ? {mouth: 'wavy', brow: -0.7, sweat: true, wind: {ang: Math.PI / 2, amt: 0}} : {mouth: 'grin', brow: 0.6, mo: 0.9},
                bolt: {eyes: b < 2 ? 'sad' : 'squeeze', mouth: b < 2 ? 'flat' : 'open'},
              }}
            />
          </g>
        </G>
        <Burst x={lerp(560, 800, seg(go, 0, 1.4)) - 250} y={690} k={seg(b, 2, 2.9)} r={300} c="#ffd76a" />
      </g>
      <Slam x={960} y={420} text="GO!" p={b} size={440} c="#b6ffd0" c2="#1faa5a" hold={1.5} />
      <Say at={[820, 420]} to={[640, 600]} text={'COME ON,\nCOME ON…!'} p={b - 0.5} hold={1.4} size={50} />
      <Place n={5} p={b - 3.2} />
    </>
  );
};

const bumpAt = (x: number, at: number, rise: number, fall: number) => (x < at ? seg(x, at - rise, at) : 1 - seg(x, at, at + fall));

/** Chase camera through the candy canyon: the first one is caught. */
const S12Canyon: FC<ShotProps> = ({t, b}) => {
  const dist = 400 + t * 3400;
  const px = keys(b, [
    [0, 0],
    [1.6, 0],
    [3, -300],
    [5.4, -300],
    [7, 0],
  ]);
  const bank = keys(b, [
    [0, 0],
    [1.6, 0],
    [2.3, -18],
    [3.2, 0],
    [5.4, 0],
    [6.2, 16],
    [7.2, 0],
  ]);
  const c = 70 * Math.sin(b * 0.8);
  const v: View3 = {horizon: 430, camY: -270, camX: px * 0.55, curve: (z) => (z / 1000) ** 2 * c};
  return (
    <>
      <Sky stops={SKY.gum} />
      <GumPlanet x={1420 - c * 3} y={230} s={0.5} t={t} />
      <CloudSea y={470} scroll={c * 6} c="#ffc2e6" sh="#f59fd2" size={64} seed={3} />
      <Lane3D v={v} dist={dist} y={0} />
      <Scene3D
        v={v}
        items={[
          ...field(16, 1, 6400, dist, (id) => ({x: (id % 2 ? 1 : -1) * (760 + hash(id, 2) * 520), y: 0, el: <Spire h={760 + hash(id, 3) * 700} w={170} a={id % 3 ? '#ff6fb5' : '#5fd8ff'} top={id % 4 ? 'ball' : 'swirl'} />})),
          ...field(8, 4, 6400, dist, (id) => ({x: (hash(id, 5) - 0.5) * 2600, y: -700 - hash(id, 6) * 500, el: <Cloud x={0} y={0} s={2.2} seed={id} />})),
          {x: 300, y: -250, z: keys(b, [[0, 2600], [5.2, 150], [5.5, 20]]), key: 'twin', el: <RivalRear kind="twin" t={t} bank={8 * Math.sin(t * 3)} />},
          {x: -240, y: -280, z: keys(b, [[0, 4200], [8, 1900]]), key: 'needle', el: <RivalRear kind="needle" t={t} bank={-6 * Math.sin(t * 2.4)} />},
        ]}
      />
      <FocusLines t={t} o={0.22} inner={620} n={60} />
      <G x={960 + px * 0.45} y={810 + 8 * Math.sin(t * 7)} s={0.98}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.2}} />
      </G>
      <Place n={4} p={b - 5.3} />
    </>
  );
};

/** A field of gum bubbles: one rival gets stuck, she slips through sideways. */
const S13Bubbles: FC<ShotProps> = ({t, b}) => {
  if (b > 6.6) {
    const p = b - 6.6;
    return (
      <>
        <Rush t={t} a="#ff9fdc" b="#ffd3ee" />
        <G x={900} y={600} s={ramp(p, 0, 0.5, 2.6, 2.2, out3)}>
          <AndyBust f={{t, yaw: 0.3, brow: 0.5, mouth: 'grin', mo: 1, goggles: true, happy: true, blush: 0.9, wind: {ang: Math.PI, amt: 0.85}, tilt: -5}} />
        </G>
        <Say at={[1420, 380]} to={[1160, 520]} text="WOOHOO!" p={p - 0.1} size={76} shout />
        <Place n={3} p={p} />
      </>
    );
  }
  const dist = 200 + t * 3000;
  const bank = keys(b, [
    [0, 0],
    [0.6, 10],
    [1.6, -10],
    [2.6, 0],
    [5, 0],
    [5.6, 84, outBack],
    [6.3, 84],
  ]);
  const px = keys(b, [
    [0, 0],
    [1, 180],
    [2.4, -160],
    [4, 240],
    [5.2, 0],
  ]);
  const v: View3 = {horizon: 470, camY: -200, camX: px * 0.6};
  const tz = keys(b, [
    [0, 1900],
    [1.8, 1500],
    [4.4, 130, in2],
    [4.7, 20],
  ]);
  const grow = outBack(seg(b, 1.4, 2.1));
  const gz = keys(b, [
    [0, 9000],
    [4.6, 3400],
    [6.4, 160, in2],
  ]);
  return (
    <>
      <Sky stops={SKY.gum} />
      <GumPlanet x={520} y={230} s={0.45} t={t} />
      <CloudSea y={520} c="#ffc2e6" sh="#f59fd2" size={70} seed={3} />
      <rect x={0} y={560} width={1920} height={600} fill="#ffc2e6" />
      <Scene3D
        v={v}
        items={[
          ...field(12, 7, 5600, dist, (id) => ({x: (hash(id, 1) - 0.5) * 4200, y: 260, el: <Cloud x={0} y={0} s={2.6} c="#ffe1f3" sh="#f7a8d8" seed={id} />})),
          ...field(15, 8, 5600, dist, (id) => {
            const x = (hash(id, 2) - 0.5) * 2600;
            return {x: Math.abs(x) < 240 ? x + 500 : x, y: -520 + hash(id, 3) * 620, el: <GumBubble s={1.3 + hash(id, 4) * 2.2} wob={Math.sin(t * 5 + id)} />};
          }),
          {
            x: -330,
            y: -210,
            z: tz,
            key: 'tank',
            el: (
              <g transform={`rotate(${r1(grow * 8 * Math.sin(t * 16))})`}>
                <RivalRear kind="tank" t={t} />
                {grow > 0.01 ? <GumBubble s={3 * grow} wob={Math.sin(t * 9)} /> : null}
              </g>
            ),
          },
          {x: -780, y: -240, z: gz, key: 'g1', el: <GumBubble s={7} wob={Math.sin(t * 4)} />},
          {x: 780, y: -240, z: gz, key: 'g2', el: <GumBubble s={7} wob={Math.sin(t * 4 + 2)} />},
        ]}
      />
      <FocusLines t={t} o={0.2} inner={640} n={60} />
      <G x={960 + px * 0.4} y={800 + 8 * Math.sin(t * 7)} s={0.95}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.2}} />
      </G>
      <Place n={3} p={b - 4.6} />
    </>
  );
};

/** Second place. In front, somebody watches her on his monitor, and presses a button. */
const S14Button: FC<ShotProps> = ({t, b}) => {
  if (b < 2.8) {
    return (
      <>
        <Backdrop zone="gum" scroll={t * 2600} t={t} />
        <Streaks t={t} n={34} speed={5200} o={0.7} />
        <G x={ramp(b, 0, 2.8, 1380, 520, io3)} y={420 + 12 * Math.sin(t * 5)} s={0.72}>
          <RivalSide kind="needle" t={t} flame={1} />
        </G>
        <G x={ramp(b, 0, 2.8, 380, 1260, io3)} y={650 + 10 * Math.sin(t * 6)} s={0.92} r={-2}>
          <AndyShipSide p={{t, flame: 1.3, face: {mouth: 'grin', brow: 0.6, mo: 0.8}, bolt: {eyes: 'happy', armR: 150}}} />
        </G>
        <Place n={2} p={b - 1.6} />
      </>
    );
  }
  if (b < 4.8) {
    const p = b - 2.8;
    return (
      <>
        <rect x={0} y={0} width={1920} height={1080} fill="#1a0f2e" />
        <Glow x={1200} y={300} r={900} c="Hot" o={0.25} />
        <g transform="translate(470 330) rotate(-6)">
          <rect x={-300} y={-190} width={600} height={380} rx={30} fill="#0f1a44" stroke={INK} strokeWidth={10} />
          <rect x={-300} y={-190} width={600} height={380} rx={30} fill="none" stroke="#ff4fb8" strokeWidth={5} />
          <G x={0 + 30 * Math.sin(t * 2)} y={30 + 14 * Math.sin(t * 5)} s={0.62}>
            <AndyShipFront p={{t, face: {mouth: 'grin', brow: 0.6}, bolt: {}}} />
          </G>
          {Array.from({length: 8}, (_, i) => (
            <rect key={i} x={-300} y={-190 + ((i * 50 + t * 80) % 380)} width={600} height={5} fill="#7ff4ff" opacity={0.12} />
          ))}
          <Txt x={-200} y={-140} size={34} fill="#ff4fb8" weight={800}>REAR CAM</Txt>
        </g>
        <G x={1230} y={540} s={ramp(p, 0, 2, 1.7, 1.85, out3)}>
          <Vex p={{t, eyes: 'glare', yaw: -0.6, glow: 0.5}} />
        </G>
        <Say at={[1560, 170]} to={[1380, 340]} text={'STILL THERE?\nNOT FOR LONG…'} p={p - 0.15} hold={1.8} size={52} />
      </>
    );
  }
  if (b >= 6.5) {
    return <Swell t={t} p={b - 8} />;
  }
  const p = b - 4.8;
  const press = ramp(p, 0.85, 1.15, 0, 1, in2);
  return (
    <>
      <rect x={0} y={0} width={1920} height={1080} fill="#221436" />
      <path d="M-100,1180 L200,420 L1720,420 L2020,1180Z" fill="#33224f" stroke={INK} strokeWidth={8} />
      {Array.from({length: 7}, (_, i) => (
        <circle key={i} cx={360 + i * 200} cy={500} r={22} fill={['#7ff4ff', '#ffd76a', '#8dffc8'][i % 3]} stroke={INK} strokeWidth={5} opacity={0.5 + 0.5 * Math.sin(t * 5 + i * 2)} />
      ))}
      <ellipse cx={960} cy={800} rx={300} ry={90} fill="#1a1030" stroke={INK} strokeWidth={8} />
      <ellipse cx={960} cy={r1(760 + press * 26)} rx={250} ry={76} fill="#c2167a" stroke={INK} strokeWidth={8} />
      <ellipse cx={960} cy={r1(730 + press * 26)} rx={250} ry={76} fill="#ff4fb8" stroke={INK} strokeWidth={8} />
      <g transform={`translate(960 ${r1(722 + press * 26)}) scale(1 0.34)`}>
        <GumBubble s={1.4} />
      </g>
      <Txt x={960} y={980} size={64} fill="#ffe27a" stroke={INK} sw={10} spacing={6}>GUM BOMB</Txt>
      <g transform={`translate(${r1(1000 - (1 - seg(p, 0, 0.85)) * 60)} ${r1(lerp(-420, 640, out3(seg(p, 0, 0.8))) + press * 70)}) rotate(14)`}>
        <path d="M-60,-900 L-70,-40 C-70,40 70,40 70,-40 L60,-900Z" fill="#241a3d" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M20,-900 L28,-40 C30,10 60,0 70,-40 L60,-900Z" fill="#150e27" />
        <path d="M-70,-300 L70,-300 L70,-240 L-70,-240Z" fill="#a3123f" stroke={INK} strokeWidth={6} />
      </g>
      <Burst x={960} y={740} k={seg(p, 1.15, 1.7)} r={620} c="#ff8fd8" n={20} />
      <Slam x={1380} y={380} text="CLICK!" p={p - 1.15} size={170} c="#fff" c2="#ff3fa4" rot={-10} />
      <Wash c="#ff8fd8" o={clamp(0.5 - Math.abs(p - 1.25) * 2.4)} />
    </>
  );
};

export const ACT2: Cue[] = [
  [8, S05Grid],
  [4, S06Vex],
  [4, S07Taunt],
  [4, S08Sabotage],
  [4, S09Ready],
  [8, S10Countdown],
];

export const ACT3: Cue[] = [
  [8, S11Launch],
  [8, S12Canyon],
  [8, S13Bubbles],
  [8, S14Button],
];

