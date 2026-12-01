import type {FC, ReactNode} from 'react';
import {
  Bubble,
  Cam,
  Glow,
  H,
  INK,
  R,
  Sfx,
  T,
  Tile,
  W,
  backOut,
  beatPulse,
  clamp,
  easeIn,
  easeOut,
  lerp,
  mix,
  prog,
  rnd,
  shake,
  textWidth,
  tw,
  type Cue,
  type Shot,
} from '../engine';
import {Riders} from '../party';
import {CloudFront, CloudSet, Dark} from '../sets';
import {Andy, Bike, Bolt, Lumi, Nimbus, P, Portrait, Warden} from '../sprites';
import {
  Dust,
  Fade,
  Flash,
  Focus,
  Gate,
  Ground,
  Hearts,
  Moon,
  Panel,
  Rings,
  SKIES,
  Sky,
  Sparkle,
  Sparks,
  Speed,
  Stars,
  Suns,
  mesas,
  peaks,
  skyMix,
  skyline,
} from '../world';
import {Ash, Ledge} from './act4';

/** A little light travelling from one friend to another. */
const Orb: FC<{f: number; from: number; to: number; x0: number; y0: number; x1: number; y1: number; c?: 'Y' | 'C'}> = ({
  f,
  from,
  to,
  x0,
  y0,
  x1,
  y1,
  c = 'Y',
}) => {
  if (f < from || f > to) {
    return null;
  }
  const t = prog(f, from, to);
  const x = lerp(x0, x1, easeIn(t));
  const y = lerp(y0, y1, t) - Math.sin(Math.PI * t) * 16;
  return (
    <>
      <Glow x={x} y={y} r={9} c={c} />
      <R x={Math.round(x) - 1} y={Math.round(y) - 1} w={3} h={3} c="#ffffff" />
      <R x={Math.round(x) - 5} y={Math.round(y) + 1} w={2} h={2} c={c === 'Y' ? '#ffe98a' : '#7ff3f0'} o={0.7} />
    </>
  );
};

/* 44 — the music returns, quietly: everyone gives a little light back */
const GiveLight: Shot = ({f}) => {
  if (f < 160) {
    const glow = f < 70 ? 0 : f < 150 ? 0.3 : 0.6;
    const mood = f < 70 ? 'off' : f < 150 ? 'weak' : 'sad';
    return (
      <Cam x={tw(f, 0, 160, 196, 180)} y={186} z={tw(f, 0, 160, 2.3, 2)}>
        <Sky sky="ash" />
        <Stars f={f} n={40} o={0.4} />
        <CloudFront scroll={f * 0.5} tone="ash" y={236} />
        <Ledge />
        <Riders x={92} y={186 + Math.sin(f / 12) * 2} f={f} andy={null} bolt={null} lumi={null} />
        <Dark o={0.35} />
        <Ash f={f + 400} o={0.5} />
        <Glow x={214} y={206} r={glow * 60} c="Y" o={0.8} />
        <Andy x={188} y={214} f={f} pose="sad" expr="s" />
        <Bolt x={tw(f, 0, 24, 268, 250)} y={214} f={f} mood={f < 34 ? 'sad' : 'happy'} core={f < 34} roll={f < 24} flip />
        <Lumi x={214} y={206} f={f} mood={mood} glow={0} still />
        <Orb f={f} from={34} to={70} x0={250} y0={204} x1={214} y1={206} />
        <Rings f={f} at={70} x={214} y={206} c="#ffe98a" n={2} speed={2} life={18} />
        {[0, 1, 2].map((i) => (
          <Orb key={i} f={f} from={100 + i * 12} to={138 + i * 6} x0={120} y0={188} x1={214} y1={206} c="C" />
        ))}
        <Rings f={f} at={150} x={214} y={206} c="#7ff3f0" n={2} speed={2} life={18} />
        <Bubble f={f} from={6} to={62} x={250} y={185} lines={['TAKE IT BACK.']} tone="robot" z={0.8} dir={-1} />
        <Bubble f={f} from={86} to={136} x={128} y={174} lines={['MROO...']} tone="whale" z={0.8} />
      </Cam>
    );
  }
  if (f < 240) {
    const g = f - 160;
    return (
      <>
        <Sky sky={['#0c0c1e', '#2a2850', '#5a4a80']} />
        <Ash f={f + 400} o={0.4} />
        <Glow x={356} y={162} r={50 + g} c="Y" o={0.4 + 0.4 * prog(g, 16, 70)} />
        <Portrait x={176} y={154} f={f} face={g < 44 ? 'cry' : 'crysmile'} z={2.2} />
        <Glow x={174} y={117} r={14 + Math.sin(f / 3) * 4} c="C" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Orb key={i} f={g} from={14 + i * 10} to={44 + i * 10} x0={174} y0={117} x1={356} y1={162} c="C" />
        ))}
        <Lumi x={356} y={162} f={f} mood={g < 66 ? 'sad' : 'ok'} z={4} glow={0} still />
        <Bubble f={g} from={6} to={76} x={262} y={72} lines={['WE DO THIS', 'TOGETHER.']} z={1.4} />
      </>
    );
  }
  const g = f - 240;
  const lit = g >= 22;
  return (
    <Cam z={1 + (lit ? 0.12 * Math.exp(-(g - 22) / 6) : 0)}>
      <Sky sky={lit ? ['#1a1438', '#5a3f86', '#e0a04a'] : ['#0c0c1e', '#2a2850', '#5a4a80']} />
      {lit ? <Focus f={f} cx={240} cy={140} c="#fff6c0" o={0.35} inner={120} /> : null}
      <Glow x={240} y={140} r={lit ? 150 : 70} c="Y" />
      {lit ? Array.from({length: 12}, (_, i) => <Sparkle key={i} x={240 + Math.cos(i * 0.52 + f / 20) * (90 + (i % 3) * 30)} y={140 + Math.sin(i * 0.52 + f / 20) * (60 + (i % 3) * 18)} f={f + i * 3} c="#fff6c0" />) : null}
      <Lumi x={240} y={144 - (lit ? Math.abs(Math.sin((g - 22) / 5)) * 10 : 0)} f={f} mood={!lit ? (g > 10 ? 'ok' : 'sad') : 'happy'} z={6} glow={0} />
      <Rings f={g} at={22} x={240} y={140} c="#ffe98a" speed={8} />
      <Hearts f={g} at={30} x={240} y={100} n={6} />
      <Bubble f={g} from={36} to={78} x={292} y={100} lines={['♥']} tone="star" z={2} />
      <Flash f={g} at={22} len={10} c="#fff6c0" o={0.8} />
    </Cam>
  );
};

const slopeY = (x: number) => 236 - (x + 20) * 0.36;

/* 45 — the climb, as the sky begins to pale */
const Climb: Shot = ({f}) => {
  if (f < 80) {
    const x = 150 + f * 1.1;
    return (
      <Cam x={240} y={tw(f, 0, 80, 150, 128)} z={1.1}>
        <Sky sky={skyMix('night', 'predawn', 0.25)} />
        <Stars f={f} />
        <Moon x={120} y={150} z={2.2} />
        <Tile s={peaks(6, 80, '#231d52')} y={180} scroll={f * 0.3} />
        <path d={`M-40 300V${slopeY(-40)}L520 ${slopeY(520)}V300Z`} fill="#0b0920" />
        <path d={`M-40 ${slopeY(-40)}L520 ${slopeY(520)}`} stroke="#3c3880" strokeWidth={2} />
        <g transform={`translate(${x - 40} ${slopeY(x - 40)}) rotate(-20)`}>
          <Bolt x={0} y={0} f={f} tint={INK} roll />
        </g>
        <g transform={`translate(${x} ${slopeY(x)}) rotate(-20)`}>
          <Andy x={0} y={0} f={f} pose="walk" tint={INK} />
        </g>
        <Nimbus x={x - 90} y={slopeY(x) - 70 + Math.sin(f / 9) * 4} f={f} tint={INK} />
        <Lumi x={x + 30} y={slopeY(x + 30) - 34} f={f} mood="happy" />
      </Cam>
    );
  }
  if (f < 120) {
    const g = f - 80;
    return (
      <>
        <Sky sky={['#141240', '#2a2468', '#4a3a86']} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const sx = i * 84 - ((g * 3) % 84) - 60;
          const sy = 250 - i * 34 + ((g * 3) % 84) * (34 / 84) + 60;
          return (
            <g key={i}>
              <R x={sx} y={sy} w={86} h={300} c="#1b1838" />
              <R x={sx} y={sy} w={86} h={3} c="#4a4496" />
              <R x={sx} y={sy + 3} w={3} h={32} c="#2c2760" />
            </g>
          );
        })}
        <Andy x={236} y={214 - Math.abs(Math.sin(g / 5)) * 6} f={f * 2} pose="walk" z={9} />
        <Dust f={g} at={10} x={200} y={216} c="#6a64b0" />
        <Dust f={g} at={28} x={280} y={216} dir={1} c="#6a64b0" />
        <Glow x={400} y={90} r={50} c="Y" o={0.6} />
      </>
    );
  }
  if (f < 160) {
    const g = f - 120;
    const caught = g >= 14;
    const slip = Math.min(g, 14);
    return (
      <Cam z={1 + (caught ? 0.1 * Math.exp(-(g - 14) / 4) : 0)}>
        <Sky sky={['#141240', '#2a2468', '#6a4a96']} />
        <path d="M-20 290V200L500 110V290Z" fill="#1b1838" />
        <path d="M-20 200L500 110" stroke="#4a4496" strokeWidth={3} />
        <Andy x={170} y={206} f={f} pose="hold" expr={caught ? 'c' : 'w'} z={4} />
        <R x={206} y={146} w={caught ? 96 : 40} h={8} c={INK} />
        <R x={208} y={148} w={caught ? 92 : 36} h={4} c={P.jacket} />
        <Bolt x={320 + slip * 3} y={196 + slip * 2.4} f={f} mood={caught ? 'love' : 'alert'} arms="up" z={4} r={caught ? 14 : 14 + slip * 2} flip />
        {!caught ? <Sparks f={f} at={f - (f % 4)} x={330 + slip * 3} y={206 + slip * 2.4} n={5} life={6} /> : null}
        <Sfx f={g} from={14} len={22} t="GOTCHA!" x={250} y={70} z={3} />
        <Flash f={g} at={14} len={5} o={0.5} />
      </Cam>
    );
  }
  if (f < 240) {
    const g = f - 160;
    return (
      <Cam x={240} y={150} z={1.5}>
        <CloudSet f={f} scroll={f} tone="predawn" low={30 + g * 0.9} stars={0.6} moon={false} />
        {Array.from({length: 16}, (_, i) => {
          const sx = i * 20 - ((g * 1.6) % 20) + 80;
          const sy = 278 - i * 11 + ((g * 1.6) % 20) * 0.55;
          return (
            <g key={i}>
              <R x={sx} y={sy} w={21} h={200} c="#1b1838" />
              <R x={sx} y={sy} w={21} h={2} c="#6a5aa6" />
            </g>
          );
        })}
        <Bolt x={196} y={214 + 11} f={f} mood="happy" roll />
        <Andy x={232} y={200 - 6} f={f} pose="walk" />
        <Lumi x={268} y={150} f={f} mood="happy" />
        <Nimbus x={130} y={110 + Math.sin(f / 9) * 5} f={f} happy />
        <Speed f={f} n={8} o={0.2} speed={8} />
      </Cam>
    );
  }
  const g = f - 240;
  const gx = lerp(560, 392, easeOut(prog(g, 0, 80)));
  return (
    <Cam x={240} y={166} z={1.7}>
      <CloudSet f={f} scroll={f} tone="predawn" low={96} stars={0.35} moon={false} />
      <R x={-40} y={198} w={W + 80} h={3} c="#ffb08a" o={0.5 * prog(g, 0, 80)} />
      <Gate x={gx} y={204} z={1.4} tint="#17133a" />
      <Ground y={200} c="#1b1838" c2="#2c2760" scroll={g * 1.2} edge="#6a5aa6" />
      <Bolt x={170} y={200} f={f} mood="happy" roll />
      <Nimbus x={112} y={140 + Math.sin(f / 9) * 4} f={f} happy />
      <Andy x={214} y={200} f={f} pose="carry" expr="c" />
      <Lumi x={226} y={184} f={f} mood="ok" still />
      <Bubble f={g} from={8} to={72} x={218} y={162} lines={['ALMOST THERE...']} dir={-1} />
    </Cam>
  );
};

const Summit: FC<{children?: ReactNode}> = ({children}) => (
  <>
    <path d="M-60 330V214H540V330Z" fill="#1b1838" />
    <R x={-60} y={214} w={600} h={2} c="#6a5aa6" />
    {[[40, 226, 40], [150, 240, 70], [300, 228, 50], [400, 246, 60]].map(([x, y, w], i) => (
      <R key={i} x={x} y={y} w={w} h={1} c="#2c2760" />
    ))}
    {children}
  </>
);

const RING_Y = 214 - 60 * 1.5;

/* 46 — the summit: rune by rune, the gate wakes up */
const AtTheGate: Shot = ({f}) => {
  const lit = clamp(Math.floor((f - 80) / 10) + 1, 0, 8);
  const lift = f >= 44;
  const rise = easeOut(prog(f, 50, 96));
  const ax = lerp(150, 250, prog(f, 0, 44));
  return (
    <Cam x={tw(f, 0, 160, 236, 284)} y={tw(f, 0, 160, 176, 150)} z={tw(f, 0, 160, 1.8, 1.25)}>
      <CloudSet f={f} scroll={f * 0.6} tone="predawn" low={70} stars={0.3} moon={false} />
      <Glow x={50} y={236} r={80 + f * 0.3} c="O" o={0.8} />
      <Summit />
      {lit > 0 ? <ellipse cx={320} cy={RING_Y} rx={36} ry={45} fill="url(#glowC)" opacity={(lit / 8) * 0.9} /> : null}
      <Gate x={320} y={214} z={1.5} lit={f < 80 ? 0 : lit} />
      {Array.from({length: 8}, (_, i) => {
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        return <Sparks key={i} f={f} at={80 + i * 10} x={320 + Math.cos(a) * 46} y={RING_Y + Math.sin(a) * 55} n={6} c="#7ff3f0" life={12} />;
      })}
      <Riders x={96} y={176 + Math.sin(f / 10) * 3} f={f} andy={null} bolt={null} lumi={null} happy />
      <Bolt x={188} y={214} f={f} mood="happy" />
      <Andy x={ax} y={214} f={f} pose={lift ? 'cheer' : 'carry'} expr={lift ? 'n' : 'c'} />
      <Lumi x={lift ? lerp(256, 320, rise) : ax + 12} y={lift ? lerp(190, RING_Y, rise) : 198} f={f} mood="happy" still={!lift} />
      <Bubble f={f} from={6} to={60} x={ax + 4} y={176} lines={['GO HOME, LUMI.']} dir={-1} />
    </Cam>
  );
};

/* 47 — the last peak of the song: the gate opens */
const GateOpens: Shot = ({f}) => {
  const w = 12 + 44 * easeOut(prog(f, 0, 14)) + Math.sin(f) * 3;
  const [sx, sy] = shake(f, 4 * (1 - prog(f, 0, 50)));
  return (
    <>
      <Cam x={284 + sx} y={tw(f, 0, 80, 150, 104) + sy} z={1.25}>
        <CloudSet f={f} scroll={96} tone="dawn" low={70} stars={0} moon={false} />
        <Summit />
        <R x={320 - w} y={-300} w={w * 2} h={300 + RING_Y} c="#7ff3f0" o={0.35} />
        <R x={320 - w / 2} y={-300} w={w} h={300 + RING_Y} c="#dffcff" o={0.8} />
        <R x={320 - w / 5} y={-300} w={w / 2.5} h={300 + RING_Y} c="#ffffff" />
        <ellipse cx={320} cy={RING_Y} rx={38} ry={47} fill="#ffffff" />
        <Gate x={320} y={214} z={1.5} lit={8} />
        <Glow x={320} y={RING_Y} r={120} c="W" />
        <Rings f={f} at={0} x={320} y={RING_Y} c="#dffcff" speed={7} />
        {Array.from({length: 24}, (_, i) => {
          const age = (f * 3 + i * 23) % 200;
          return <R key={i} x={Math.round(320 + (rnd(i, 1) - 0.5) * w * 2.4)} y={Math.round(RING_Y - age)} w={2} h={4} c="#ffffff" o={1 - age / 200} />;
        })}
        <Riders x={96} y={176} f={f} andy={null} bolt={null} lumi={null} happy />
        <Bolt x={188} y={214} f={f} mood="happy" arms="up" tint="#0d0b22" />
        <Andy x={250} y={214} f={f} pose="cheer" tint="#0d0b22" />
        <Lumi x={320} y={RING_Y} f={f} mood="happy" z={1.6} />
      </Cam>
      <Flash f={f} at={0} len={14} />
    </>
  );
};

/* 48 — one quiet bar for a goodbye */
const ThankYou: Shot = ({f}) => {
  const boop = prog(f, 24, 36);
  const back = prog(f, 40, 60);
  const lx = lerp(lerp(128, 268, easeOut(boop)), 150, easeOut(back));
  const ly = lerp(lerp(126, 150, easeOut(boop)), 124, easeOut(back));
  return (
    <>
      <Sky sky={['#fff3cf', '#ffe2a6', '#ffc98a']} />
      {Array.from({length: 16}, (_, i) => (
        <Sparkle key={i} x={rnd(i, 1) * W} y={rnd(i, 2) * H} f={f + i * 5} c="#ffffff" />
      ))}
      <Portrait x={336} y={154} f={f} face={f > 36 ? 'crysmile' : 'cry'} z={2} flip />
      <Glow x={lx} y={ly} r={70} c="W" />
      <Lumi x={lx} y={ly} f={f} mood="happy" z={4} />
      <Rings f={f} at={36} x={282} y={152} c="#ffffff" n={2} speed={3} life={14} />
      <Bubble f={f} from={10} to={78} x={110} y={84} lines={['THANK YOU, ANDY.']} tone="star" z={1.5} />
    </>
  );
};

const HEART = [[240, 112], [262, 92], [286, 98], [292, 122], [270, 150], [240, 174], [210, 150], [188, 122], [194, 98], [218, 92]];

const Constellation: FC<{f: number; x?: number; y?: number; z?: number; lines?: number; lumi?: boolean}> = ({f, x = 0, y = 0, z = 1, lines = 1, lumi = true}) => {
  const n = Math.floor(lines * HEART.length);
  return (
    <g transform={`translate(${x} ${y}) scale(${z})`}>
      {HEART.map((p, i) => {
        const q = HEART[(i + 1) % HEART.length];
        return i < n ? <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#fff7cf" strokeWidth={1} opacity={0.75} /> : null;
      })}
      {HEART.map((p, i) => (i === 0 ? null : <Sparkle key={i} x={p[0]} y={p[1]} f={lines > 0 ? f + i * 4 : 0} c={lines > 0 ? '#fff7cf' : '#8d8fc9'} />))}
      {lumi ? (
        <>
          <Glow x={240} y={112} r={16} c="Y" />
          <Sparkle x={240} y={112} f={f} c="#ffe98a" z={2} />
        </>
      ) : null}
    </g>
  );
};

/* 49 — final chorus: home, among the stars */
const Ascent: Shot = ({f}) => {
  const t = prog(f, 0, 90);
  const sky = SKIES.dawn.map((c, i) => mix(c, SKIES.deep[i], t));
  const arrive = prog(f, 96, 116);
  return (
    <>
      <Sky sky={sky} />
      <Stars f={f} dy={f * 6 * (1 - arrive)} yMax={H} n={150} o={t} seed={5} />
      {f < 80
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const y = ((f * 12 + i * 80) % (H + 160)) - 80;
            return <ellipse key={i} cx={30 + ((i * 97) % 440)} cy={y} rx={60 + (i % 3) * 24} ry={18} fill={i % 2 ? '#fff2e2' : '#f3bccb'} opacity={0.8 * (1 - t)} />;
          })
        : null}
      <R x={228} y={150} w={24} h={H} c="#dffcff" o={0.5 * (1 - arrive)} />
      <R x={236} y={150} w={8} h={H} c="#ffffff" o={0.8 * (1 - arrive)} />
      {f < 116
        ? Array.from({length: 12}, (_, i) => {
            const age = (f * 2 + i * 13) % 80;
            return <Sparkle key={i} x={240 + (rnd(i, 1) - 0.5) * 40} y={lerp(150, 112, arrive) + 14 + age * 2} f={f + i * 3} c={i % 2 ? '#ffe98a' : '#ffffff'} />;
          })
        : null}
      <Constellation f={f} lines={f < 116 ? 0 : prog(f, 116, 150)} lumi={f >= 116} />
      {f < 116 ? <Lumi x={240} y={lerp(150, 112, arrive) + Math.sin(f / 3) * 2 * (1 - arrive)} f={f} mood="happy" z={lerp(2.4, 1, arrive)} still /> : null}
      <Rings f={f} at={116} x={240} y={112} c="#fff7cf" speed={6} />
      <Flash f={f} at={116} len={12} c="#fff7cf" o={0.7} />
      <Flash f={f} at={0} len={12} />
    </>
  );
};

const Aurora: FC<{f: number; o?: number}> = ({f, o = 1}) => (
  <g opacity={o}>
    {['#7ff3f0', '#ff9bd6', '#b79cf0'].map((c, k) => (
      <polyline
        key={c}
        fill="none"
        stroke={c}
        strokeWidth={12}
        opacity={0.3}
        points={Array.from({length: 26}, (_, i) => `${i * 20 - 10},${44 + k * 18 + Math.sin(i * 0.5 + f / 14 + k * 2) * 14 + Math.sin(i * 0.2 + f / 25) * 10}`).join(' ')}
      />
    ))}
  </g>
);

/* 50 — sunrise party on the summit */
const Party: Shot = ({f}) => {
  const hop = Math.abs(Math.sin((f * Math.PI) / 20));
  const a = f / 13;
  return (
    <Cam x={262} y={152} z={1.6 + 0.04 * beatPulse(f)}>
      <CloudSet f={f} scroll={96 + f * 0.5} tone="dawn" low={70} stars={0} moon={false} />
      <Suns x={110} y={236 - f * 0.22} />
      <Aurora f={f} />
      <Constellation f={f} x={270} y={-14} z={0.5} />
      {[0, 1, 2].map((i) => {
        const t = prog(f, 20 + i * 50, 40 + i * 50);
        return t > 0 && t < 1 ? <R key={i} x={lerp(380, 250, t) - i * 60} y={lerp(8, 60, t) + i * 10} w={12} h={1} c="#ffffff" /> : null;
      })}
      <Summit />
      <ellipse cx={320} cy={RING_Y} rx={36} ry={45} fill="url(#glowC)" opacity={0.9} />
      <Gate x={320} y={214} z={1.5} lit={8} />
      <Nimbus x={196 + Math.cos(a) * 60} y={92 + Math.sin(a) * 30} f={f} happy r={Math.sin(a) * 20} flip={Math.sin(a) > 0} />
      <Bolt x={196} y={214 - hop * 5} f={f} mood="love" arms="up" />
      <Andy x={246} y={214 - hop * 9} f={f} pose="cheer" expr="c" />
      {[0, 1, 2].map((i) => {
        const age = (f + i * 26) % 78;
        return <T key={i} t="♪" x={180 + i * 44 + Math.sin(age / 8) * 5} y={186 - age * 0.7} c={i % 2 ? '#7ff3f0' : '#ff9bd6'} sh={INK} o={1 - age / 78} />;
      })}
      <Bubble f={f} from={16} to={76} x={250} y={176} lines={['WE DID IT!']} loud dir={-1} />
      <Bubble f={f} from={92} to={152} x={196} y={184} lines={['BEEP BEEP ♥']} tone="robot" dir={-1} />
    </Cam>
  );
};

const TRIO = [
  {x: 12, bg: '#b8508a'},
  {x: 166, bg: '#1a7a7a'},
  {x: 320, bg: '#3a4ab0'},
];

/* 51 — three friends, three panels */
const Triptych: Shot = ({f}) => (
  <>
    <R x={0} y={0} w={W} h={H} c="#1a1438" />
    {Array.from({length: 14}, (_, i) => (
      <path key={i} d={`M${i * 60 - 200 + ((f * 2) % 60)} ${H}l160 ${-H}h20l-160 ${H}z`} fill="#241c4e" />
    ))}
    {TRIO.map((q, i) => {
      if (f < i * 20) {
        return null;
      }
      const t = backOut(prog(f, i * 20, i * 20 + 9));
      const bounce = f > 60 ? -4 * beatPulse(f + i * 7, 4) : 0;
      return (
        <g key={i} transform={`translate(0 ${-300 * (1 - t) + bounce})`}>
          <Panel x={q.x} y={12} w={148} h={246} bg={q.bg} r={[-2, 1, -1][i]}>
            <Focus f={f + i * 7} cx={74} cy={120} c="#ffffff" o={0.2} inner={90} n={26} />
            {i === 0 ? <Portrait x={74} y={148} f={f} face="happy" z={1.36} /> : null}
            {i === 1 ? (
              <>
                <Bolt x={74} y={218} f={f} mood="love" arms="up" z={4.4} />
                <Hearts f={f} at={30} x={74} y={96} n={5} life={110} />
              </>
            ) : null}
            {i === 2 ? (
              <>
                <Nimbus x={72} y={108 + Math.sin(f / 9) * 5} f={f} happy z={1.5} />
                {[0, 1].map((k) => {
                  const age = (f + k * 40) % 80;
                  return <T key={k} t="♪" x={96 + k * 20} y={84 - age * 0.6} c="#dfe8ff" o={1 - age / 80} />;
                })}
              </>
            ) : null}
          </Panel>
        </g>
      );
    })}
    <Bubble f={f} from={84} to={156} x={96} y={70} lines={['WE MADE IT!']} loud z={1.3} />
    <Bubble f={f} from={100} to={156} x={252} y={96} lines={['BEEP ♥']} tone="robot" dir={-1} z={1.3} />
    <Bubble f={f} from={116} to={156} x={404} y={186} lines={['MROO ♪']} tone="whale" dir={-1} below z={1.3} />
  </>
);

/* 52 — a keepsake from a star */
const Keepsake: Shot = ({f}) => {
  const t = prog(f, 20, 70);
  const sx = lerp(404, 253, easeIn(t)) + Math.sin(t * 14) * 16 * (1 - t);
  const sy = lerp(48, 94, t) + Math.cos(t * 14) * 10 * (1 - t);
  const got = f >= 70;
  return (
    <Cam x={tw(f, 0, 160, 244, 232)} z={tw(f, 0, 160, 1.04, 1.12)}>
      <Sky sky="dawn" />
      <Stars f={f} o={0.5} n={60} />
      <Aurora f={f} o={0.7} />
      <Glow x={404} y={48} r={26 + Math.sin(f / 4) * 5} c="Y" />
      <Sparkle x={404} y={48} f={f} c="#fff7cf" z={3} />
      {[0, 1, 2, 3].map((i) => (
        <R key={i} x={100 - ((f * 4 + i * 23) % 70)} y={96 + i * 20} w={30} h={3} c={i % 2 ? P.hairP : P.hairM} o={0.7} />
      ))}
      <Portrait x={200} y={160} f={f} face={f < 84 ? 'soft' : 'happy'} z={2.4} />
      {f >= 20 && !got ? (
        <>
          <Glow x={sx} y={sy} r={10} c="Y" />
          <Sparkle x={sx} y={sy} f={f} c="#ffe98a" />
        </>
      ) : null}
      {got ? (
        <>
          <Glow x={253} y={94} r={14} c="Y" />
          <Sparkle x={253} y={94} f={f} c="#ffe98a" z={2} />
        </>
      ) : null}
      <Rings f={f} at={70} x={253} y={94} c="#ffe98a" n={2} speed={3} life={16} />
      <Bubble f={f} from={92} to={156} x={304} y={116} lines={['SEE YOU,', 'LITTLE STAR.']} z={1.5} />
    </Cam>
  );
};

const Snap: FC<{f: number; from: number; x: number; y: number; r: number; bg: string; children: ReactNode}> = ({f, from, x, y, r, bg, children}) => {
  const len = 74;
  if (f < from || f >= from + len) {
    return null;
  }
  const t = backOut(prog(f, from, from + 9)) * (1 - easeIn(prog(f, from + len - 8, from + len)));
  return (
    <g transform={`translate(0 ${-150 * (1 - t)})`}>
      <Panel x={x} y={y} w={96} h={66} bg={bg} r={r}>
        {children}
      </Panel>
    </g>
  );
};

/* 53 — the long way home, in the morning light */
const RideHome: Shot = ({f}) => {
  const low = f >= 160;
  return (
    <>
      <Cam x={240} y={140} z={1.2 + 0.03 * beatPulse(f)}>
        {low ? (
          <>
            <Sky sky="day" />
            <Suns x={390} y={78} />
            <Tile s={mesas(3, 84, '#b98aa6', '#f0bcae')} y={128} scroll={f * 1.2} />
            <Tile s={mesas(5, 64, '#946a92', '#d89aa8')} y={152} scroll={f * 2.6} />
            <Tile s={skyline(2, 76, '#6a6ab8', '#fff3cf', 0.3)} y={140} scroll={-980 + (f - 160) * 5} o={prog(f, 226, 250)} />
            <Ground y={206} c="#7a5a86" c2="#946a92" scroll={f * 5} edge="#f0bcae" />
          </>
        ) : (
          <>
            <CloudSet f={f} scroll={f * 3} tone="dawn" stars={0} moon={false} />
            <Suns x={390} y={78} />
            <CloudFront scroll={f * 5} tone="dawn" y={240} />
          </>
        )}
        <Riders x={232 + Math.sin(f / 21) * 10} y={138 + Math.sin(f / 15) * 8} f={f} happy expr="c" bolt="happy" boltArms={f % 80 < 40 ? 'up' : 'down'} lumi={null} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Sparkle key={i} x={196 - i * 22 + Math.sin(f / 21) * 10} y={150 + Math.sin(f / 6 + i) * 5} f={f + i * 4} c={i % 2 ? '#ffffff' : '#ffe98a'} />
        ))}
      </Cam>
      <Speed f={f} o={0.2} n={10} speed={14} />
      <Snap f={f} from={14} x={14} y={14} r={-5} bg="#1d1539">
        <circle cx={48} cy={34} r={26} fill="#f6efd9" />
        <Bike x={50} y={48} f={f} r={-14} shadow={false} />
      </Snap>
      <Snap f={f} from={90} x={370} y={14} r={4} bg="#122a36">
        <Bolt x={34} y={60} f={f} mood="love" arms="up" z={1.6} />
        <Andy x={68} y={62} f={f} pose="cheer" expr="c" flip />
      </Snap>
      <Snap f={f} from={170} x={14} y={14} r={-4} bg="#2c377c">
        <Nimbus x={44} y={30} f={f} happy z={0.9} />
        <T t="♥" x={78} y={10} c="#ff8fb8" />
      </Snap>
      <Snap f={f} from={244} x={370} y={14} r={5} bg="#3a0c1c">
        <Warden x={48} y={52} z={0.42} eye={0} dmg={3} />
        <T t="K.O." x={48} y={6} al="c" c="#fff27a" sh={INK} />
      </Snap>
    </>
  );
};

const WINDOW = 'M150 28H430L462 62V150L430 186H150Z';
const END_TITLE = 'A LITTLE JOURNEY';

/* 54 — home again: the same window, a different morning */
const EndCard: Shot = ({f}) => {
  const tx = Math.round(W / 2 - (textWidth(END_TITLE) * 3) / 2);
  return (
    <>
      <Cam x={tw(f, 0, 240, 214, 240)} y={tw(f, 0, 240, 142, 135)} z={tw(f, 0, 240, 1.2, 1)}>
        <Sky sky="day" />
        <Suns x={380} y={70} />
        <Tile s={skyline(1, 96, '#9a9ae0', '#fff3cf')} y={106} scroll={8} />
        <Tile s={skyline(2, 76, '#6a6ab8', '#fff3cf', 0.3)} y={128} scroll={15} />
        <Glow x={250} y={52} r={14 + Math.sin(f / 4) * 4} c="Y" />
        <Sparkle x={250} y={52} f={f} c="#ffffff" z={2} />
        <Nimbus x={lerp(120, 470, prog(f, 0, 240))} y={96 + Math.sin(f / 10) * 5} f={f} happy z={0.8} />
        <path fillRule="evenodd" fill="#2b3264" d={`M-60 -60H540V330H-60Z ${WINDOW}`} />
        <path fill="none" stroke="#4a5690" strokeWidth={4} d={WINDOW} />
        <path fill="none" stroke="#8a96d0" strokeWidth={1} d={WINDOW} />
        <path d="M150 186H430L500 300H80Z" fill="#fff3cf" opacity={0.12} />
        <R x={-60} y={214} w={600} h={120} c="#363e78" />
        <R x={-60} y={214} w={600} h={2} c="#5a66a8" />
        <R x={16} y={84} w={96} h={4} c="#4a5690" />
        <R x={26} y={66} w={10} h={18} c="#5f7447" />
        <R x={44} y={60} w={14} h={24} c="#8a7850" />
        <R x={64} y={70} w={8} h={14} c="#7de0ea" />
        <Bolt x={64} y={238} f={f} mood="happy" z={3} arms={f % 60 < 30 ? 'up' : 'down'} />
        <Andy x={128} y={238} f={f} pose="idle" z={3} expr="c" />
      </Cam>
      <g opacity={prog(f, 30, 44)}>
        <R x={0} y={10} w={W} h={66} c={INK} o={0.5} />
        <T t={END_TITLE} x={tx} y={18} z={3} c="#fff6d8" sh={INK} />
        <T t="MUSIC: ANDYNOPE" x={W / 2} y={50} al="c" c="#7ff3f0" o={prog(f, 70, 84)} />
        <T t="WITH LUMI, BOLT AND NIMBUS ♥" x={W / 2} y={62} al="c" c="#ffe37a" o={prog(f, 110, 124)} />
      </g>
    </>
  );
};

/* 55 — the last star */
const TheEnd: Shot = ({f}) => (
  <>
    <Sky sky="deep" />
    <Stars f={f} n={150} yMax={H} seed={5} />
    <Constellation f={f} y={-10} />
    <T t="THE END" x={W / 2} y={196} al="c" z={2} c="#fff6d8" sh={INK} o={prog(f, 6, 20)} />
    <Fade f={f} a={0} b={12} />
    <Fade f={f} a={44} b={80} out />
  </>
);

export const ACT5: Cue[] = [
  [4, GiveLight],
  [4, Climb],
  [2, AtTheGate],
  [1, GateOpens],
  [1, ThankYou],
  [2, Ascent],
  [2, Party],
  [2, Triptych],
  [2, Keepsake],
  [4, RideHome],
  [3, EndCard],
  [1, TheEnd],
];
