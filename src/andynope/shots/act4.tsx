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
  W,
  backOut,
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
import {Riders} from '../party';
import {CloudFront, CloudSet} from '../sets';
import {Andy, AndyBack, Bolt, Drone, Lumi, Nimbus, NimbusBack, Portrait, Warden} from '../sprites';
import {Beam, BossBar, Boom, DepthFloor, Fade, Flash, Focus, Panel, Rings, Sky, Smoke, Sparks, Speed, Stars, Zap} from '../world';
import {Peak} from './act3';

const BX = 392;
const BY = 178;
const BZ = 1.35;
const EYE_Y = BY - 68.5 * BZ;
const CANNON_L: [number, number] = [BX - 56 * BZ, BY - 62 * BZ];
const CANNON_R: [number, number] = [BX + 56 * BZ, BY - 62 * BZ];

const missile = () =>
  memo('missile', () => {
    const p = new Pix(16, 9);
    p.rect(4, 2, 9, 5, '#8a93a6').rect(4, 2, 9, 1, '#c3cbdc').rect(2, 3, 2, 3, '#ff3b4e').rect(13, 1, 2, 7, '#555c6e');
    return p.outline();
  });

const RZ = 1.4;
const MX = 25;
const MY = -18;
const nimbusAt = (f: number): [number, number] => [108 + Math.sin(f / 17) * 18, 156 + Math.sin(f / 13) * 40];

/** Ash and embers drifting down after the fight. */
export const Ash: FC<{f: number; n?: number; o?: number}> = ({f, n = 46, o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}, (_, i) => {
      const x = ((((rnd(i, 1) * 560 - f * (0.3 + rnd(i, 2) * 0.5)) % 560) + 560) % 560) - 40;
      const y = (rnd(i, 3) * 300 + f * (0.5 + rnd(i, 4))) % 290;
      return <rect key={i} x={Math.round(x)} y={Math.round(y) - 10} width={i % 5 ? 1 : 2} height={i % 5 ? 1 : 2} fill={i % 7 === 0 ? '#ff9a4a' : '#8a8aa0'} />;
    })}
  </g>
);

/* 35 — final chorus: a shoot-'em-up against the Warden */
const ShmupA: Shot = ({f}) => {
  const [nx, ny] = nimbusAt(f);
  const down = f >= 146;
  const hp = 1 - 0.25 * prog(f, 140, 150);
  const [sx, sy] = shake(f, f % 20 < 3 || (f >= 146 && f < 156) ? 2 : 0.4);
  return (
    <>
      <Cam x={240 + sx} y={135 + sy} z={1 + 0.03 * beatPulse(f)}>
        <CloudSet f={f} scroll={900 + f * 5} tone="boss" moon={false} />
        <Warden x={BX} y={BY + Math.sin(f / 20) * 4} z={BZ} eye={2} dmg={down ? 1 : 0} tint={[70, 110].some((h) => f >= h && f < h + 2) ? '#ffffff' : false} />
        <Glow x={BX} y={EYE_Y} r={22} c="R" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const s = i * 20;
          const kill = s + 26;
          const pos = (at: number): [number, number] => [CANNON_L[0] - (at - s) * 4.2, lerp(CANNON_L[1], 110 + ((i * 47) % 90), prog(at, s, kill)) + Math.sin((at - s) / 3) * 3];
          const [mx, my] = pos(f);
          const [kx, ky] = pos(kill);
          const [gx, gy] = nimbusAt(kill);
          return (
            <g key={i}>
              {f >= s && f < kill ? (
                <>
                  <S s={missile()} x={mx} y={my} ax={0.5} ay={0.5} />
                  <rect x={mx + 8} y={my - 1} width={4 + (f % 3) * 2} height={2} fill={f % 2 ? '#ffd27a' : '#ff8a3b'} />
                </>
              ) : null}
              {f >= s && f < s + 4 ? <Glow x={CANNON_L[0]} y={CANNON_L[1]} r={16} c="O" /> : null}
              <Zap f={f} from={kill - 5} to={kill} x0={gx + MX} y0={gy + MY} x1={kx} y1={ky} />
              <Boom f={f} at={kill} x={kx} y={ky} z={0.9} seed={i} />
            </g>
          );
        })}
        {[70, 110, 146].map((h, i) => {
          const [gx, gy] = nimbusAt(h);
          return (
            <g key={h}>
              <Zap f={f} from={h - 7} to={h} x0={gx + MX} y0={gy + MY} x1={CANNON_L[0]} y1={CANNON_L[1]} w={3} />
              <Sparks f={f} at={h} x={CANNON_L[0]} y={CANNON_L[1]} n={10} power={3.4} />
              <Sfx f={f} from={h} len={14} t={i === 2 ? 'BOOM!' : 'ZAP!'} x={CANNON_L[0] - 20} y={CANNON_L[1] - 36} z={i === 2 ? 3 : 1.5} />
            </g>
          );
        })}
        <Boom f={f} at={146} x={CANNON_L[0]} y={CANNON_L[1]} z={2} n={14} />
        {down ? <Smoke x={CANNON_L[0]} y={CANNON_L[1]} f={f} /> : null}
        <CloudFront scroll={f * 9} tone="boss" y={232} />
        <Riders x={nx} y={ny} f={f} z={RZ} andy="aim" bolt="alert" boltArms="up" lumi={null} />
        <Glow x={nx + MX} y={ny + MY} r={9} c="Y" />
      </Cam>
      <Speed f={f} o={0.25} c="#ffb0b8" />
      <BossBar hp={hp} f={f} hit={f >= 146 && f < 156} />
      <Flash f={f} at={0} len={12} />
    </>
  );
};

/* 36 — straight at it, dodging the beams */
const Dive: Shot = ({f}) => {
  const t = f / 80;
  const bz = lerp(0.55, 1.2, t);
  const by = 150;
  const eyeY = by - 68.5 * bz;
  const nx = 240 + 88 * Math.cos((Math.PI * (f - 17)) / 24);
  const roll = -Math.sin((Math.PI * (f - 17)) / 24) * 22;
  const aims = [150, 330, 190];
  const [sx, sy] = shake(f, 1.5);
  return (
    <>
      <Cam x={240 + sx} y={135 + sy}>
        <Sky sky="boss" h={176} />
        <Stars f={f} yMax={120} n={50} seed={12} o={0.6} />
        <Warden x={240} y={by} z={bz} eye={2} dmg={1} />
        <Glow x={240} y={eyeY} r={26 * bz} c="R" />
        <DepthFloor f={f} speed={2.4} horizon={172} c={['#7c2439', '#5c1a32']} />
        {aims.map((ax, k) => {
          const from = 10 + k * 24;
          if (f < from || f > from + 14) {
            return null;
          }
          const w = 30 * Math.sin(prog(f, from, from + 14) * Math.PI);
          return (
            <g key={k}>
              <path d={`M240 ${eyeY}L${ax - w} 300L${ax + w} 300Z`} fill="#ff3b4e" opacity={0.85} />
              <path d={`M240 ${eyeY}L${ax - w * 0.4} 300L${ax + w * 0.4} 300Z`} fill="#ffe0e4" />
              <Boom f={f} at={from + 3} x={ax} y={250} z={1.6} seed={k} />
            </g>
          );
        })}
        <NimbusBack x={nx} y={226} f={f} z={1.8} r={roll} />
        <AndyBack x={nx} y={214} f={f} z={1.3} r={roll} seat />
        <Lumi x={nx + 26} y={176} f={f} mood="wow" />
      </Cam>
      <Focus f={f} c="#ff9aa4" o={0.2} inner={170} n={40} />
      <BossBar hp={0.75} f={f} />
    </>
  );
};

/* 37 — Bolt takes his turn */
const BoltSmash: Shot = ({f}) => {
  if (f < 24) {
    const [sx, sy] = shake(f, 1.5);
    return (
      <Cam z={1 + 0.1 * Math.exp(-f / 4)}>
        <Sky sky="boss" />
        <Speed f={f} n={24} c="#ffb0b8" o={0.5} speed={30} />
        <R x={206 + sx} y={236 + sy} w={18} h={20 + (f % 3) * 10} c={f % 2 ? '#ffd27a' : '#ff8a3b'} />
        <R x={258 + sx} y={236 + sy} w={18} h={20 + ((f + 1) % 3) * 10} c={f % 2 ? '#ff8a3b' : '#ffd27a'} />
        <Bolt x={240 + sx} y={238 + sy} f={f} mood="alert" arms="up" z={5} />
        <Bubble f={f} from={2} to={24} x={266} y={104} lines={['MY TURN!']} tone="robot" z={1.5} loud />
      </Cam>
    );
  }
  const hit = 50;
  const out = prog(f, 24, hit);
  const back = prog(f, hit, 80);
  const bx = f < hit ? lerp(104, CANNON_R[0], out) : lerp(CANNON_R[0], 96, back);
  const by = f < hit ? lerp(150, CANNON_R[1], out) - Math.sin(Math.PI * out) * 44 : lerp(CANNON_R[1], 146, back) - Math.sin(Math.PI * back) * 70;
  const [sx, sy] = shake(f, f >= hit && f < hit + 14 ? 5 : 0.4);
  return (
    <>
      <Cam x={240 + sx} y={135 + sy}>
        <CloudSet f={f} scroll={1900 + f * 5} tone="boss" moon={false} />
        <Warden x={BX} y={BY} z={BZ} eye={2} dmg={f >= hit ? 2 : 1} tint={f >= hit && f < hit + 3 ? '#ffffff' : false} />
        <Glow x={BX} y={EYE_Y} r={22} c="R" />
        <Smoke x={CANNON_L[0]} y={CANNON_L[1]} f={f} />
        {f >= hit ? <Smoke x={CANNON_R[0]} y={CANNON_R[1]} f={f + 9} /> : null}
        <CloudFront scroll={f * 9} tone="boss" y={232} />
        <Riders x={104} y={166} f={f} z={RZ} andy="aim" expr={f > hit ? 'c' : 'n'} bolt={null} lumi={null} />
        {f < hit
          ? [1, 2, 3, 4, 5].map((i) => {
              const u = Math.max(0, out - i * 0.035);
              return <R key={i} x={lerp(104, CANNON_R[0], u) - 3} y={lerp(150, CANNON_R[1], u) - Math.sin(Math.PI * u) * 44 - 3} w={7 - i} h={7 - i} c={i % 2 ? '#ffd27a' : '#ff8a3b'} />;
            })
          : null}
        <Bolt x={bx} y={by + 12} f={f} mood={f < hit ? 'alert' : 'happy'} arms={f < hit ? 'punch' : 'up'} r={f < hit ? 20 : back * 720} />
        <Boom f={f} at={hit} x={CANNON_R[0]} y={CANNON_R[1]} z={2.2} n={16} />
      </Cam>
      <Sfx f={f} from={hit} len={30} t="BOLT SMASH!" x={250} y={50} z={3} c="#7dffc4" />
      <BossBar hp={0.75 - 0.25 * prog(f, hit, hit + 10)} f={f} hit={f >= hit && f < hit + 10} />
      <Flash f={f} at={hit} len={8} />
    </>
  );
};

/* 38 — the swarm, and the shield cracks */
const ShmupB: Shot = ({f}) => {
  const duck = Math.sin(Math.PI * prog(f, 54, 92));
  const [bx0, by0] = nimbusAt(f + 60);
  const nx = bx0;
  const ny = lerp(by0, 218, duck);
  const pos = (at: number): [number, number] => {
    const [x, y] = nimbusAt(at + 60);
    return [x, lerp(y, 218, Math.sin(Math.PI * prog(at, 54, 92)))];
  };
  const open = f >= 124;
  const [sx, sy] = shake(f, (f >= 66 && f < 84) || (f >= 124 && f < 136) ? 3 : 0.5);
  return (
    <>
      <Cam x={240 + sx} y={135 + sy} z={1 + 0.03 * beatPulse(f)}>
        <CloudSet f={f} scroll={2400 + f * 5} tone="boss" moon={false} />
        <Warden x={BX} y={BY + Math.sin(f / 20) * 4} z={BZ} eye={2} dmg={2} core={open} tint={f >= 124 && f < 127 ? '#ffffff' : false} />
        <Glow x={BX} y={EYE_Y} r={f >= 56 && f < 84 ? 44 : 22} c="R" />
        {open ? <Glow x={BX} y={BY} r={44 + Math.sin(f / 2) * 8} c="O" /> : null}
        <Smoke x={CANNON_L[0]} y={CANNON_L[1]} f={f} />
        <Smoke x={CANNON_R[0]} y={CANNON_R[1]} f={f + 9} />
        {f >= 56 && f < 66 ? <line x1={BX} y1={EYE_Y} x2={-20} y2={150} stroke="#ff3b4e" strokeWidth={1} opacity={f % 2 ? 0.9 : 0.4} /> : null}
        {f >= 66 && f < 84 ? <Beam f={f} x0={BX} y0={EYE_Y} x1={-20} y1={150} w={11 * Math.sin(prog(f, 66, 84) * Math.PI) + 2} /> : null}
        {Array.from({length: 11}, (_, i) => {
          const s = 4 + i * 10;
          const kill = s + 34 + (i % 2) * 6;
          const at = (q: number): [number, number] => [BX - 30 - (q - s) * 3.6, 150 + Math.sin((q - s) / 8 + i) * 56 * Math.min(1, (q - s) / 20)];
          const [dx, dy] = at(f);
          const [kx, ky] = at(kill);
          const [gx, gy] = pos(kill);
          return (
            <g key={i}>
              {f >= s && f < kill ? <Drone x={dx} y={dy} f={f + i * 5} z={0.8} /> : null}
              <Zap f={f} from={kill - 5} to={kill} x0={gx + MX} y0={gy + MY} x1={kx} y1={ky} />
              <Boom f={f} at={kill} x={kx} y={ky} z={0.9} seed={i} />
            </g>
          );
        })}
        <Zap f={f} from={116} to={124} x0={pos(124)[0] + MX} y0={pos(124)[1] + MY} x1={BX} y1={BY} w={4} />
        <Boom f={f} at={124} x={BX} y={BY} z={1.8} n={14} />
        <Rings f={f} at={124} x={BX} y={BY} c="#ffd27a" />
        <CloudFront scroll={f * 9} tone="boss" y={232} />
        <Riders x={nx} y={ny} f={f} z={RZ} andy="aim" bolt="alert" boltArms="up" lumi={null} />
        <Glow x={nx + MX} y={ny + MY} r={9} c="Y" />
        <Bubble f={f} from={128} to={159} x={nx + 8} y={ny - 56} lines={['THE CORE!', 'NOW!']} loud z={1.4} />
      </Cam>
      <Speed f={f} o={0.25} c="#ffb0b8" />
      <BossBar hp={0.5 - 0.25 * prog(f, 20, 124)} f={f} hit={f >= 124 && f < 134} />
    </>
  );
};

const QUAD: Array<{x: number; y: number; bg: string; from: [number, number]}> = [
  {x: 6, y: 6, bg: '#6a2a8a', from: [-260, 0]},
  {x: 243, y: 6, bg: '#0e5a5a', from: [260, 0]},
  {x: 6, y: 138, bg: '#2a3a9a', from: [-260, 0]},
  {x: 243, y: 138, bg: '#8a6a10', from: [260, 0]},
];

/* 39 — all four, one beat each */
const Together: Shot = ({f}) => (
  <>
    <R x={0} y={0} w={W} h={H} c="#12061c" />
    {QUAD.map((q, i) => {
      const t = backOut(prog(f, i * 20, i * 20 + 8));
      if (f < i * 20) {
        return null;
      }
      return (
        <g key={i} transform={`translate(${q.from[0] * (1 - t)} ${q.from[1] * (1 - t)})`}>
          <Panel x={q.x} y={q.y} w={231} h={126} bg={q.bg}>
            <Focus f={f + i * 5} cx={116} cy={63} c="#ffffff" o={0.22} inner={70} n={26} />
            {i === 0 ? <Portrait x={116} y={76} f={f} face="shout" z={1.3} /> : null}
            {i === 1 ? <Bolt x={116} y={122} f={f} mood="alert" arms="up" z={4} /> : null}
            {i === 2 ? <Nimbus x={112} y={50} f={f} z={2} /> : null}
            {i === 3 ? <Lumi x={116} y={64} f={f} mood="wow" z={5} /> : null}
          </Panel>
        </g>
      );
    })}
    {f >= 62 ? (
      <T t="TOGETHER!" x={W / 2 + shake(f, 2)[0]} y={118 + shake(f, 2)[1]} al="c" z={4 * (0.6 + 0.4 * backOut(prog(f, 62, 68)))} c="#ffffff" sh={INK} />
    ) : null}
    <Flash f={f} at={62} len={8} />
  </>
);

/* 40 — the beam that ends it */
const MegaBeam: Shot = ({f}) => {
  const w = f < 6 ? f * 5 : 28;
  const [sx, sy] = shake(f, 4);
  const y1 = BY;
  return (
    <>
      <Cam x={240 + sx} y={135 + sy}>
        <CloudSet f={f} scroll={3300 + f * 5} tone="boss" moon={false} />
        <Warden x={BX} y={BY} z={BZ} eye={f > 50 ? (f % 4 < 2 ? 1 : 0) : 2} dmg={f >= 30 ? 3 : 2} core tint={[8, 26, 44].some((h) => f >= h && f < h + 2) ? '#ffffff' : false} />
        <CloudFront scroll={f * 9} tone="boss" y={232} />
        <Riders x={108} y={176} f={f} z={RZ} andy="aim" expr="n" bolt="alert" boltArms="up" lumi={null} happy />
        <Beam f={f} x0={134} y0={158} x1={BX} y1={y1} w={w} c="#ffb347" mid="#ffe98a" />
        {[0, 1].map((k) => (
          <polyline
            key={k}
            fill="none"
            stroke={k ? '#ff9bd6' : '#7ff3f0'}
            strokeWidth={3}
            points={Array.from({length: 27}, (_, i) => `${134 + i * 10},${158 + (i * (y1 - 158)) / 26 + Math.sin(i * 0.9 + f * 0.8 + k * Math.PI) * (w * 0.7)}`).join(' ')}
          />
        ))}
        <Glow x={134} y={158} r={w * 2} c="Y" />
        <Glow x={BX} y={BY} r={50 + f} c="W" />
        {Array.from({length: 10}, (_, i) => (
          <Boom key={i} f={f} at={38 + i * 4} x={BX - 60 + rnd(i, 1) * 120} y={60 + rnd(i, 2) * 170} z={1.2 + rnd(i, 3)} seed={i} />
        ))}
      </Cam>
      {f > 50 ? <Focus f={f} cx={BX} cy={BY} c="#ffffff" o={0.55 * prog(f, 50, 70)} inner={24} n={44} /> : null}
      <BossBar hp={0.25 * (1 - prog(f, 6, 50))} f={f} hit />
      <R x={0} y={0} w={W} h={H} c="#ffffff" o={easeIn(prog(f, 58, 79))} />
      <Flash f={f} at={0} len={10} />
    </>
  );
};

const Ledge: FC = () => (
  <>
    <path d="M-60 330V214H262l26 14l-12 30l10 72Z" fill="#17172a" />
    <path d="M-60 214H262l26 14" fill="none" stroke="#4a4a66" strokeWidth={2} />
    {[[20, 226, 30], [120, 240, 44], [200, 224, 22], [60, 252, 26]].map(([x, y, w], i) => (
      <R key={i} x={x} y={y} w={w} h={1} c="#2a2a40" />
    ))}
  </>
);

/* 41 — silence after the storm */
const Aftermath: Shot = ({f}) => {
  const landed = f >= 80;
  const drop = prog(f, 96, 132);
  const kneel = f >= 126;
  return (
    <>
      <Cam x={tw(f, 80, 160, 240, 186)} y={tw(f, 80, 160, 135, 184)} z={tw(f, 80, 160, 1, 2)}>
        <CloudSet f={f} scroll={3800 + f * 0.5} tone="ash" moon={false} stars={0.4} />
        <Peak x={404} ash />
        <Warden x={BX} y={BY + 30 + f * 1.1} z={BZ} eye={0} dmg={3} r={f * 0.07} />
        <Smoke x={BX - 20} y={BY - 40 + f * 0.8} f={f} z={2} />
        <Smoke x={BX + 40} y={BY + f * 0.8} f={f + 13} z={2} />
        <CloudFront scroll={f} tone="ash" y={236} />
        <Ledge />
        {landed ? (
          <>
            <Riders x={58} y={190} f={f} andy={null} bolt={null} lumi={null} />
            <Bolt x={118} y={214} f={f} mood={f > 110 ? 'sad' : 'on'} />
            <Andy x={kneel ? 178 : 158} y={214} f={f} pose={kneel ? 'sad' : f > 100 && f < 126 ? 'walk' : 'aim'} expr={f < 100 ? 'c' : 'w'} />
          </>
        ) : (
          <Riders x={lerp(-40, 58, easeOut(prog(f, 10, 80)))} y={lerp(110, 190, easeOut(prog(f, 10, 80)))} f={f} andy="aim" expr="c" bolt="happy" lumi={null} />
        )}
        {f >= 96 ? <Lumi x={lerp(176, 204, drop) + Math.sin(f / 4) * 4 * (1 - drop)} y={lerp(198, 208, easeIn(drop))} f={f} mood="weak" r={(1 - drop) * 60} still /> : null}
        <Ash f={f} />
        <Bubble f={f} from={128} to={159} x={182} y={186} lines={['LUMI?!']} loud />
      </Cam>
      <Fade f={f} a={0} b={40} c="#ffffff" />
    </>
  );
};

/** One of AndyNope's hands, palm up, fingers towards the camera. */
const Hand: FC<{x: number; flip?: boolean}> = ({x, flip}) => (
  <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    <R x={-24} y={226} w={28} h={50} c={INK} />
    <R x={-22} y={228} w={24} h={46} c="#d2eaf8" />
    <R x={-2} y={218} w={100} h={80} c={INK} />
    <R x={0} y={220} w={96} h={80} c="#d2eaf8" />
    <R x={0} y={220} w={96} h={10} c="#a8cbe6" />
    {[24, 32, 30, 20].map((h, i) => (
      <g key={i}>
        <R x={i * 24 - 2} y={224 - h} w={25} h={h + 8} c={INK} />
        <R x={i * 24} y={226 - h} w={21} h={h + 6} c="#d2eaf8" />
        <R x={i * 24} y={226 - h} w={21} h={3} c="#eef8ff" />
        <R x={i * 24 + 5} y={236 - h} w={11} h={2} c="#a8cbe6" />
      </g>
    ))}
    <R x={-12} y={262} w={120} h={30} c={INK} />
    <R x={-10} y={264} w={116} h={30} c="#33455f" />
    <R x={-10} y={264} w={116} h={3} c="#52709a" />
  </g>
);

/* 42 — the star has given everything */
const LumiFades: Shot = ({f}) => {
  if (f < 60) {
    const glow = 0.35 * (0.5 + 0.5 * Math.sin(f / 2.5)) * (1 - f / 70);
    return (
      <Cam z={tw(f, 0, 60, 1, 1.12)}>
        <Sky sky="ash" />
        <Ash f={f + 200} o={0.7} />
        <Lumi x={240} y={176} f={f} mood="weak" z={5} glow={Math.max(0, glow)} still />
        <Hand x={136} />
        <Hand x={344} flip />
        <Bubble f={f} from={6} to={52} x={272} y={112} lines={['...']} tone="star" z={1.5} />
      </Cam>
    );
  }
  const g = f - 60;
  return (
    <>
      <Sky sky="ash" />
      <Ash f={f + 200} o={0.7} />
      <Portrait x={140} y={154} f={f} face="cry" z={2} />
      <Bolt x={388} y={240} f={f} mood="sad" z={4} flip />
      <Lumi x={270} y={196} f={f} mood={g > 36 ? 'off' : 'weak'} z={2.4} glow={g > 36 ? 0 : 0.12} still />
      <Bubble f={g} from={2} to={52} x={236} y={100} lines={['YOU GAVE ALL', 'YOUR LIGHT...']} z={1.3} />
      <Fade f={g} a={44} b={60} out />
    </>
  );
};

/* 43 — the song falls silent */
const Silence: Shot = ({f}) => (
  <>
    <R x={0} y={0} w={W} h={H} c="#05040f" />
    <Lumi x={240} y={140} f={f} mood="off" z={2} still />
    <R x={300} y={60 + f * 1.2} w={1} h={1} c="#8a8aa0" />
    <R x={170} y={20 + f * 1.5} w={1} h={1} c="#8a8aa0" />
    <Fade f={f} a={0} b={10} />
  </>
);

export const ACT4: Cue[] = [
  [2, ShmupA],
  [1, Dive],
  [1, BoltSmash],
  [2, ShmupB],
  [1, Together],
  [1, MegaBeam],
  [2, Aftermath],
  [1.5, LumiFades],
  [0.5, Silence],
];

export {Ledge};
