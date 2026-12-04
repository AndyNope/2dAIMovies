import {useId, type FC} from 'react';
import {AndyBust, blink} from '../andy';
import {AndyFigure, Bolt, POSES, Vex} from '../cast';
import {Bars, Cam, FocusLines, G, Glow, INK, Say, Sparkle, Streaks, Txt, Wash, shake, tf} from '../kit';
import type {Cue} from '../RaceFilm';
import {Backdrop, Card, Cockpit, Place, Rush, Slam, Sparks, Split} from '../sets';
import {AndyShipRear, AndyShipSide, RivalRear, RivalSide, VexShipRear, VexShipSide} from '../ships';
import {bump, clamp, hash, in2, io3, keys, lerp, out3, outBack, poly, r1, ramp, seg, type Pt, type ShotProps} from '../time';
import {Burst, Checker, Cloud, CloudSea, Gate, Geyser, GumPlanet, Lane3D, SKY, Scene3D, Sky, Spire, Stars, field, project, type Item3, type View3} from '../world';
import {Billboard} from './part1';

/** Spiky gum mine with a bad temper. */
const GumMine: FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${r1(t * 90)})`}>
    <polygon
      points={poly(
        Array.from({length: 16}, (_, i): Pt => {
          const a = (i / 16) * Math.PI * 2;
          const r = i % 2 ? 78 : 118;
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
      )}
      fill="#ff5fb4"
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <circle r={62} fill="#ff8fd0" />
    <g transform={`rotate(${r1(-t * 90)})`}>
      <path d="M-40,-14 L-10,-2 L-12,14 L-38,8Z M40,-14 L10,-2 L12,14 L38,8Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-18,34 L-6,26 L6,34 L18,26" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </g>
);

/** Rainbow stripes for the last stretch of the track. */
export const RAINBOW = ['#ff6f91', '#ffa24f', '#ffe066', '#7fe6a2', '#6fd0ff', '#b48cff'];

/* ---------------------------------------------------------------- act six */

/** The zap: every light goes out. Then Bolt has an idea. */
const S28Blackout: FC<ShotProps> = ({t, b}) => {
  if (b < 3) {
    return (
      <>
        <Backdrop zone="space" scroll={1400 + 600 * out3(seg(b, 0, 3))} t={t} />
        <G x={ramp(b, 0.7, 2.6, 1300, 2700, in2)} y={430} s={0.9}>
          <VexShipSide p={{t, flame: 1.6, eyes: 'laugh'}} />
        </G>
        <G x={lerp(700, 560, seg(b, 0, 3))} y={lerp(660, 720, seg(b, 0, 3))} s={0.92} r={-16 * seg(b, 0, 3)}>
          <AndyShipSide p={{t, dead: true, flame: 0, face: {mouth: 'o', mo: 0.7, brow: -0.7, browUp: 0.6, wind: {ang: Math.PI / 2, amt: 0}}, bolt: {eyes: 'off', mouth: 'none'}}} />
        </G>
        <Sparks x={lerp(700, 560, seg(b, 0, 3))} y={lerp(660, 720, seg(b, 0, 3)) - 30} t={t} k={1 - seg(b, 0.4, 2.4)} c="#9ff7ff" r={240} spread={Math.PI * 2} />
        {[0, 1, 2].map((i) => {
          const k = seg(b, i * 0.25, i * 0.25 + 1.1);
          return k > 0 && k < 1 ? <circle key={i} cx={1264} cy={280} r={r1(k * 2200)} fill="none" stroke="#ffb3ec" strokeWidth={r1(40 * (1 - k))} opacity={r1(1 - k)} /> : null;
        })}
        <Wash c="#070418" o={0.62 * seg(b, 0.3, 1.4)} />
        <Wash o={1 - seg(b, 0, 0.9)} />
        <Say at={[1380, 220]} to={[1500, 380]} text="HA HA HA!" p={b - 0.9} hold={1.5} size={62} shout />
        <Slam x={700} y={330} text="ZAP!" p={b - 0.1} size={260} c="#fff" c2="#b01cff" hold={1.4} rot={-8} />
      </>
    );
  }
  const p = b - 3;
  const plug = ramp(p, 3.4, 3.8, 0, 1, in2);
  const on = p > 4.1 && Math.sin(p * 40) > -0.2;
  return (
    <>
      <Cockpit
        t={t}
        dash={on ? 'ok' : 'dead'}
        zoom={1.2}
        dy={60}
        f={{t, yaw: 0.4 * Math.sin(p * 1.6) + (p > 2.4 ? 0.3 : 0), brow: -1, mouth: p > 3.9 ? 'o' : 'frown', mo: 0.6, goggles: true, steer: 0, look: [0.6 * Math.sin(p * 1.6), 0], open: blink(t, 3), sweat: true}}
        bolt={{
          t,
          eyes: p < 1.2 ? 'off' : p < 1.5 ? (Math.sin(p * 60) > 0 ? 'open' : 'off') : p < 2.3 ? 'wide' : 'angry',
          mouth: p < 1.5 ? 'none' : p < 2.3 ? 'o' : 'flat',
          armR: keys(p, [[2.4, 20], [2.9, 150, outBack], [3.4, 150], [3.8, 60, in2]]),
          armL: 20,
          held: p > 2.4 ? (
            <g>
              <path d="M0,0 C40,60 -60,120 -90,220" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
              <path d="M0,0 C40,60 -60,120 -90,220" fill="none" stroke="#7ff4ff" strokeWidth={7} strokeLinecap="round" />
              <rect x={-22} y={-50} width={44} height={56} rx={8} fill="#ffe27a" stroke={INK} strokeWidth={5} />
              <path d="M-10,-50 L-10,-74 M10,-50 L10,-74" stroke={INK} strokeWidth={7} strokeLinecap="round" />
            </g>
          ) : undefined,
        }}
      >
        <Sky stops={SKY.space} />
        <Stars t={t} n={160} />
      </Cockpit>
      <Glow x={1490} y={390} r={p > 1.2 ? 260 : 0} c="Cyan" o={0.45} />
      <Burst x={1500} y={560} k={seg(plug, 0.9, 1) * (1 - seg(p, 3.8, 4.5))} r={300} c="#7ff4ff" />
      <Sparks x={1500} y={560} t={t} k={p > 3.8 ? 1 - seg(p, 3.8, 5) : 0} c="#9ff7ff" r={260} spread={Math.PI * 2} />
      <Say at={[430, 230]} to={[740, 400]} text="NO POWER…" p={p - 0.3} hold={1.9} size={56} />
      <Say at={[1650, 160]} to={[1560, 300]} text="BEEP." p={p - 2.5} hold={1.2} size={58} />
    </>
  );
};

/* -------------------------------------------------------------- act seven */

/** Bolt is the battery now. Back into the race, down towards the soda canyon. */
const S29PowerOn: FC<ShotProps> = ({t, b}) => {
  if (b < 4) {
    return (
      <>
        <Cockpit
          t={t}
          dash="boost"
          zoom={1.2}
          dy={60}
          f={{t, yaw: keys(b, [[0, 0.3], [0.8, 0.62], [3, 0.62], [3.6, 0]]), brow: 0.3, mouth: 'grin', mo: 1, happy: b > 0.9 && b < 2.6, goggles: true, steer: 0, blush: 0.9, open: blink(t), tilt: 6}}
          bolt={{t, eyes: b < 2 ? 'star' : 'happy', mouth: 'open', armR: 160, armL: 30 + 20 * Math.sin(t * 12)}}
        >
          <Sky stops={SKY.space} />
          <Stars t={t} n={160} />
          {b > 1.6 ? <FocusLines t={t} cy={400} o={0.3 * seg(b, 1.6, 3)} inner={380} color="#9ff7ff" /> : null}
        </Cockpit>
        <path d="M1500,520 C1480,700 1300,860 1180,1000" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <path d="M1500,520 C1480,700 1300,860 1180,1000" fill="none" stroke="#7ff4ff" strokeWidth={9} strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={r1(-t * 500)} />
        <Glow x={1490} y={420} r={300} c="Cyan" o={0.5} />
        <Wash o={0.8 * (1 - seg(b, 0, 0.6))} />
        <Say at={[450, 220]} to={[760, 390]} text={"BOLT!! YOU'RE\nA GENIUS!"} p={b - 0.6} hold={3} size={58} shout />
      </>
    );
  }
  const p = b - 4;
  const heat = seg(p, 1.6, 4);
  return (
    <>
      <Backdrop zone="space" scroll={2000 + p * 900} t={t} />
      <Streaks t={t} n={40} speed={6000} o={0.5 + 0.3 * heat} color={heat > 0.3 ? '#ffd28a' : '#fff'} />
      <G x={ramp(p, 0, 4, 420, 1320, io3)} y={ramp(p, 0, 4, 300, 720, io3)} s={1.0} r={20}>
        <AndyShipSide p={{t, flame: ramp(p, 0.2, 0.6, 0, 1.5, outBack), boost: true, face: {mouth: 'grin', brow: 0.9, mo: 0.8}, bolt: {eyes: 'happy', mouth: 'open'}}} />
        {heat > 0 ? <path d="M330,10 C240,-110 60,-150 -160,-120 C60,-110 200,-70 290,10 C200,90 60,130 -160,140 C60,170 240,130 330,10Z" fill="#ffd28a" opacity={0.75 * heat} /> : null}
      </G>
      <Burst x={300} y={240} k={seg(p, 0.2, 1)} r={520} c="#7ff4ff" />
      <Wash c="#ff9a4a" o={0.45 * heat} />
      <Place n={4} p={p - 1} />
    </>
  );
};

/** The soda canyon from far away: geysers going off, tiny racers between them. */
const S30Soda: FC<ShotProps> = ({t, b}) => {
  const racers: Array<[number, number, number, string]> = [
    [900, 380, 0, '#ff4fb8'],
    [560, 520, 1.3, '#ffcf3f'],
    [330, 440, 2.4, '#ff4d5e'],
    [-260, 580, 3.1, '#7ff4ff'],
  ];
  return (
    <>
      <Cam z={ramp(b, 0, 8, 1.0, 1.12, out3)} x={960} y={560}>
        <Backdrop zone="soda" scroll={t * 260} t={t} />
        {[[430, 0.2], [930, 2], [1400, 4], [1780, 6]].map(([x, at], i) => (
          <g key={i} transform={tf(x, 890, 1)}>
            <Geyser k={bump(b, at + 0.5, 0.5, 2.6)} t={t} h={620 + i * 40} w={150} seed={i} />
          </g>
        ))}
        {racers.map(([x0, y, ph, c], i) => {
          const x = x0 + b * (150 + i * 34);
          const yy = y + 70 * Math.sin(b * 1.4 + ph);
          return (
            <g key={i}>
              <path d={`M${r1(x - 300)},${r1(y + 70 * Math.sin((b - 0.9) * 1.4 + ph))} Q${r1(x - 150)},${r1(y + 70 * Math.sin((b - 0.45) * 1.4 + ph))} ${r1(x)},${r1(yy)}`} fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" opacity={0.8} />
              <g transform={tf(x, yy, 0.26, 12 * Math.cos(b * 1.4 + ph))}>{i === 0 ? <VexShipSide p={{t, eyes: null}} /> : i === 3 ? <AndyShipSide p={{t, boost: true, flame: 1.4, face: {}, bolt: {}}} /> : <RivalSide kind={i === 1 ? 'twin' : 'needle'} t={t} />}</g>
            </g>
          );
        })}
      </Cam>
      <Card x={80} y={170} title="SODA CANYON" p={b - 0.4} hold={3.6} c="#e0703a" />
    </>
  );
};

/** Chase camera between the geysers. */
const S31Geysers: FC<ShotProps> = ({t, b}) => {
  const dist = 600 + t * 3600;
  const px = 340 * Math.sin(b * 1.15);
  const bank = -24 * Math.cos(b * 1.15);
  const c = 50 * Math.sin(b * 0.6);
  const v: View3 = {horizon: 430, camY: -270, camX: px * 0.6, curve: (z) => (z / 1000) ** 2 * c};
  return (
    <>
      <Sky stops={SKY.soda} y1={700} />
      <Glow x={1300 - c * 4} y={330} r={480} c="Gold" o={0.9} />
      <circle cx={1300 - c * 4} cy={330} r={110} fill="#fff6d0" />
      <path d={`M-200,440 L60,330 L300,360 L520,300 L760,370 L1000,330 L1260,380 L1500,310 L1780,360 L2120,320 L2120,460 L-200,460Z`} fill="#f58a6e" opacity={0.8} transform={`translate(${r1(-c * 2)} 0)`} />
      <rect x={-100} y={430} width={2200} height={700} fill="#b5522e" />
      <Lane3D v={v} dist={dist} y={0} width={1700} a="#c9603f" b="#d9744a" edge="#ffd28a" />
      <Scene3D
        v={v}
        items={[
          ...field(14, 21, 6400, dist, (id) => ({x: (id % 2 ? 1 : -1) * (1150 + hash(id, 2) * 600), y: 0, el: <Spire h={900 + hash(id, 3) * 900} w={300} a="#d7604f" b="#f58a6e" top="point" />})),
          ...field(8, 22, 6400, dist, (id, _i, z) => ({x: (id % 2 ? 1 : -1) * (430 + hash(id, 5) * 420), y: 0, el: <Geyser k={clamp((2700 - z) / 800)} t={t} h={1000} w={190} seed={id} />})),
          {x: -200 + 160 * Math.sin(t * 3), y: -260, z: keys(b, [[0, 2600], [8, 900]]), key: 'needle', el: <RivalRear kind="needle" t={t} bank={14 * Math.sin(t * 3)} />},
        ]}
      />
      <FocusLines t={t} o={0.2} inner={640} n={60} color="#fff3c8" />
      <G x={960 + px * 0.45} y={810 + 8 * Math.sin(t * 7)} s={0.98}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.4, boost: true}} />
      </G>
    </>
  );
};

/** One geyser sends a rival to the moon; she rides the next one. */
const S32Surf: FC<ShotProps> = ({t, b}) => {
  const speed = 760;
  const g1 = 1300 + (1.7 - b) * speed;
  const g2 = 720 + (4.4 - b) * speed;
  const up = seg(b, 1.7, 2.9);
  const ay = keys(b, [
    [0, 620],
    [4.2, 620],
    [5.1, 250, out3],
    [6.3, 280],
    [7.2, 600, io3],
  ]);
  const flip = ramp(b, 4.9, 6.5, 0, -360, io3);
  return (
    <>
      <Backdrop zone="soda" scroll={t * 2500} t={t} />
      <Streaks t={t} n={30} speed={5200} o={0.5} color="#fff3c8" />
      <g transform={tf(g1, 890)}>
        <Geyser k={ramp(b, 1.4, 1.9, 0, 1, out3) * (1 - seg(b, 3.4, 4.4))} t={t} h={900} w={210} seed={1} />
      </g>
      <g transform={tf(g2, 890)}>
        <Geyser k={ramp(b, 4.0, 4.5, 0, 1, out3) * (1 - seg(b, 6.6, 7.6))} t={t} h={560} w={230} seed={2} />
      </g>
      {b < 3.2 ? (
        <G x={1300 + up * 120} y={540 - in2(up) * 1100 + 10 * Math.sin(t * 6)} s={0.74} r={-up * 500}>
          <RivalSide kind="needle" t={t} flame={up > 0 ? 0.3 : 1.1} />
        </G>
      ) : null}
      <G x={720 + 60 * Math.sin(b * 0.8)} y={ay + 10 * Math.sin(t * 6)} s={0.92} r={flip - 4}>
        <AndyShipSide p={{t, flame: 1.3, boost: true, face: b > 4.4 && b < 7 ? {mouth: 'grin', mo: 1, happy: true} : {mouth: 'grin', brow: 0.7, mo: 0.6}, bolt: {eyes: b > 4.4 && b < 7 ? 'squeeze' : 'happy', mouth: 'open', armL: 150, armR: 150}}} />
      </G>
      <Say at={[1560, 760]} to={[1400, 600]} text="WAAAH!" p={b - 1.8} hold={1.2} size={58} shout />
      <Slam x={1180} y={420} text="WHEEE!" p={b - 4.9} size={190} c="#fff3c8" c2="#e0703a" hold={2} rot={-8} />
      <Place n={3} p={b - 2.9} />
    </>
  );
};

/** The tunnel: rings of light, and things that Vex leaves behind. */
const Tunnel: FC<{t: number; v: View3; dist: number; items: Item3[]}> = ({t, v, dist, items}) => (
  <>
    <rect x={0} y={0} width={1920} height={1080} fill="#160a36" />
    <Glow x={960} y={v.horizon ?? 470} r={620} c="Violet" o={0.6} />
    <FocusLines t={t} cy={v.horizon ?? 470} o={0.28} inner={300} n={90} color="#5a34b8" rate={30} />
    <Scene3D
      v={v}
      items={[
        ...field(13, 31, 6400, dist, (id) => ({x: 0, y: -260, el: <g transform="scale(1.7)"><Gate c={['#ff6fd0', '#7ff4ff', '#ffe27a'][((id % 3) + 3) % 3]} t={t} /></g>})),
        ...items,
      ]}
    />
  </>
);

const S33Tunnel: FC<ShotProps> = ({t, b}) => {
  const dist = 300 + t * 4200;
  const px = keys(b, [
    [0, 0],
    [1.4, 0],
    [2.6, -280],
    [3.6, 0],
    [4.8, 320],
    [5.8, -300],
    [6.8, 0],
  ]);
  const bank = keys(b, [
    [0, 0],
    [1.4, 0],
    [2, -20],
    [3, 16],
    [4.2, 22],
    [5.3, -24],
    [6.3, 18],
    [7, 0],
  ]);
  const c = 90 * Math.sin(b * 0.7);
  const v: View3 = {horizon: 470, camY: -260, camX: px * 0.6, curve: (z) => (z / 1000) ** 2 * c};
  const mines: Array<[number, number]> = [
    [4.2, -230],
    [5.2, 240],
    [6.3, -60],
    [7.4, 150],
  ];
  return (
    <>
      <Tunnel
        t={t}
        v={v}
        dist={dist}
        items={[
          {x: 300, y: -250, z: keys(b, [[0, 2000], [3.1, 140], [3.4, 20]]), key: 'twin', el: <RivalRear kind="twin" t={t} bank={8 * Math.sin(t * 3)} />},
          {x: 220 * Math.sin(t * 2.4), y: -300, z: 3300, key: 'vex', el: <VexShipRear p={{t, bank: 12 * Math.sin(t * 2.4)}} />},
          ...mines.map(([at, x], i): Item3 => ({x, y: -250, z: lerp(3300, 120, seg(b, at - 1.5, at)), key: `mine${i}`, el: b > at - 1.5 && b < at ? <GumMine t={t} /> : null})),
        ]}
      />
      <G x={960 + px * 0.45} y={810 + 8 * Math.sin(t * 7)} s={0.98}>
        <AndyShipRear p={{t, bolt: {}, bank, flame: 1.4, boost: true}} />
      </G>
      <Place n={2} p={b - 3.2} />
      <Say at={[1480, 640]} to={[1160, 780]} text="MINES?!" p={b - 3.9} hold={1.4} size={60} shout />
    </>
  );
};

/** Bolt takes care of the mines. */
const S34Pew: FC<ShotProps> = ({t, b}) => {
  if (b < 3) {
    return (
      <>
        <Cockpit
          t={t}
          dash="boost"
          zoom={1.2}
          dx={-170}
          dy={70}
          boltY={-ramp(b, 0.2, 0.7, 0, 110, outBack)}
          f={{t, yaw: 0.6, brow: 0.2, mouth: b > 1.6 ? 'grin' : 'o', mo: 0.6, goggles: true, steer: 8 * Math.sin(t * 6), look: [0.8, -0.2], open: blink(t)}}
          bolt={{
            t,
            eyes: 'angry',
            mouth: 'flat',
            armR: ramp(b, 0.6, 1.1, 20, 120, outBack) + (b > 2 ? 14 * Math.exp(-(b - Math.floor(b * 2) / 2) * 9) : 0),
            armL: 40,
            held: (
              <g transform="rotate(-70)">
                <rect x={-20} y={-90} width={40} height={110} rx={12} fill="#7ff4ff" stroke={INK} strokeWidth={6} />
                <rect x={-30} y={-10} width={60} height={34} rx={10} fill="#4b63d8" stroke={INK} strokeWidth={6} />
                <circle cx={0} cy={-90} r={16} fill="#fff" stroke={INK} strokeWidth={5} />
              </g>
            ),
          }}
        >
          <rect x={-300} y={-300} width={2600} height={1700} fill="#160a36" />
          <Glow x={960} y={400} r={620} c="Violet" o={0.6} />
          <FocusLines t={t} cy={400} o={0.3} inner={300} n={90} color="#5a34b8" />
          {[0, 1, 2, 3, 4].map((i) => {
            const k = (((t * 1.1 + i / 5) % 1) + 1) % 1;
            return (
              <g key={i} transform={tf(960, 400, lerp(2.6, 0.05, Math.sqrt(k)))} opacity={r1(1 - k * 0.8)}>
                <Gate c={['#ff6fd0', '#7ff4ff', '#ffe27a'][i % 3]} t={t} />
              </g>
            );
          })}
        </Cockpit>
        <Say at={[420, 230]} to={[720, 400]} text="BOLT…?" p={b - 0.8} hold={1.2} size={58} />
        <Say at={[1500, 150]} to={[1620, 300]} text={'BEEP.\nBEEP.'} p={b - 1.4} hold={1.5} size={58} />
      </>
    );
  }
  if (b >= 6.3) {
    const p = b - 6.3;
    const hop = Math.abs(Math.sin(p * Math.PI)) * 110;
    return (
      <>
        <Rush t={t} a="#3fcfe0" b="#b6f7ff" focus />
        <G x={960} y={560 - hop} s={2.5} r={8 * Math.sin(p * Math.PI * 2)}>
          <Bolt p={{t, eyes: 'star', mouth: 'open', armL: 150 + 25 * Math.sin(t * 20), armR: 150 - 25 * Math.sin(t * 20), jet: 1}} />
        </G>
        <Slam x={960} y={230} text="ALL CLEAR!" p={p - 0.1} size={190} c="#fff" c2="#16a4d8" rot={-5} />
      </>
    );
  }
  const p = b - 3;
  const dist = 9000 + t * 4200;
  const v: View3 = {horizon: 470, camY: -260};
  const targets: Array<[number, number, number]> = [
    [0.5, -320, -420],
    [1, 260, -160],
    [1.5, -90, -520],
    [2, 380, -400],
    [2.5, 0, -260],
  ];
  return (
    <>
      <Tunnel
        t={t}
        v={v}
        dist={dist}
        items={targets.map(([at, x, y], i): Item3 => ({x, y, z: lerp(2600, 900, seg(p, 0, at)), key: `t${i}`, el: p < at ? <GumMine t={t} /> : null}))}
      />
      {targets.map(([at, x, y], i) => {
        const [sx, sy] = project(x, y, 900, v);
        const k = seg(p, at, at + 0.7);
        const beam = seg(p, at - 0.12, at + 0.12);
        return (
          <g key={i}>
            {beam > 0 && beam < 1 ? (
              <>
                <path d={`M1040,740 L${r1(sx)},${r1(sy)}`} stroke="#7ff4ff" strokeWidth={22} strokeLinecap="round" opacity={0.6} />
                <path d={`M1040,740 L${r1(sx)},${r1(sy)}`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
              </>
            ) : null}
            <Burst x={sx} y={sy} k={k} r={260} c="#ff8fd8" seed={i} />
            <Slam x={sx + (i % 2 ? 190 : -190)} y={sy - 90} text="PEW!" p={p - at} size={110} c="#eaffff" c2="#16a4d8" hold={0.9} rot={i % 2 ? 8 : -8} />
          </g>
        );
      })}
      <G x={960} y={810 + 8 * Math.sin(t * 7)} s={0.98}>
        <AndyShipRear p={{t, bolt: {}, bank: 6 * Math.sin(t * 3), flame: 1.4, boost: true}} />
      </G>
    </>
  );
};

/** Out of the tunnel: the finish is in sight, and only one ship is still ahead. */
const S35Stretch: FC<ShotProps> = ({t, b}) => {
  if (b < 4) {
    return (
      <>
        <Cam z={ramp(b, 0, 4, 1.12, 1, out3)} x={1000} y={560}>
          <Backdrop zone="dusk" scroll={t * 500} t={t} ground={false} />
          {RAINBOW.map((c, i) => (
            <path key={c} d={`M-300,${900 + i * 22} C500,${870 + i * 20} 1200,${760 + i * 12} 1790,${596 + i * 3}`} fill="none" stroke={c} strokeWidth={24 - i * 1.2} />
          ))}
          <g transform="translate(1790 560) scale(0.5)">
            <Glow x={0} y={0} r={420} c="Gold" o={0.9} />
            <path d="M-160,100 L-160,-150 L160,-150 L160,100" fill="none" stroke={INK} strokeWidth={40} />
            <path d="M-160,100 L-160,-150 L160,-150 L160,100" fill="none" stroke="#fff" strokeWidth={24} />
            <Checker x={-170} y={-200} w={340} h={70} cell={35} />
          </g>
          {[0, 1, 2].map((i) => (
            <Sparkle key={i} x={1700 + i * 80} y={420 - i * 40} r={22 * Math.abs(Math.sin(t * 3 + i))} c="#fff6c8" />
          ))}
          <G x={ramp(b, 0, 4, 1050, 1260)} y={ramp(b, 0, 4, 690, 640)} s={0.4} r={-12}>
            <VexShipSide p={{t, eyes: null, flame: 1.2}} />
          </G>
          <G x={ramp(b, 0, 4, 240, 640)} y={ramp(b, 0, 4, 830, 770)} s={0.44} r={-8}>
            <AndyShipSide p={{t, face: {}, bolt: {}, boost: true, flame: 1.4}} />
          </G>
          <CloudSea y={1010} scroll={t * 400} c="#ffc4e0" sh="#f9a9d3" seed={9} size={150} />
        </Cam>
        <Card x={80} y={170} title="FINAL STRETCH" p={b - 0.4} hold={3.4} c="#ff9a4a" />
        <Place n={2} p={b - 1} />
      </>
    );
  }
  const p = b - 4;
  return (
    <>
      <Split
        k={out3(seg(p, 0, 0.6))}
        left={
          <>
            <Rush t={t} a="#ff9fdc" b="#ffd3ee" dir={-1} />
            <G x={520} y={640} s={2.0}>
              <AndyBust f={{t, yaw: 0.4, brow: 1, mouth: 'grit', goggles: true, look: [0.7, 0], wind: {ang: Math.PI, amt: 0.85}, open: 0.85, blush: 0.2}} />
            </G>
          </>
        }
        right={
          <>
            <Rush t={t} a="#3a1250" b="#7a2488" />
            <G x={1420} y={560} s={1.6}>
              <Vex p={{t, eyes: 'glare', yaw: -0.5, glow: 0.7}} />
            </G>
          </>
        }
      />
      {p > 1.2 ? (
        <path
          d={`M1110,-10 ${Array.from({length: 9}, (_, i) => `L${r1(1110 - (i + 1) * 33 + (hash(i, Math.floor(t * 20)) - 0.5) * 130)},${(i + 1) * 122}`).join(' ')}`}
          fill="none"
          stroke="#ffe27a"
          strokeWidth={13}
          strokeLinejoin="round"
        />
      ) : null}
      <Slam x={960} y={560} text="VS" p={p - 1.2} size={280} c="#ffe27a" c2="#3b1f7a" hold={2.6} rot={-6} />
    </>
  );
};

const TORN_WING = (
  <g transform="translate(-10 0) rotate(-70) scale(0.95)">
    <path d="M-40,22 L-166,98 L-78,100 L70,34Z" fill="#ff9a4a" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" transform="translate(40 -60)" />
  </g>
);

/** He reaches over with a claw and grabs her wing. It comes off on the cut. */
const S36Claw: FC<ShotProps> = ({t, b}) => {
  const claw = ramp(b, 0.8, 2.4, 0, 1, io3);
  const grab = b > 2.4;
  const pull = seg(b, 2.4, 8);
  const tug = grab ? Math.sin(t * 34) * (3 + pull * 9) : 0;
  const [sx, sy] = shake(t, grab ? 4 + pull * 14 : 0);
  const vx = ramp(b, 0, 0.9, 300, 830, out3);
  const vy = 440 - pull * 40;
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        <Backdrop zone="dusk" scroll={t * 2800} t={t} />
        <Streaks t={t} n={34} speed={5600} o={0.55} />
        <G x={1010 + tug} y={720 + tug * 0.6 + 8 * Math.sin(t * 6)} s={0.92} r={grab ? -5 - pull * 9 : 0}>
          <AndyShipSide
            p={{
              t,
              flame: 1.3,
              boost: true,
              face: b < 1.5 ? {mouth: 'grin', brow: 0.8} : {mouth: 'grit', brow: 0.4, sweat: true, yaw: 0.2, look: [-0.5, -0.5]},
              bolt: {eyes: b < 1.5 ? 'happy' : 'wide', mouth: 'o'},
            }}
          />
        </G>
        <G x={vx - tug * 0.5} y={vy + 8 * Math.sin(t * 5)} s={0.95}>
          <VexShipSide p={{t, flame: 1.2, eyes: 'smug', claw, clawAng: 72, clawLen: 268}} />
        </G>
        <Sparks x={960} y={770} t={t} k={grab ? 1 : 0} r={200 + pull * 160} n={14} />
        {grab ? <FocusLines t={t} cx={960} cy={760} o={0.5 * pull} inner={460} /> : null}
      </g>
      <Say at={[1500, 420]} to={[1180, 620]} text="HEY!!" p={b - 1.6} hold={1.3} size={64} shout />
      <Say at={[520, 170]} to={[840, 330]} text={'SAY BYE-BYE\nTO YOUR WING!'} p={b - 3} hold={3.4} size={54} />
      {b > 6 ? (
        <Txt x={1380 + 8 * Math.sin(t * 70)} y={330} size={110 + pull * 60} fill="#ffe27a" stroke="#e0401f" sw={16} italic>
          KRRRK…
        </Txt>
      ) : null}
    </>
  );
};

/* -------------------------------------------------------------- act eight */

const fall = (b: number): [number, number, number] => {
  const k = seg(b, 0, 8);
  return [lerp(1060, 760, k), lerp(430, 830, k * k), 640 * out3(k) + 40];
};

/** Slow motion: she spins out and falls into the clouds. */
const S37SpinOut: FC<ShotProps> = ({t, b}) => {
  const [x, y, rot] = fall(b);
  return (
    <>
      <Backdrop zone="dusk" scroll={22000 + t * 300} t={t} ground={false} />
      <G x={ramp(b, 0.4, 2.8, 1150, 2700, in2)} y={300} s={0.8}>
        <VexShipSide p={{t, flame: 2, eyes: 'laugh', claw: 1, clawAng: 20, clawLen: 200, clawHolds: TORN_WING}} />
      </G>
      {b > 3 && b < 4.6 ? (
        <G x={ramp(b, 3, 4.6, -400, 2400)} y={240} s={0.6}>
          <RivalSide kind="twin" t={t} flame={1.4} />
        </G>
      ) : null}
      {Array.from({length: 16}, (_, i) => {
        const [px, py] = fall(Math.max(0, b - i * 0.22));
        return b - i * 0.22 > 0 ? <circle key={i} cx={r1(px + i * 14)} cy={r1(py - i * 26)} r={r1(26 + i * 7)} fill="#5d5879" opacity={r1(0.7 - i * 0.042)} /> : null;
      })}
      <G x={x} y={y} s={lerp(0.95, 0.72, seg(b, 0, 8))} r={rot}>
        <AndyShipSide p={{t, flame: 0, wingOff: true, face: {mouth: 'grit', open: 0.05, brow: -0.6, wind: {ang: t * 9, amt: 0.6}}, bolt: {eyes: 'squeeze', mouth: 'o'}}} />
      </G>
      <CloudSea y={ramp(b, 0, 8, 1060, 820, io3)} scroll={t * 200} c="#f79acb" seed={8} size={150} />
      <CloudSea y={ramp(b, 0, 8, 1160, 930, io3)} scroll={t * 300} c="#ffc4e0" sh="#f9a9d3" seed={9} size={170} />
      <Burst x={1040} y={470} k={seg(b, 0, 0.9)} r={560} c="#ffd76a" n={20} />
      <Wash c="#1d1766" o={0.3 * seg(b, 0, 1.5)} />
      <Wash o={1 - seg(b, 0, 0.55)} />
      <Bars k={seg(b, 0.4, 1.4)} />
      <Slam x={500} y={330} text="RRRIP!" p={b} size={240} c="#ffe27a" c2="#e0401f" hold={1.7} rot={-8} />
      <Say at={[1420, 170]} to={[1560, 290]} text={'SO LONG,\nTRASH CAN!'} p={b - 0.9} hold={1.9} size={54} shout />
      <Place n={3} p={b - 4.4} />
    </>
  );
};

/** In the clouds: she remembers why she is here. Bolt does not let her give up. */
const S38Memory: FC<ShotProps> = ({t, b}) => {
  const id = useId().replace(/:/g, '');
  const wake = b - 6.4;
  const mem = bump(b, 2.4, 1.6, 2);
  return (
    <>
      <Cam z={1 + 0.22 * out3(seg(wake, 0, 1.4))} x={860} y={560}>
        <Sky stops={['#d98fc9', '#f0b0dc', '#ffd9ef']} />
        {Array.from({length: 9}, (_, i) => (
          <Cloud key={i} x={hash(i, 1) * 1920} y={((hash(i, 2) * 1500 - t * (120 + hash(i, 3) * 160)) % 1500 + 1500) % 1500 - 200} s={1.4 + hash(i, 4) * 1.6} c="#ffe6f6" sh="#f3bfe6" seed={i} o={0.7} />
        ))}
        {mem > 0.01 ? (
          <g opacity={mem}>
            <clipPath id={id}>
              <circle cx={1400} cy={400} r={330} />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <rect x={1000} y={0} width={800} height={800} fill="#1d1050" />
              <Stars t={t} n={80} seed={5} />
              <G x={1400} y={350} s={0.5}>
                <Billboard t={t} />
              </G>
              <g style={{filter: 'brightness(0.55)'}}>
                <G x={1300} y={860} s={0.62}>
                  <AndyFigure f={{t}} pose={{...POSES.lookUp, back: true}} />
                </G>
                <G x={1500} y={640} s={0.5}>
                  <Bolt p={{t, back: true, jet: 1}} />
                </G>
              </g>
            </g>
            <circle cx={1400} cy={400} r={330} fill="none" stroke="#fff" strokeWidth={16} />
            <circle cx={1400} cy={400} r={352} fill="none" stroke="#fff" strokeWidth={5} opacity={0.6} />
            <circle cx={1090} cy={690} r={36} fill="#fff" />
            <circle cx={1010} cy={750} r={20} fill="#fff" />
          </g>
        ) : null}
        <G x={760} y={640} s={2.5}>
          <AndyBust
            f={{
              t,
              tilt: wake > 0 ? 0 : 10,
              yaw: wake > 0 ? 0.1 : 0.25,
              open: wake > 0 ? 1 : 0.05,
              brow: wake > 0 ? 1 : -0.6,
              mouth: wake > 0 ? 'grit' : 'flat',
              sparkle: wake > 0 ? 0.8 : 0,
              goggles: true,
              wind: {ang: -Math.PI / 2, amt: 0.7, freq: 3},
              blush: 0.3,
            }}
          />
        </G>
        {b > 4.6 ? (
          <G x={ramp(b, 4.6, 5.2, 2200, 1380, out3)} y={540 + 14 * Math.sin(t * 6)} s={1.75} r={-6}>
            <Bolt p={{t, eyes: wake > 0 ? 'happy' : 'angry', mouth: 'open', armL: 96, armR: 40 + 30 * Math.sin(t * 18), jet: 1}} />
          </G>
        ) : null}
      </Cam>
      {wake > 0 ? <FocusLines t={t} cx={760} cy={600} o={0.5} inner={520} /> : null}
      <Wash c="#fff" o={0.16 + (wake > 0 ? 0.7 * (1 - seg(wake, 0, 0.5)) : 0)} />
      <Say at={[1340, 190]} to={[1380, 360]} text={'BEEP!\nBEEP!!'} p={b - 4.9} hold={1.6} size={66} shout />
      {b > 5.3 && b < 6.5 ? (
        <Txt x={1340} y={352} size={42} fill="#fff" stroke={INK} sw={10} italic>
          (DON&apos;T GIVE UP!)
        </Txt>
      ) : null}
    </>
  );
};

/* --------------------------------------------------------------- act nine */

/** Bolt becomes the missing wing. */
const S39BoltWing: FC<ShotProps> = ({t, b}) => {
  const out = seg(b, 0.5, 1.8);
  const hold = b > 2.2;
  const rot = keys(b, [
    [0, 26],
    [2.2, 30],
    [4.4, 8, io3],
    [5.6, -18, io3],
    [8, -10],
  ]);
  const y = keys(b, [
    [0, 520],
    [4, 780, in2],
    [5.2, 760],
    [8, 420, io3],
  ]);
  const clear = seg(b, 5.2, 6.4);
  const [sx, sy] = shake(t, 8 * (1 - clear));
  return (
    <>
      <g transform={`translate(${r1(sx)} ${r1(sy)})`}>
        {clear > 0 ? <Backdrop zone="dusk" scroll={24000 + t * 2600} t={t} /> : <Sky stops={['#d98fc9', '#f0b0dc', '#ffd9ef']} />}
        {clear < 1
          ? Array.from({length: 9}, (_, i) => (
              <Cloud key={i} x={((hash(i, 1) * 2600 - t * 900) % 2600 + 2600) % 2600 - 300} y={((hash(i, 2) * 1500 - t * 500) % 1500 + 1500) % 1500 - 200} s={1.4 + hash(i, 4) * 1.6} c="#ffe6f6" sh="#f3bfe6" seed={i} o={0.8 * (1 - clear)} />
            ))
          : null}
        {b > 4.4 ? <Streaks t={t} n={34} speed={5600} o={0.55 * seg(b, 4.4, 5.4)} /> : null}
        <G x={lerp(880, 1010, seg(b, 0, 8))} y={y} s={1.12} r={rot}>
          <AndyShipSide
            p={{
              t,
              flame: b > 4.3 ? 1.4 : 0.25,
              boost: true,
              wingOff: true,
              smoke: b < 4.3 ? 0.7 : 0,
              face: b < 2.2 ? {mouth: 'o', mo: 0.8, brow: -0.2, yaw: 0.1, look: [-0.6, 0.4]} : {mouth: b > 4.3 ? 'grin' : 'grit', brow: 1, mo: 0.9},
              bolt: null,
              extra: (
                <g transform={`translate(${r1(lerp(-64, -30, out))} ${r1(lerp(-116, 58, out))})`}>
                  {hold ? <path d="M-20,30 L-190,120 L-80,126 L110,44Z" fill="#b9bdd6" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" /> : null}
                  {hold ? <path d="M-40,58 L-150,112 M20,48 L-60,112" stroke={INK} strokeWidth={3} opacity={0.5} /> : null}
                  <g transform={`scale(0.5) rotate(${r1(-rot * 0.5)})`}>
                    <Bolt p={{t, eyes: 'angry', mouth: 'zig', armL: hold ? 80 : 30, armR: hold ? 80 : 30}} />
                  </g>
                </g>
              ),
            }}
          />
        </G>
        <Burst x={900} y={860} k={seg(b, 5.3, 6.3)} r={620} c="#fff" c2="#ffe6f6" n={18} />
        {clear > 0 ? <CloudSea y={940 + clear * 120} scroll={t * 2400} c="#ffc4e0" sh="#f9a9d3" seed={9} size={160} /> : null}
      </g>
      <Wash c="#ffd9ef" o={0.4 * (1 - clear)} />
      <Say at={[1480, 250]} to={[1180, 420]} text="BOLT?!" p={b - 0.9} hold={1.3} size={64} shout />
      <Say at={[520, 800]} to={[820, 640]} text="BEEP!" p={b - 2.4} hold={1.4} size={62} shout />
      <Slam x={960} y={250} text="BOLT-WING!" p={b - 4.4} size={210} c="#eaffff" c2="#16a4d8" hold={2.8} />
    </>
  );
};

const orbit = (u: number): [number, number] => [lerp(-200, 2150, u), 150 + 800 * Math.sin(Math.PI * clamp(u * 1.08))];

/** A swing around the little moon, to borrow its speed. */
const S40Slingshot: FC<ShotProps> = ({t, b}) => {
  const u = b < 6 ? 0.52 * Math.pow(b / 6, 1.25) : 0.52 + 0.48 * Math.pow((b - 6) / 1.7, 1.6);
  const [x, y] = orbit(u);
  const [x2, y2] = orbit(u + 0.01);
  const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
  const trail: Pt[] = Array.from({length: 24}, (_, i) => orbit(Math.max(0, u - i * 0.012)));
  const dash: Pt[] = Array.from({length: 40}, (_, i) => orbit(i / 39));
  const speed = 1 + Math.floor(seg(b, 1, 7.6) * 8);
  return (
    <>
      <Sky stops={['#120a3c', '#3d1b82', '#b548ae', '#ff9fc8']} />
      <Stars t={t} n={200} />
      <GumPlanet x={980} y={470} s={1.05} t={t} ring={false} rot={-10} />
      <polyline points={poly(dash)} fill="none" stroke="#7ff4ff" strokeWidth={7} strokeDasharray="26 22" strokeDashoffset={r1(-t * 220)} opacity={0.55} />
      <polyline points={poly(trail)} fill="none" stroke="#7ff4ff" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} />
      <polyline points={poly(trail.slice(0, 14))} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
      <Glow x={x} y={y} r={150 + speed * 22} c="Cyan" o={0.9} />
      <G x={x} y={y} s={0.42} r={ang}>
        <AndyShipSide p={{t, wingOff: true, boost: true, flame: 1.2 + speed * 0.12, face: {mouth: 'shout', mo: 1, brow: 1}, bolt: null}} />
      </G>
      <Card x={80} y={170} title="GRAVITY SLINGSHOT" p={b - 0.4} hold={4.4} c="#16a4d8" />
      <g transform="translate(1640 930) rotate(-5) skewX(-10)">
        <Txt x={0} y={0} size={150 + speed * 6} fill="#eaffff" stroke="#16a4d8" sw={16}>{`×${speed}`}</Txt>
        <Txt x={0} y={64} size={48} fill="#fff" stroke={INK} sw={9} spacing={8}>
          SPEED
        </Txt>
      </g>
      <FocusLines t={t} o={0.5 * seg(b, 6, 8)} inner={520} color="#9ff7ff" />
      <Wash o={ramp(b, 7.3, 8, 0, 1, in2)} />
    </>
  );
};

export const ACT6: Cue[] = [[8, S28Blackout]];

export const ACT7: Cue[] = [
  [8, S29PowerOn],
  [8, S30Soda],
  [8, S31Geysers],
  [8, S32Surf],
  [8, S33Tunnel],
  [8, S34Pew],
  [8, S35Stretch],
  [8, S36Claw],
];

export const ACT8: Cue[] = [
  [8, S37SpinOut],
  [8, S38Memory],
];

export const ACT9: Cue[] = [
  [8, S39BoltWing],
  [8, S40Slingshot],
];

