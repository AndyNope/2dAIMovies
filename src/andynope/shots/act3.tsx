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
  Tile,
  W,
  beatPulse,
  clamp,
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
import {CloudFront, CloudSet, ScrapSet} from '../sets';
import {Andy, AndyBack, Bolt, Drone, Lumi, P, Portrait, Warden} from '../sprites';
import {Bars, Beam, Boom, DepthFloor, Dust, Flash, Focus, Hearts, Sky, Smoke, Speed, Stars, Zap, Gate, scrapHeaps} from '../world';
import {Blaster} from './act2';

const WORDS = ['ZAP!', 'POW!', 'BAM!'];

/* 25 — chorus: run and gun, one drone per beat */
const RunGun: Shot = ({f}) => {
  const ax = 232;
  const foe = (i: number, at: number) => {
    const hit = 20 * (i + 1);
    const t = prog(at, hit - 36, hit);
    return {hit, x: lerp(410, 336 + (i % 3) * 14, easeOut(t)), y: 112 + ((i * 53) % 64) + Math.sin(at / 5 + i) * 5};
  };
  const hitNow = f % 20 < 4 && f >= 20;
  const [sx, sy] = shake(f, hitNow ? 2 : 0.5);
  return (
    <>
      <Cam x={250 + sx} y={166 + sy} z={1.7 + 0.05 * beatPulse(f)}>
        <ScrapSet f={f} scroll={700 + f * 9} tone="battle" eyes={8} />
        {[0, 1, 2, 3].map((i) => {
          const x = 122 + i * 13 + Math.sin(f / 9 + i) * 6;
          const y = 118 + i * 17 + Math.sin(f / 6 + i * 2) * 6;
          const shot = 12 + i * 37;
          return (
            <g key={i}>
              <Drone x={x} y={y} f={f + i * 11} />
              <Zap f={f} from={shot} to={shot + 6} x0={x + 8} y0={y + 4} x1={ax - 30 + i * 14} y1={200} c="#ff3b4e" />
              <Boom f={f} at={shot + 6} x={ax - 30 + i * 14} y={198} z={0.5} n={6} seed={i + 3} />
            </g>
          );
        })}
        <Bolt x={ax - 44} y={200} f={f} mood="alert" roll arms="up" />
        {[0, 1, 2].map((i) => {
          const age = (f + i * 4) % 12;
          return <R key={i} x={ax - 20 - age * 5} y={199 - age * 0.4} w={3} h={3} c="#7a3a6a" o={0.7 * (1 - age / 12)} />;
        })}
        <Andy x={ax} y={200} f={f} pose="rungun" expr={f % 40 < 20 ? 'n' : 'c'} />
        <Glow x={ax + 19} y={187} r={8 + (hitNow ? 8 : 0)} c="Y" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const q = foe(i, f);
          const end = foe(i, q.hit);
          return (
            <g key={i}>
              {f >= q.hit - 36 && f < q.hit ? <Drone x={q.x} y={q.y} f={f + i * 5} /> : null}
              <Zap f={f} from={q.hit - 5} to={q.hit} x0={ax + 20} y0={187} x1={end.x} y1={end.y} />
              <Boom f={f} at={q.hit} x={end.x} y={end.y} z={1.1} seed={i} />
              <Sfx f={f} from={q.hit} len={14} t={WORDS[i % 3]} x={end.x - 8} y={end.y - 30} z={1.5} c={i % 2 ? '#7ff3f0' : '#fff27a'} />
            </g>
          );
        })}
      </Cam>
      <Speed f={f} o={0.35} c="#ffb0d0" speed={26} />
      <Flash f={f} at={0} len={10} />
    </>
  );
};

/* 26 — over her shoulder: they come out of the dark */
const Shoulder: Shot = ({f}) => {
  const targets = [0, 1, 2, 3].map((i) => {
    const hit = 10 + i * 20;
    const t = prog(f, hit - 34, hit);
    const side = i % 2 ? 1 : -1;
    return {i, hit, x: 250 + side * lerp(16, 70, t) + Math.sin(f / 7 + i) * 6, y: lerp(108, 138, t), z: lerp(0.7, 2.8, t), live: f >= hit - 34 && f < hit};
  });
  const cur = targets.find((t) => t.live) ?? null;
  const kick = Math.max(0, 1 - ((f + 10) % 20) / 6) * 6;
  return (
    <>
      <Sky sky="battle" h={118} />
      <Stars f={f} yMax={90} n={40} seed={9} />
      <Tile s={scrapHeaps(1, 100, '#4c1b4a', '#7a2f6a')} y={24} scroll={f * 0.6} />
      <DepthFloor f={f} speed={1.3} c={['#2b0f32', '#210a28']} />
      {targets.map((t) => (
        <g key={t.i}>
          {t.live ? <Drone x={t.x} y={t.y} f={f + t.i * 9} z={t.z} /> : null}
          <Zap f={f} from={t.hit - 4} to={t.hit} x0={338} y0={226} x1={250 + (t.i % 2 ? 70 : -70)} y1={138} w={3} />
          <Boom f={f} at={t.hit} x={250 + (t.i % 2 ? 70 : -70)} y={138} z={2.4} seed={t.i} />
        </g>
      ))}
      {cur ? (
        <g opacity={f % 4 < 3 ? 1 : 0.4}>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => {
            const s = 12 * cur.z + 4;
            return <path key={i} d={`M${cur.x + dx * s} ${cur.y + dy * (s - 6)}V${cur.y + dy * s}H${cur.x + dx * (s - 6)}`} fill="none" stroke="#7ff3f0" strokeWidth={2} />;
          })}
        </g>
      ) : null}
      <AndyBack x={112} y={392} f={f} z={7} />
      <path d={`M150 300L${300 + kick} ${236 + kick}L${330 + kick} ${252 + kick}L230 320Z`} fill={INK} />
      <path d={`M158 300L${300 + kick} ${240 + kick}L${324 + kick} ${252 + kick}L228 316Z`} fill={P.jacket} />
      <Blaster x={330 + kick} y={232 + kick} z={3} lit r={-12} />
      <Glow x={372} y={222} r={kick * 9} c="Y" />
    </>
  );
};

/* 27 — two quick close-ups: her war cry, his right hook */
const WarCry: Shot = ({f}) => {
  if (f < 40) {
    const [sx, sy] = shake(f, 2);
    return (
      <Cam z={1 + 0.1 * Math.exp(-f / 4)}>
        <Sky sky="battle" />
        <Speed f={f} n={26} c="#ffd0e0" o={0.55} speed={30} />
        <Portrait x={240 + sx} y={150 + sy} f={f} face="shout" z={2.4} />
        <Glow x={420} y={200} r={50 + (f % 4) * 10} c="Y" o={0.8} />
      </Cam>
    );
  }
  const g = f - 40;
  const fly = prog(g, 6, 24);
  return (
    <Cam z={1 + 0.1 * Math.exp(-g / 4)}>
      <Sky sky={['#061a20', '#0e3a44', '#2f7a7a']} />
      <Focus f={f} cx={290} cy={130} c="#b8fff0" o={0.4} inner={110} />
      <Bolt x={tw(g, 0, 6, 110, 170, easeOut)} y={240} f={f} mood="alert" arms="punch" z={5} />
      <Drone x={lerp(292, 540, fly)} y={lerp(136, -40, fly)} f={f} z={3} r={fly * 500} alive={g < 6} />
      <Boom f={g} at={6} x={286} y={140} z={2} />
      <Sfx f={g} from={6} len={30} t="POW!" x={320} y={66} z={4} />
      <Bubble f={g} from={12} to={40} x={176} y={104} lines={['BOLT SMASH!']} tone="robot" z={1.5} loud />
    </Cam>
  );
};

/* ------------------------------------------------------------- top-down */

const PATH = [[-30, 206], [150, 206], [150, 84], [340, 84], [340, 196], [520, 196]];
const SEG = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));

const along = (s: number) => {
  if (s < 0) {
    return {x: PATH[0][0] + s, y: PATH[0][1], a: 0};
  }
  let d = s;
  for (let i = 0; i < SEG.length; i++) {
    if (d <= SEG[i] || i === SEG.length - 1) {
      const t = d / SEG[i];
      return {
        x: lerp(PATH[i][0], PATH[i + 1][0], t),
        y: lerp(PATH[i][1], PATH[i + 1][1], t),
        a: (Math.atan2(PATH[i + 1][1] - PATH[i][1], PATH[i + 1][0] - PATH[i][0]) * 180) / Math.PI,
      };
    }
    d -= SEG[i];
  }
  return {x: 0, y: 0, a: 0};
};

const nearPath = (x: number, y: number) =>
  Math.min(
    ...SEG.map((_, i) => {
      const [ax, ay] = PATH[i];
      const [bx, by] = PATH[i + 1];
      const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2));
      return Math.hypot(x - lerp(ax, bx, t), y - lerp(ay, by, t));
    }),
  );

const JUNK = Array.from({length: 150}, (_, i) => ({
  x: rnd(i, 1) * 520 - 20,
  y: rnd(i, 2) * 300 - 15,
  w: 10 + rnd(i, 3) * 24,
  h: 9 + rnd(i, 4) * 20,
  c: ['#33414c', '#42352f', '#4c5964', '#2c323e'][i % 4],
})).filter((b) => nearPath(b.x + b.w / 2, b.y + b.h / 2) > 40);

const topAndy = () =>
  memo('topAndy', () => {
    const p = new Pix(18, 18);
    p.rect(2, 7, 14, 6, P.jacket).rect(13, 1, 2, 7, '#aebfdd');
    p.ell(9, 10, 6.5, 6.5, P.hairM).ell(8.5, 9, 5, 4.5, P.hairL).rect(11, 6, 2, 2, P.clip);
    return p.outline();
  });

const topBolt = () =>
  memo('topBolt', () => {
    const p = new Pix(14, 14);
    p.rect(2, 2, 10, 10, '#e0954f').rect(2, 2, 10, 1, '#f6bd84').rect(1, 3, 1, 8, '#2a2f3a').rect(12, 3, 1, 8, '#2a2f3a').rect(6, 6, 2, 2, '#7df9ff');
    return p.outline();
  });

const topDrone = () =>
  memo('topDrone', () => {
    const p = new Pix(18, 18);
    p.ell(9, 9, 7, 7, '#4b5468').ell(8, 8, 5, 5, '#6a7590').ell(9, 9, 3.2, 3.2, '#1a0d12').ell(9, 9, 2, 2, P.red);
    return p.outline('#12101f');
  });

const KILLS = [40, 80, 120];

/* 28 — from above: a maze of scrap, drones on their heels */
const TopDown: Shot = ({f}) => {
  const s = -10 + f * 5;
  const hero = along(s);
  const bolt = along(s - 22);
  const lumi = along(s + 18);
  const drones = [0, 1, 2, 3, 4].map((i) => {
    const q = along(s - 62 - i * 20);
    const dead = i < 3 ? KILLS[i] : 9999;
    return {...q, i, dead, x: q.x + Math.sin(f / 5 + i * 2) * 5, y: q.y + Math.cos(f / 6 + i) * 5};
  });
  const [sx, sy] = shake(f, KILLS.some((k) => f >= k && f < k + 5) ? 2 : 0);
  return (
    <Cam x={clamp(hero.x + 20, 150, 330) + sx} y={clamp(hero.y, 86, 184) + sy} z={1.6}>
      <R x={-60} y={-60} w={W + 120} h={H + 120} c="#151b24" />
      {Array.from({length: 30}, (_, i) => (
        <R key={`v${i}`} x={-60 + i * 20} y={-60} w={1} h={H + 120} c="#1b232e" />
      ))}
      {Array.from({length: 20}, (_, i) => (
        <R key={`h${i}`} x={-60} y={-60 + i * 20} w={W + 120} h={1} c="#1b232e" />
      ))}
      <polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="#232e3b" strokeWidth={52} strokeLinejoin="miter" />
      <polyline points={PATH.map((p) => p.join(',')).join(' ')} fill="none" stroke="#2b3848" strokeWidth={2} strokeDasharray="8 8" />
      {JUNK.map((b, i) => (
        <g key={i}>
          <R x={Math.round(b.x) - 1} y={Math.round(b.y) - 1} w={Math.round(b.w) + 2} h={Math.round(b.h) + 2} c="#0c1016" />
          <R x={Math.round(b.x)} y={Math.round(b.y)} w={Math.round(b.w)} h={Math.round(b.h)} c={b.c} />
          <R x={Math.round(b.x)} y={Math.round(b.y)} w={Math.round(b.w)} h={2} c="#5d6b78" o={0.5} />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => {
        const q = along(s - 14 - i * 9);
        return <R key={i} x={Math.round(q.x) - 2} y={Math.round(q.y) - 2} w={4 - i} h={4 - i} c="#6c7a88" o={0.6 - i * 0.12} />;
      })}
      {drones.map((d) =>
        f < d.dead ? (
          <g key={d.i}>
            <path d="M0 0L70 -26L70 26Z" fill="#ff3b4e" opacity={0.16} transform={`translate(${d.x} ${d.y}) rotate(${d.a})`} />
            <Glow x={d.x} y={d.y} r={16} c="R" o={0.6} />
            <S s={topDrone()} x={d.x} y={d.y} ax={0.5} ay={0.5} r={d.a + 90} />
          </g>
        ) : null,
      )}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const at = 14 + i * 21;
        const from = along(-10 + at * 5 - 70);
        const to = along(-10 + (at + 5) * 5 - 30);
        return (
          <g key={i}>
            <Zap f={f} from={at} to={at + 5} x0={from.x} y0={from.y} x1={to.x + (i % 2 ? 14 : -14)} y1={to.y + (i % 2 ? -12 : 12)} c="#ff3b4e" />
            <Boom f={f} at={at + 5} x={to.x + (i % 2 ? 14 : -14)} y={to.y + (i % 2 ? -12 : 12)} z={0.5} n={6} seed={i} />
          </g>
        );
      })}
      {KILLS.map((k, i) => {
        const from = along(-10 + k * 5);
        const d = along(-10 + k * 5 - 62 - i * 20);
        return (
          <g key={k}>
            <Zap f={f} from={k - 4} to={k} x0={from.x} y0={from.y} x1={d.x} y1={d.y} />
            <Boom f={f} at={k} x={d.x} y={d.y} z={1.1} seed={i + 7} />
            <Sfx f={f} from={k} len={14} t={WORDS[i]} x={d.x} y={d.y - 28} z={1.5} />
          </g>
        );
      })}
      <S s={topBolt()} x={bolt.x} y={bolt.y} ax={0.5} ay={0.5} r={bolt.a + 90} />
      <S s={topAndy()} x={hero.x} y={hero.y} ax={0.5} ay={0.5} r={hero.a + 90} />
      <Glow x={lumi.x} y={lumi.y} r={26} c="Y" o={0.8} />
      <Lumi x={lumi.x} y={lumi.y} f={f} mood="wow" still glow={0} />
    </Cam>
  );
};

/* 29 — dead end at the edge of the world */
const Cliff: Shot = ({f}) => {
  const edge = 318 + Math.max(0, 56 - f) * 8;
  const stopped = f >= 56;
  const jump = prog(f, 124, 160);
  const jumping = f >= 124;
  const ax = stopped ? 276 : 232 + (f / 56) * 44;
  const jx = jump * 96;
  const jy = -52 * jump + 190 * jump * jump;
  return (
    <Cam x={tw(f, 124, 160, 250, 300)} y={166 + 110 * easeIn(prog(f, 132, 160))} z={1.7}>
      <ScrapSet f={f} scroll={1900 + Math.min(f, 56) * 8} tone="battle" eyes={8} ground={false} />
      <CloudFront scroll={f * 1.5} tone="boss" y={236} />
      <CloudFront scroll={f * 2.4 + 200} tone="boss" y={262} />
      <R x={-60} y={300} w={W + 200} h={200} c="#7c2439" />
      <R x={-60} y={200} w={edge + 60} h={220} c="#190821" />
      <R x={-60} y={200} w={edge + 60} h={2} c="#8a2f55" />
      <path d={`M${edge} 200l8 30l-10 28l8 40l-12 60h6z`} fill="#3b1742" />
      {Array.from({length: 11}, (_, i) => (
        <Drone key={i} x={Math.min(-30 - i * 20 + f * 3.4, 196 - i * 15 + Math.sin(f / 7 + i) * 6)} y={100 + ((i * 37) % 80) + Math.sin(f / 6 + i) * 6} f={f + i * 7} />
      ))}
      <Bolt x={ax - 40 + jx} y={200 + jy * 0.96} f={f} mood="alert" roll={!stopped} arms="up" r={jumping ? jump * 200 : 0} />
      <Andy x={ax + jx} y={200 + jy} f={f} pose={jumping ? (jump < 0.35 ? 'jump' : 'fall') : stopped ? 'idle' : 'run'} expr="w" flip={stopped && !jumping && f < 96} />
      <Lumi x={ax + 28 + jx} y={168 + jy * 0.9} f={f} mood="wow" />
      <Dust f={f} at={54} x={ax + 6} y={202} dir={1} n={7} />
      <Bubble f={f} from={60} to={98} x={ax + 4} y={162} lines={['DEAD END!']} dir={-1} loud />
      <Bubble f={f} from={92} to={126} x={ax - 38} y={171} lines={['JUMP!']} tone="robot" dir={-1} loud />
      <ellipse cx={330 + f * 0.6} cy={330} rx={70} ry={14} fill="#1c0812" opacity={0.5 * prog(f, 136, 156)} />
    </Cam>
  );
};

/* 30 — caught by a gentle giant */
const Catch: Shot = ({f}) => {
  if (f < 50) {
    const rise = easeOut(prog(f, 24, 44));
    const caught = f >= 44;
    return (
      <Cam x={240} y={142} z={1.7}>
        <Sky sky="clouds" />
        <Stars f={f} dy={-f * 6} yMax={H} seed={12} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const y = H + 60 - ((f * 11 + i * 70) % (H + 140));
          return <ellipse key={i} cx={40 + ((i * 97) % 420)} cy={y} rx={50 + (i % 3) * 20} ry={16} fill={i % 2 ? '#5868b8' : '#3f4d9a'} opacity={0.8} />;
        })}
        <g transform="rotate(90 240 135)">
          <Speed f={f} n={20} c="#dfe6ff" o={caught ? 0 : 0.5} speed={26} y0={-100} y1={370} />
        </g>
        {caught ? (
          <Riders x={240} y={176 + 10 * Math.sin(prog(f, 44, 50) * Math.PI)} f={f} andy="sad" expr="w" bolt="alert" lumi="wow" />
        ) : (
          <>
            <Riders x={240} y={lerp(340, 176, rise)} f={f} bolt={null} lumi={null} andy={null} />
            <Bolt x={282} y={150 + Math.sin(f / 4) * 6} f={f} mood="alert" arms="up" r={f * 14} />
            <Andy x={232} y={136 + Math.sin(f / 5) * 6} f={f} pose="fall" expr="w" r={Math.sin(f / 4) * 14} />
            <Lumi x={254} y={84} f={f} mood="wow" />
            <Bubble f={f} from={2} to={36} x={238} y={96} lines={['AAAAH!']} loud />
          </>
        )}
        {caught ? [0, 1, 2, 3, 4, 5].map((i) => <Dust key={i} f={f} at={44} x={200 + i * 16} y={196} dir={i % 2 ? 1 : -1} c="#e8f0ff" />) : null}
      </Cam>
    );
  }
  const g = f - 50;
  return (
    <Cam x={240} y={tw(g, 0, 110, 158, 142)} z={tw(g, 0, 110, 1.8, 1.2)}>
      <CloudSet f={f} scroll={g * 2} />
      {[0, 1, 2].map((i) => (
        <R key={i} x={70 - g * 0.2 + i * 9} y={64 + i * 5} w={2} h={2} c="#ff3b4e" o={1 - prog(g, 30, 90)} />
      ))}
      <Riders x={240} y={176} f={f} happy={g > 50} expr={g > 12 ? 'c' : 'w'} bolt={g > 30 ? 'happy' : 'on'} lumi="happy" />
      <Hearts f={g} at={58} x={272} y={166} n={4} life={40} />
      <Bubble f={g} from={10} to={62} x={244} y={134} lines={['WHOA...', 'THANK YOU!']} dir={-1} />
      <Bubble f={g} from={56} to={108} x={274} y={160} lines={['MROOO ♥']} tone="whale" />
      <CloudFront scroll={g * 3} y={246} />
    </Cam>
  );
};

const PEAK_PAL = {night: ['#1c2360', '#8f9ce0', '#2c3684'], boss: ['#1a0a16', '#5c1a32', '#2c1022'], ash: ['#1a1a2c', '#56566e', '#262638']};

const Peak: FC<{x: number; lit?: number; dark?: boolean; ash?: boolean}> = ({x, lit = 0, dark, ash}) => {
  const [rock, snow, face] = PEAK_PAL[ash ? 'ash' : dark ? 'boss' : 'night'];
  return (
  <g>
    <path d={`M${x - 104} 250L${x - 40} 122L${x - 12} 96L${x} 70L${x + 16} 100L${x + 44} 128L${x + 104} 250Z`} fill={rock} />
    <path d={`M${x - 12} 96L${x} 70L${x + 16} 100L${x + 6} 94L${x} 106L${x - 6} 92Z`} fill={snow} />
    <path d={`M${x - 40} 122L${x - 12} 96L${x - 22} 128Z`} fill={face} />
    <Gate x={x} y={72} lit={lit} z={0.36} />
  </g>
  );
};

/* 31 — the Star Gate comes into sight */
const GateInSight: Shot = ({f}) => {
  const mx = lerp(580, 384, easeOut(prog(f, 8, 120)));
  return (
    <Cam x={tw(f, 0, 160, 230, 252)} y={142} z={1.25}>
      <CloudSet f={f} scroll={220 + f * 2.4} />
      <R x={mx - 1} y={-20} w={2} h={74} c="#7ff3f0" o={0.3 + 0.2 * Math.sin(f / 6)} />
      <Peak x={mx} />
      <Glow x={mx} y={56} r={18 + Math.sin(f / 5) * 5} c="C" />
      {[0, 1].map((i) => {
        const t = prog(f, 30 + i * 70, 54 + i * 70);
        return t > 0 && t < 1 ? <R key={i} x={lerp(420, 300, t) - i * 160} y={lerp(10, 60, t)} w={10} h={1} c="#ffffff" /> : null;
      })}
      <Riders x={188 + Math.sin(f / 16) * 6} y={158 + Math.sin(f / 13) * 5} f={f} happy expr="c" bolt="happy" lumi={f > 20 ? 'wow' : 'happy'} />
      <CloudFront scroll={f * 4} y={236} />
      <Bubble f={f} from={24} to={78} x={216} y={116} lines={['▲ !']} tone="star" />
      <Bubble f={f} from={72} to={154} x={190} y={112} lines={['THERE!', 'THE STAR GATE!']} dir={-1} />
    </Cam>
  );
};

/* 32 — and something stands in the way */
const WardenRises: Shot = ({f}) => {
  const rise = easeOut(prog(f, 30, 124));
  const angry = f >= 40;
  const [sx, sy] = shake(f, f > 26 && f < 124 ? 2 : 0);
  const eye = f < 112 ? 0 : f < 118 ? 1 : 2;
  return (
    <>
      <Cam x={240 + sx} y={tw(f, 30, 124, 150, 124) + sy} z={1}>
        <CloudSet f={f} scroll={600 + f * 0.6} tone={angry ? 'boss' : 'clouds'} />
        <Peak x={384} dark={angry} />
        <Warden x={292} y={lerp(470, 196, rise)} z={1.5} eye={eye} />
        {eye > 0 ? <Glow x={292} y={lerp(470, 196, rise) - 103} r={eye * 22} c="R" /> : null}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <Dust key={i} f={f} at={30 + i * 9} x={210 + ((i * 53) % 170)} y={236} dir={i % 2 ? 1 : -1} c={angry ? '#c44d5f' : '#a9b2ef'} n={6} />
        ))}
        <CloudFront scroll={f * 2} tone={angry ? 'boss' : 'clouds'} y={228} />
        <Riders x={94 - rise * 14} y={196 + Math.sin(f / 9) * 3} f={f} z={0.8} expr="w" bolt="alert" lumi="wow" />
        <Bubble f={f} from={6} to={40} x={112} y={170} lines={['MROO?!']} tone="whale" />
        <Bubble f={f} from={124} to={159} x={236} y={80} lines={['NO ONE', 'PASSES.']} tone="boss" dir={-1} z={1.5} />
      </Cam>
      <Flash f={f} at={40} len={10} c="#ff3b4e" o={0.7} />
      <Flash f={f} at={112} len={10} c="#ff3b4e" o={0.8} />
      <Bars f={f} a={30} b={200} />
    </>
  );
};

/* 33 — the music peaks again: the Warden's beam */
const MegaLaser: Shot = ({f}) => {
  const sweep = prog(f, 12, 52);
  const firing = f >= 12 && f < 52;
  const ex = lerp(-20, 250, sweep);
  const ey = lerp(196, 236, sweep);
  const hit = f >= 44;
  const tumble = Math.max(0, f - 44);
  const ny = 172 - 74 * Math.sin(Math.PI * prog(f, 10, 44)) + tumble * 1.4;
  const [sx, sy] = shake(f, firing ? 3 : hit ? 2 : 0);
  return (
    <>
      <Cam x={240 + sx} y={130 + sy} z={1}>
        <CloudSet f={f} scroll={700 + f * 0.6} tone="boss" />
        <Peak x={384} dark />
        <Warden x={330} y={196} z={1.5} eye={2} />
        <Glow x={330} y={93} r={f < 12 ? 10 + f * 4 : firing ? 56 : 24} c="R" />
        {firing ? <Beam f={f} x0={330} y0={93} x1={ex} y1={ey} w={13} /> : null}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const at = 16 + i * 6;
          const u = prog(at, 12, 52);
          return <Boom key={i} f={f} at={at} x={lerp(-20, 250, u)} y={lerp(196, 236, u)} z={1.3} seed={i} />;
        })}
        <CloudFront scroll={f * 2} tone="boss" y={228} />
        <Riders x={122 + tumble * 0.6} y={ny} f={f} r={hit ? tumble * 9 : -Math.sin(Math.PI * prog(f, 10, 44)) * 24} expr="w" bolt="alert" lumi="wow" />
        {hit ? <Smoke x={122 + tumble * 0.6} y={ny - 10} f={f} n={4} /> : null}
      </Cam>
      <Sfx f={f} from={13} len={30} t="ZZRAAAK!" x={150} y={56} z={3} c="#ff7b84" />
      <R x={0} y={0} w={W} h={H} c="#ff2848" o={hit ? 0.2 : 0} />
      <Flash f={f} at={44} len={10} />
      <Bars f={f} a={-20} b={999} />
    </>
  );
};

/* 34 — the music drops out: one breath */
const NotToday: Shot = ({f}) => (
  <>
    <Sky sky="boss" />
    <g transform="rotate(-70 240 135)">
      <Speed f={f} n={22} c="#ffb0b8" o={0.4} speed={16} y0={-120} y1={390} />
    </g>
    {[0, 1, 2, 3].map((i) => (
      <R key={i} x={70 + i * 9 - ((f * 5 + i * 17) % 50)} y={40 + i * 13 - ((f * 5 + i * 17) % 50)} w={3} h={22} c={i % 2 ? P.hairP : P.hairM} o={0.8} />
    ))}
    <Portrait x={172} y={154} f={f} face={f < 8 ? 'sad' : 'det'} z={2.3} r={-4} />
    <Lumi x={352} y={156} f={f} mood={f < 40 ? 'wow' : 'ok'} z={3} />
    <Bubble f={f} from={8} to={74} x={274} y={100} lines={['NOT', 'TODAY!']} loud z={1.7} />
    <R x={0} y={0} w={W} h={H} c="#ffffff" o={easeIn(prog(f, 64, 80))} />
  </>
);

export const ACT3: Cue[] = [
  [2, RunGun],
  [1, Shoulder],
  [1, WarCry],
  [2, TopDown],
  [2, Cliff],
  [2, Catch],
  [2, GateInSight],
  [2, WardenRises],
  [1, MegaLaser],
  [1, NotToday],
];

export {Peak};
