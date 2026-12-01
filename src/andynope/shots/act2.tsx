import type {FC} from 'react';
import {
  Bubble,
  Cam,
  Glow,
  H,
  INK,
  Pix,
  R,
  S,
  Sfx,
  T,
  Tile,
  W,
  beatPulse,
  easeIn,
  easeOut,
  lerp,
  memo,
  prog,
  rnd,
  shake,
  tw,
  type Cue,
  type Shot,
} from '../engine';
import {Dark, DesertSet, ScrapSet} from '../sets';
import {Andy, Bike, BikeBack, Bolt, Drone, Lumi, Portrait} from '../sprites';
import {
  Bars,
  Beam,
  Boom,
  DepthFloor,
  Dust,
  Flash,
  Focus,
  Ground,
  Hearts,
  Moon,
  Rings,
  Sky,
  Smoke,
  Sparkle,
  Sparks,
  Speed,
  Stars,
  depthAt,
  mesas,
  peaks,
  skyline,
} from '../world';

/* ---------------------------------------------------------------- props */

const rock = () =>
  memo('rock', () => {
    const p = new Pix(26, 30);
    p.poly([[2, 29], [8, 8], [14, 1], [19, 12], [24, 29]], '#2c2156');
    p.poly([[8, 8], [14, 1], [13, 29], [2, 29]], '#49387e');
    return p.outline('#120d2a');
  });

const blaster = (lit: boolean) =>
  memo(`blaster:${lit}`, () => {
    const p = new Pix(34, 18);
    p.rect(3, 4, 21, 7, '#40506e').rect(3, 4, 21, 1, '#6c82ab').rect(24, 6, 8, 3, '#aebfdd').rect(31, 5, 2, 5, '#6c82ab');
    p.rect(6, 11, 6, 6, '#2a3550').rect(9, 5, 8, 5, lit ? '#ffe37a' : '#1b2338').rect(12, 2, 3, 2, '#6c82ab');
    if (lit) {
      p.rect(11, 6, 4, 3, '#ffffff');
    }
    return p.outline();
  });

export const Blaster: FC<{x: number; y: number; z?: number; lit?: boolean; r?: number}> = ({x, y, z = 1, lit = false, r = 0}) => (
  <S s={blaster(lit)} x={x} y={y} ax={0.5} ay={0.5} z={z} r={r} />
);

/* 11 — the drop: out of the city, into the desert */
const Launch: Shot = ({f}) => {
  const scroll = 200 + f * 13;
  const bx = 196 + Math.sin(f / 11) * 10;
  const [sx, sy] = shake(f, f < 20 ? 2 : 0.6);
  return (
    <>
      <Cam x={232 + sx} y={172 + sy} z={1.8 + 0.05 * beatPulse(f)}>
        <DesertSet f={f} scroll={scroll} />
        <S s={skyline(1, 96, '#262a68', '#5a76dc')} x={-f * 7} y={106} ax={0} ay={0} />
        <S s={skyline(2, 76, '#15153c', '#7fe9ff', 0.3)} x={-f * 14} y={128} ax={0} ay={0} />
        {Array.from({length: 9}, (_, i) => {
          const age = (f + i * 4) % 36;
          const s = 2 + Math.round(age / 5);
          return <R key={i} x={Math.round(bx - 34 - age * 5)} y={Math.round(202 - age * 0.35 - s)} w={s} h={s} c="#8d7cc4" o={0.7 * (1 - age / 36)} />;
        })}
        <Bike x={bx} y={200} f={f} expr="c" />
        <Lumi x={bx + 27} y={174} f={f} mood="happy" />
        {[1, 2, 3, 4].map((i) => (
          <Sparkle key={i} x={bx + 27 - i * 16} y={176 + Math.sin(f / 3 + i) * 3} f={f + i * 3} c="#ffe98a" />
        ))}
        <Bubble f={f} from={84} to={152} x={bx + 6} y={150} lines={['NEXT STOP:', 'STAR GATE!']} />
      </Cam>
      <Speed f={f} o={0.4} />
      <Sfx f={f} from={3} len={26} t="WHOOSH!" x={300} y={70} z={3} c="#7ff3f0" />
      <Flash f={f} at={0} len={12} />
    </>
  );
};

/* 12 — chase camera: the mountain waits on the horizon */
const ChaseCam: Shot = ({f}) => {
  const curve = Math.sin(f / 22) * 70;
  const sway = Math.sin(f / 14) * 48;
  const rocks = Array.from({length: 10}, (_, i) => ({...depthAt(f, 1.7, i * 4.4), side: i % 2 ? 1 : -1, i})).sort((a, b) => a.d - b.d);
  return (
    <>
      <Sky sky="desert" h={116} />
      <Stars f={f} yMax={108} seed={4} />
      <Moon x={250 - curve * 0.25} y={50} z={1.2} />
      <Tile s={peaks(8, 50, '#2a1f58')} y={64} scroll={curve * 0.5 + 60} />
      <path d={`M${190 - curve * 0.4} 114L${240 - curve * 0.4} 56L${290 - curve * 0.4} 114Z`} fill="#1b1340" />
      <Glow x={240 - curve * 0.4} y={56} r={12 + Math.sin(f / 4) * 3} c="C" />
      <DepthFloor f={f} speed={1.7} c={['#2b2054', '#251b4a']} road={['#40316f', '#392b64']} edge={['#ff5a8a', '#f4ecff']} curve={curve} />
      {rocks.map((r) => (
        <S key={r.i} s={rock()} x={W / 2 + curve * (1 - r.z) ** 2 + r.side * r.d * 1.15} y={r.y} z={r.z * 3.2} />
      ))}
      <BikeBack x={240 + sway} y={252} f={f} z={2.3} r={Math.cos(f / 14) * 8} />
      <Speed f={f} n={10} o={0.25} y0={120} y1={H} speed={30} />
    </>
  );
};

/* 13 — and from the front: pure joy */
const FrontView: Shot = ({f}) => {
  const [sx, sy] = shake(f, 1.5);
  return (
    <>
      <Sky sky="desert" />
      <Stars f={f} seed={4} />
      <Focus f={f} cx={240} cy={120} c="#b9a8ff" o={0.32} inner={170} n={44} />
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={84 - ((f * 9 + i * 31) % 90)} y={86 + i * 17} w={36} h={3} c={i % 2 ? '#d79fe2' : '#b5aae3'} o={0.8} />
      ))}
      <Portrait x={240 + sx} y={122 + sy} f={f} face="happy" z={1.7} />
      <g transform={`translate(${240 + sx} ${214 + sy + Math.sin(f / 3) * 2})`}>
        <path d="M-40 -6H40L58 70H-58Z" fill={INK} />
        <path d="M-37 -3H37L54 70H-54Z" fill="#34425f" />
        <path d="M-37 -3H37L39 4H-39Z" fill="#6c82ab" />
        <R x={-88} y={-14} w={176} h={8} c={INK} />
        <R x={-86} y={-12} w={172} h={4} c="#1b2338" />
        <R x={-96} y={-17} w={14} h={14} c="#7ff3f0" />
        <R x={82} y={-17} w={14} h={14} c="#7ff3f0" />
        <Glow x={0} y={34} r={70} c="W" o={0.8} />
        <circle cx={0} cy={34} r={13} fill="#fff4b0" />
      </g>
      <Lumi x={366} y={104 + Math.sin(f / 4) * 5} f={f} mood="happy" z={3} />
      <Bubble f={f} from={6} to={78} x={372} y={76} lines={['WHEEE!']} tone="star" loud z={1.6} dir={-1} />
    </>
  );
};

/* 14 — the bridge is out */
const CanyonJump: Shot = ({f}) => {
  if (f < 56) {
    const edge = 190 + (50 - f) * 12;
    const up = prog(f, 48, 56);
    return (
      <Cam x={236} y={172} z={1.7}>
        <DesertSet f={f} scroll={2300 + f * 12} />
        <R x={edge} y={200} w={900} h={120} c="#090720" />
        <path d={`M${edge} 200l14 24l-8 20l12 30h-18z`} fill="#372a62" />
        <path d={`M${edge - 70} 201L${edge + 16} 184l2 4L${edge - 60} 204Z`} fill="#6a5490" />
        <path d={`M${edge - 70} 201L${edge + 16} 184`} stroke="#9a86c4" strokeWidth={1} />
        <g transform={`translate(${edge - 170} 200)`}>
          <R x={0} y={-30} w={2} h={30} c="#6a5490" />
          <path d="M1 -48l14 22h-28z" fill="#ffc857" />
          <T t="!" x={0} y={-41} c={INK} />
        </g>
        <Bike x={190} y={200 - up * 22} f={f} r={-up * 22} expr="w" shadow={up === 0} />
        <Lumi x={217} y={174 - up * 22} f={f} mood="wow" />
        <Bubble f={f} from={8} to={46} x={196} y={150} lines={['UH-OH.']} />
      </Cam>
    );
  }
  const t = prog(f, 56, 160);
  const pos = (u: number) => [lerp(96, 388, u), 192 - Math.sin(Math.PI * u) * 92];
  const [bx, by] = pos(t);
  return (
    <>
      <Sky sky="desert" />
      <Stars f={f} seed={4} />
      <Moon x={240} y={104} z={2.7} />
      <Tile s={mesas(3, 84, '#3b2b6a', '#5d4896')} y={176} scroll={300 + f * 0.3} />
      <R x={0} y={226} w={W} h={50} c="#090720" />
      <R x={150} y={262} w={170} h={1} c="#5a76dc" o={0.5} />
      <path d="M0 270V196H118l20 20l-10 22l14 32Z" fill="#1d1539" />
      <path d="M0 196H118l20 20" fill="none" stroke="#5d4896" strokeWidth={2} />
      <path d="M480 270V200H366l-22 18l12 24l-10 28Z" fill="#1d1539" />
      <path d="M480 200H366l-22 18" fill="none" stroke="#5d4896" strokeWidth={2} />
      <path d="M60 197L134 182l2 4L70 200Z" fill="#6a5490" />
      {Array.from({length: 9}, (_, i) => {
        const [x, y] = pos(Math.max(0, t - 0.02 - i * 0.022));
        return <Sparkle key={i} x={x - 32} y={y - 30} f={f + i * 4} c={i % 2 ? '#ffe98a' : '#7ff3f0'} />;
      })}
      <Bike x={bx} y={by} f={f} r={lerp(-24, 22, t)} expr="c" z={1.6} shadow={false} />
      <Lumi x={bx + 48} y={by - 24} f={f} mood="happy" z={1.4} />
      <Bubble f={f} from={92} to={142} x={bx + 26} y={by - 54} lines={['WOOHOOO!']} loud z={1.3} />
    </>
  );
};

/* 15 — rough landing in the scrapyard */
const Crash: Shot = ({f}) => {
  const land = 26;
  const hit = 70;
  let bx: number;
  let by: number;
  let br: number;
  if (f < land) {
    bx = lerp(70, 196, f / land);
    by = lerp(104, 200, (f / land) ** 1.6);
    br = 26;
  } else if (f < hit) {
    const t = prog(f, land, hit);
    bx = lerp(196, 338, easeOut(t));
    by = 200 - Math.abs(Math.sin((f - land) / 6)) * 20 * (1 - t);
    br = Math.sin(f / 3) * 12 * (1 - t);
  } else {
    bx = 338;
    by = 200;
    br = -16;
  }
  const fly = prog(f, hit, 104);
  const flying = f >= hit && f < 104;
  const ax = lerp(336, 404, fly);
  const ay = lerp(176, 202, fly) - Math.sin(Math.PI * fly) * 78;
  const [sx, sy] = shake(f, f >= land && f < land + 14 ? 4 : f >= hit && f < hit + 12 ? 5 : 0);
  return (
    <Cam x={tw(f, land, 104, 200, 318) + sx} y={172 + sy} z={1.62}>
      <ScrapSet f={f} scroll={40} />
      <path d="M352 201l10 -26l14 -8l10 12l16 -18l14 10l12 30z" fill="#0e2129" />
      <path d="M362 175l14 -8l10 12" fill="none" stroke="#26484f" strokeWidth={2} />
      {f >= hit ? <Smoke x={330} y={188} f={f} /> : null}
      <Bike x={bx} y={by} f={f} r={br} rider={f < hit} thrust={f < land ? 1 : 0} expr="w" shadow={f >= land} />
      {f >= land && f < hit && f % 4 === 0 ? <Sparks f={f} at={f} x={bx} y={202} n={5} life={8} /> : null}
      {[0, 1, 2].map((i) => (
        <Sparks key={i} f={f} at={land + 6 + i * 8} x={bx - 8} y={202} n={6} seed={i} life={12} />
      ))}
      <Dust f={f} at={land} x={196} y={202} />
      <Dust f={f} at={land} x={206} y={202} dir={1} />
      <Boom f={f} at={hit} x={358} y={186} z={0.8} n={8} />
      {flying ? <Andy x={ax} y={ay} f={f} pose="fall" expr="w" r={fly * 540} /> : null}
      {f >= 104 ? (
        <>
          <Andy x={404} y={202} f={f} pose="sad" expr="c" flip />
          {[0, 1, 2].map((i) => (
            <T key={i} t="★" x={404 + Math.cos(f / 5 + i * 2.1) * 13} y={160 + Math.sin(f / 5 + i * 2.1) * 4} al="c" c="#ffe37a" />
          ))}
          <Dust f={f} at={104} x={404} y={202} dir={1} />
        </>
      ) : null}
      <Lumi x={f < hit ? bx + 26 : tw(f, hit, 116, 364, 378)} y={f < hit ? by - 26 : tw(f, hit, 116, 174, 176)} f={f} mood={f < hit ? 'wow' : 'ok'} />
      <Sfx f={f} from={land} len={18} t="THUD!" x={206} y={150} />
      <Sfx f={f} from={hit} len={24} t="CRASH!" x={352} y={130} z={3} c="#ff8a5a" />
      <Bubble f={f} from={110} to={158} x={400} y={168} lines={['...OUCH.']} dir={-1} />
      <Flash f={f} at={land} len={6} o={0.6} />
    </Cam>
  );
};

/* 16 — on foot through the scrapyard, lit only by a star */
const ScrapWalk: Shot = ({f}) => (
  <Cam x={236} y={168} z={2}>
    <ScrapSet f={f} scroll={120 + f * 1.3} eyes={f > 84 && f < 128 ? 3 : 0} />
    <Dark o={0.4} />
    <Glow x={250} y={170} r={70} c="Y" o={0.55} />
    {[0, 1, 2].map((i) => (
      <R key={i} x={((i * 190 - f * 0.6) % 620) - 80} y={186 + i * 5} w={220} h={3} c="#3f7a84" o={0.12} />
    ))}
    <Andy x={212} y={200} f={f} pose="walk" />
    <Lumi x={250} y={170} f={f} mood="ok" />
    <Bubble f={f} from={12} to={72} x={216} y={162} lines={['THE BIKE IS TOAST...']} dir={-1} />
    <Bubble f={f} from={90} to={156} x={216} y={162} lines={['SO WE WALK, LUMI.']} dir={-1} />
  </Cam>
);

/* 17 — something sticks out of the ground */
const FindBolt: Shot = ({f}) => {
  const trip = prog(f, 36, 54);
  const scroll = 330 + Math.min(f, 36) * 1.3;
  const ax = f < 36 ? 212 : lerp(212, 294, easeOut(prog(f, 36, 60)));
  const boltX = 252 + (36 - Math.min(f, 36)) * 1.3;
  const zoom = tw(f, 60, 84, 2, 3.1);
  return (
    <Cam x={tw(f, 60, 84, 240, 266)} y={tw(f, 60, 84, 168, 180)} z={zoom}>
      <ScrapSet f={f} scroll={scroll} ground={false} />
      <Bolt x={boltX} y={209} f={f} mood="off" core={false} r={-13} />
      <Ground c="#0a181e" c2="#1b343b" scroll={scroll} edge="#32606a" />
      <Dark o={0.35} />
      <Glow x={tw(f, 64, 96, ax + 36, boltX + 14)} y={tw(f, 64, 96, 170, 176)} r={62} c="Y" o={0.55} />
      <Andy
        x={ax}
        y={200 - Math.sin(Math.PI * trip) * 8}
        f={f}
        pose={f < 36 ? 'walk' : f < 60 ? 'jump' : 'idle'}
        expr={f < 36 ? 'n' : 'w'}
        r={Math.sin(Math.PI * trip) * 24}
        flip={f >= 62}
      />
      <Lumi x={tw(f, 64, 96, ax + 36, boltX + 14)} y={tw(f, 64, 96, 170, 176)} f={f} mood={f > 64 ? 'wow' : 'ok'} />
      <Sfx f={f} from={36} len={18} t="CLONK!" x={boltX} y={170} z={1.5} />
      <Bubble f={f} from={88} to={156} x={296} y={163} lines={['A LITTLE ROBOT!', 'OUT OF POWER...']} dir={-1} z={0.8} />
    </Cam>
  );
};

const Wrench: FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d="M-104 -9h78v-6h14v4h8v-6h14v30h-14v-6h-8v4h-14v-6h-78z" fill={INK} />
    <path d="M-102 -6h78v-6h8v4h12v-6h10v24h-10v-6h-12v4h-8v-6h-78z" fill="#9aa5bd" />
    <R x={-102} y={-6} w={78} h={2} c="#d6deee" />
    <R x={-128} y={-12} w={34} h={22} c={INK} />
    <R x={-126} y={-10} w={30} h={18} c="#d2eaf8" />
    <R x={-160} y={-14} w={36} h={26} c="#33455f" />
  </g>
);

/* 18 — a little repair, right on the beat */
const Repair: Shot = ({f}) => {
  const beat = f % 20;
  const turn = -34 + 34 * easeOut(prog(beat, 0, 7));
  const working = f < 80;
  const lx = tw(f, 80, 112, 372, 240, easeIn);
  const ly = tw(f, 80, 112, 104, 190, easeIn);
  const mood = f < 136 ? 'off' : f % 8 < 4 ? 'on' : 'off';
  return (
    <Cam z={1 + 0.03 * beatPulse(f)}>
      <Sky sky="scrap" />
      <Tile s={mesas(9, 120, '#0e2129', '#1d3a42')} y={130} scroll={90} />
      <R x={0} y={232} w={W} h={40} c="#0a181e" />
      <R x={0} y={232} w={W} h={2} c="#32606a" />
      <Glow x={240} y={170} r={130} c="Y" o={0.3} />
      <Bolt x={240} y={238} f={f} mood={mood} core={f >= 114} z={5} />
      {working ? <Wrench x={196} y={150} a={turn} /> : null}
      {working ? <Sparks f={f} at={f - beat} x={200} y={150} n={9} life={12} power={2.6} /> : null}
      {[0, 1, 2, 3].map((i) => (
        <Sfx key={i} f={f} from={i * 20} len={15} t={i % 2 ? 'CLANK!' : 'CLINK!'} x={i % 2 ? 330 : 150} y={80 + (i % 2) * 14} c={i % 2 ? '#7ff3f0' : '#fff27a'} />
      ))}
      <Lumi x={f < 114 ? lx : tw(f, 114, 136, 240, 366)} y={f < 114 ? ly : tw(f, 114, 136, 190, 110)} f={f} mood={f > 114 ? 'happy' : 'ok'} z={2} />
      <Rings f={f} at={114} x={240} y={192} c="#ffe98a" speed={7} />
      <Sparks f={f} at={114} x={240} y={192} n={14} power={4} life={20} />
      <Sfx f={f} from={114} len={22} t="ZAP!" x={240} y={70} z={3} c="#ffe37a" />
      <Flash f={f} at={114} len={8} c="#fff6c0" o={0.6} />
    </Cam>
  );
};

/* 19 — power on: a new friend */
const BootUp: Shot = ({f}) => {
  if (f < 80) {
    const n = Math.min(4, Math.floor(f / 8) + 1);
    const awake = f >= 34;
    return (
      <Cam z={1 + (awake ? 0.08 * Math.exp(-(f - 34) / 5) : 0)}>
        <Sky sky="scrap" />
        <Tile s={mesas(9, 120, '#0e2129', '#1d3a42')} y={130} scroll={90} />
        <R x={0} y={232} w={W} h={40} c="#0a181e" />
        <R x={0} y={232} w={W} h={2} c="#32606a" />
        <Glow x={240} y={170} r={130} c={awake ? 'C' : 'Y'} o={0.3} />
        {awake ? <Focus f={f} cx={240} cy={160} c="#7ff3f0" o={0.25} inner={150} /> : null}
        <Bolt x={240} y={238} f={f} mood={!awake ? 'off' : f > 52 ? 'happy' : 'on'} arms={f > 52 ? 'up' : 'down'} z={5} />
        <Lumi x={366} y={110} f={f} mood="happy" z={2} />
        <Bubble f={f} from={2} to={34} x={262} y={104} lines={['■'.repeat(n) + '□'.repeat(4 - n)]} tone="robot" z={1.5} />
        <Bubble f={f} from={36} to={78} x={262} y={104} lines={['BEEP! BEEP!']} tone="robot" z={1.5} loud />
        <Rings f={f} at={34} x={240} y={150} c="#7ff3f0" />
      </Cam>
    );
  }
  const g = f - 80;
  return (
    <Cam x={240} y={168} z={2.3}>
      <ScrapSet f={f} scroll={376} />
      <Glow x={238} y={164} r={60} c="Y" o={0.5} />
      <Andy x={196} y={200} f={f} pose={g > 40 ? 'cheer' : 'idle'} expr={g > 40 ? 'c' : 'n'} />
      <Bolt x={284} y={200} f={f} mood={g > 46 ? 'love' : 'on'} arms={g > 46 ? 'up' : 'down'} flip />
      <Lumi x={240 + Math.cos(f / 8) * 14} y={166 + Math.sin(f / 8) * 6} f={f} mood="happy" />
      <Hearts f={g} at={48} x={284} y={172} n={4} life={30} />
      <Bubble f={g} from={2} to={42} x={280} y={170} lines={['FRIEND?']} tone="robot" />
      <Bubble f={g} from={30} to={78} x={198} y={162} lines={['FRIEND!']} dir={-1} />
      <Bubble f={g} from={50} to={80} x={280} y={170} lines={['I AM BOLT ♥']} tone="robot" />
    </Cam>
  );
};

/* 20 — three on the road, until the scrap starts staring back */
const Danger: Shot = ({f}) => {
  const walking = f < 90;
  const scroll = 400 + Math.min(f, 90) * 1.4;
  const eyes = f < 96 ? 0 : Math.min(16, Math.floor((f - 96) / 3));
  return (
    <Cam x={tw(f, 90, 150, 226, 240)} y={tw(f, 90, 150, 168, 152)} z={tw(f, 90, 150, 2, 1.1)}>
      <ScrapSet f={f} scroll={scroll} eyes={eyes} />
      <R x={-40} y={-40} w={W + 80} h={H + 80} c="#ff2848" o={0.14 * prog(f, 96, 160) * (0.7 + 0.3 * beatPulse(f))} />
      <Glow x={268} y={168} r={54} c="Y" o={0.45} />
      {walking
        ? [0, 1].map((i) => {
            const age = (f + i * 30) % 60;
            return <T key={i} t="♪" x={176 - age * 0.5} y={166 - age * 0.6} c="#7dffc4" o={1 - age / 60} />;
          })
        : null}
      <Bolt x={178} y={200} f={f} mood={walking ? 'happy' : 'alert'} roll={walking} arms={walking ? 'down' : 'up'} />
      <Andy x={222} y={200} f={f} pose={walking ? 'walk' : 'idle'} expr={walking ? 'c' : 'w'} />
      <Lumi x={268} y={168} f={f} mood={walking ? 'happy' : 'wow'} />
      <Bubble f={f} from={92} to={152} x={180} y={171} lines={['DANGER!']} tone="robot" loud dir={-1} />
    </Cam>
  );
};

/* 21 — the scrap drones wake up */
const DronesRise: Shot = ({f}) => {
  if (f < 80) {
    const [sx, sy] = shake(f, 1);
    return (
      <Cam x={240 + sx} y={150 + sy} z={1.12}>
        <ScrapSet
          f={f}
          scroll={526}
          tone="battle"
          mid={
            <>
              {Array.from({length: 9}, (_, i) => {
                const t = easeOut(prog(f, i * 5, i * 5 + 28));
                return <Drone key={i} x={36 + i * 51} y={lerp(226, 96 + rnd(i, 8) * 56, t)} f={f + i * 9} />;
              })}
            </>
          }
        />
        <Bolt x={214} y={200} f={f} mood="alert" arms="up" />
        <Andy x={242} y={200} f={f} expr="w" />
        <Lumi x={264} y={170} f={f} mood="wow" />
      </Cam>
    );
  }
  if (f < 120) {
    const g = f - 80;
    return (
      <Cam z={1 + 0.1 * Math.exp(-g / 4)}>
        <Sky sky={['#12030a', '#3a0814', '#7a1424']} />
        <Drone x={240} y={128} f={f} z={9} />
        <R x={0} y={(g * 9) % H} w={W} h={3} c="#ff3b4e" o={0.25} />
        {[[60, 40, 1, 1], [420, 40, -1, 1], [60, 230, 1, -1], [420, 230, -1, -1]].map(([x, y, dx, dy], i) => (
          <path key={i} d={`M${x} ${y + dy * 24}V${y}H${x + dx * 24}`} fill="none" stroke="#ff6b78" strokeWidth={3} />
        ))}
        <T t={'TARGET: STAR'.slice(0, g)} x={W / 2} y={228} al="c" z={2} c="#ff8a94" sh={INK} />
        {g > 22 && g % 8 < 5 ? <T t="LOCKED" x={W / 2} y={30} al="c" z={2} c="#ffffff" sh="#7a1424" /> : null}
      </Cam>
    );
  }
  const g = f - 120;
  return (
    <>
      <Sky sky="battle" />
      <Speed f={f} n={16} c="#ff8ab0" o={0.3} speed={14} />
      <Portrait x={tw(g, 0, 8, 60, 140, easeOut)} y={152} f={f} face="det" z={2} />
      <Bolt x={tw(g, 0, 8, 440, 372, easeOut)} y={244} f={f} mood="alert" z={5} flip />
      <Blaster x={266} y={tw(g, 4, 16, 240, 176, easeOut)} z={3} r={Math.sin(f / 4) * 4} />
      <Bubble f={g} from={2} to={40} x={352} y={106} lines={['TAKE THIS!']} tone="robot" dir={-1} z={1.5} />
    </>
  );
};

/* 22 — stand-off: the star powers the blaster */
const Standoff: Shot = ({f}) => {
  if (f < 80) {
    const charge = prog(f, 26, 80);
    return (
      <Cam x={tw(f, 0, 80, 230, 200)} y={176} z={tw(f, 0, 80, 1.5, 2.1)}>
        <ScrapSet f={f} scroll={526} tone="battle" eyes={10} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Drone key={i} x={330 + i * 34 - f * 0.5} y={150 + (i % 2) * 32} f={f + i * 7} />
        ))}
        <Bolt x={118} y={200} f={f} mood="alert" arms="up" />
        <Andy x={152} y={200} f={f} pose="aim" />
        {f < 26 ? <Lumi x={tw(f, 12, 26, 200, 170, easeIn)} y={tw(f, 12, 26, 150, 187, easeIn)} f={f} mood="happy" z={lerp(1, 0.5, prog(f, 12, 26))} /> : null}
        {f >= 26
          ? Array.from({length: 10}, (_, i) => {
              const age = (f * 1.3 + i * 7) % 18;
              const a = rnd(i, 6) * Math.PI * 2;
              const r = (1 - age / 18) * 34;
              return <R key={i} x={Math.round(172 + Math.cos(a) * r)} y={Math.round(187 + Math.sin(a) * r)} w={2} h={2} c="#ffe98a" />;
            })
          : null}
        <Glow x={172} y={187} r={f < 26 ? 0 : 5 + charge * 20 + Math.sin(f) * 2} c="Y" />
        <Rings f={f} at={26} x={170} y={187} c="#ffe98a" n={2} speed={3} life={16} />
        <Bubble f={f} from={0} to={46} x={156} y={163} lines={['LUMI, POWER UP!']} />
      </Cam>
    );
  }
  const k = Math.floor((f - 80) / 20);
  const g = (f - 80) % 20;
  const punch = 1 + 0.1 * Math.exp(-g / 4);
  if (k === 0) {
    return (
      <Cam z={punch}>
        <Sky sky="battle" />
        <Speed f={f} n={20} c="#ffb0c8" o={0.4} speed={18} />
        <Portrait x={240} y={140} f={f} face="det" z={4.6} />
        <Bars f={f} a={-20} b={999} h={62} />
      </Cam>
    );
  }
  if (k === 1) {
    return (
      <Cam z={punch}>
        <Sky sky={['#12030a', '#3a0814', '#7a1424']} />
        <Speed f={f} n={20} c="#ff5a6a" o={0.4} speed={18} />
        <Drone x={240} y={132} f={f} z={11} />
        <Bars f={f} a={-20} b={999} h={62} />
      </Cam>
    );
  }
  if (k === 2) {
    return (
      <Cam z={punch}>
        <Sky sky={['#1a1206', '#5a4410', '#c89a2a']} />
        <Focus f={f} cx={240} cy={135} c="#fff6c0" o={0.5} inner={140} />
        <Glow x={250} y={128} r={90 + g * 3} c="Y" />
        <Blaster x={240} y={135} z={8} lit />
        <T t={g % 6 < 4 ? 'MAX POWER' : ''} x={W / 2} y={226} al="c" z={2} c="#ffffff" sh={INK} />
      </Cam>
    );
  }
  return (
    <>
      <R x={0} y={0} w={W} h={H} c="#fff6c0" />
      <Focus f={f} cx={320} cy={150} c="#ffb347" o={0.55} inner={60} n={50} />
      <Andy x={170} y={262} f={f} pose="aim" z={5} tint={INK} />
      <Glow x={320} y={150} r={60 + g * 6} c="W" />
      <circle cx={320} cy={150} r={10 + g * 2} fill="#ffffff" />
    </>
  );
};

const LINE = [210, 278, 346, 414];

/* 23 — the music peaks: one shot, four drones */
const FirstShot: Shot = ({f}) => {
  const recoil = 16 * easeOut(prog(f, 0, 8));
  const w = f < 4 ? f * 5 : f < 44 ? 18 : Math.max(0, 18 - (f - 44) * 2.5);
  const [sx, sy] = shake(f, 6 * (1 - prog(f, 0, 44)));
  return (
    <Cam x={240 + sx} y={150 + sy} z={1.12}>
      <ScrapSet f={f} scroll={526} tone="battle" />
      {LINE.map((x, i) => {
        const at = 5 + i * 4;
        return f < at + 2 ? <Drone key={i} x={x} y={184 + (i % 2) * 6} f={f} tint={f >= at ? '#ffffff' : false} /> : null;
      })}
      <R x={126} y={200} w={380} h={2} c="#ffb347" o={0.8 * (1 - prog(f, 30, 76))} />
      <Bolt x={64 - recoil * 0.5} y={200} f={f} mood={f > 46 ? 'happy' : 'alert'} arms="up" />
      <Andy x={106 - recoil} y={200} f={f} pose="aim" expr={f > 50 ? 'c' : 'n'} />
      <Dust f={f} at={2} x={96} y={202} n={7} />
      <Beam f={f} x0={124 - recoil} y0={187} x1={520} y1={187} w={w} c="#ffb347" mid="#ffe98a" />
      <Glow x={124 - recoil} y={187} r={w * 2.4} c="Y" />
      {LINE.map((x, i) => (
        <Boom key={i} f={f} at={5 + i * 4} x={x} y={186} z={1.5} seed={i} />
      ))}
      {LINE.map((x, i) => (f > 40 ? <Smoke key={i} x={x} y={190} f={f + i * 7} n={3} /> : null))}
      {f > 52 ? <Lumi x={132} y={170 - Math.abs(Math.sin(f / 4)) * 8} f={f} mood="happy" /> : null}
      <Sfx f={f} from={5} len={34} t="KA-BOOM!" x={300} y={96} z={3} r={-6} c="#fff27a" />
      <Bubble f={f} from={50} to={78} x={66} y={171} lines={['BEEP!!']} tone="robot" />
      <Flash f={f} at={0} len={10} />
    </Cam>
  );
};

/* 24 — but there are more. Many more. */
const TooMany: Shot = ({f}) => {
  const run = Math.max(0, f - 36);
  const going = f >= 36;
  return (
    <Cam x={tw(f, 0, 44, 252, 240) + run * 1.2} y={tw(f, 0, 44, 170, 150)} z={tw(f, 0, 44, 1.9, 1.15)}>
      <ScrapSet f={f} scroll={526} tone="battle" eyes={16} />
      <R x={-40} y={-40} w={W + 300} h={H + 80} c="#ff2848" o={0.12 + 0.1 * beatPulse(f)} />
      {Array.from({length: 14}, (_, i) => (
        <Drone key={i} x={-20 - i * 22 + f * 2.6 + rnd(i, 3) * 30} y={70 + rnd(i, 4) * 110 + Math.sin(f / 6 + i) * 8} f={f + i * 5} />
      ))}
      <Bolt x={222 + run * 3} y={200} f={f} mood="alert" roll={going} flip={!going} />
      <Andy x={252 + run * 3} y={200} f={f} pose={going ? 'run' : 'idle'} expr="w" flip={!going} />
      <Lumi x={282 + run * 3} y={168} f={f} mood="wow" />
      {going ? <Dust f={f} at={36} x={250} y={202} /> : null}
      <Bubble f={f} from={3} to={62} x={258 + run * 3} y={162} lines={['TOO MANY!', 'RUN!!']} loud />
    </Cam>
  );
};

export const ACT2: Cue[] = [
  [2, Launch],
  [1, ChaseCam],
  [1, FrontView],
  [2, CanyonJump],
  [2, Crash],
  [2, ScrapWalk],
  [2, FindBolt],
  [2, Repair],
  [2, BootUp],
  [2, Danger],
  [2, DronesRise],
  [2, Standoff],
  [1, FirstShot],
  [1, TooMany],
];
