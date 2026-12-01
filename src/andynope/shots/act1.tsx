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
  clamp,
  easeIn,
  easeOut,
  lerp,
  linear,
  prog,
  rnd,
  shake,
  textWidth,
  tw,
  type Cue,
  type Shot,
} from '../engine';
import {CitySet} from '../sets';
import {Andy, Bike, Lumi, Portrait} from '../sprites';
import {Dust, Fade, Focus, Ground, Moon, Panel, Sky, Smoke, Sparkle, Speed, Stars, dunes, skyline} from '../world';

/* 01 — a star falls over the sleeping city */
const Title: Shot = ({f}) => {
  const tilt = tw(f, 0, 160, 0, 30);
  const t = prog(f, 34, 74);
  const title = 'A LITTLE JOURNEY';
  const shown = clamp(Math.floor((f - 80) / 3), 0, title.length);
  const x0 = Math.round(W / 2 - (textWidth(title) * 3) / 2);
  const out = 1 - prog(f, 146, 160);
  return (
    <>
      <Sky sky="deep" />
      <Stars f={f} n={170} dy={-tilt} yMax={H} />
      <g transform={`translate(0 ${44 - tilt})`}>
        {f >= 34 && f < 74 ? (
          <g>
            {Array.from({length: 12}, (_, i) => {
              const u = Math.max(0, t - i * 0.022);
              return (
                <rect
                  key={i}
                  x={Math.round(lerp(60, 318, u))}
                  y={Math.round(lerp(-60, 196, easeIn(u)))}
                  width={i ? 2 : 4}
                  height={i ? 2 : 4}
                  fill={i < 4 ? '#ffffff' : '#ffe98a'}
                  opacity={1 - i / 12}
                />
              );
            })}
            <Glow x={lerp(60, 318, t)} y={lerp(-60, 196, easeIn(t))} r={16} c="W" />
          </g>
        ) : null}
        {f >= 74 ? <Glow x={318} y={198} r={14 + 50 * (1 - prog(f, 74, 104)) + Math.sin(f / 5) * 3} c="Y" /> : null}
        <Tile s={skyline(1, 96, '#262a68', '#5a76dc')} y={188} scroll={f * 0.06} />
        <Tile s={skyline(2, 76, '#15153c', '#7fe9ff', 0.3)} y={212} scroll={f * 0.12} />
      </g>
      <T t="A N D Y N O P E" x={W / 2} y={62} c="#7ff3f0" al="c" o={prog(f, 66, 84) * out} />
      <T t={title.slice(0, shown)} x={x0} y={78} z={3} c="#fff6d8" sh={INK} o={out} />
      {shown > 0 && shown < title.length ? <Sparkle x={x0 + (textWidth(title.slice(0, shown)) + 2) * 3} y={88} f={f} c="#ffe98a" z={2} /> : null}
      {f > 130 ? <Sparkle x={x0 + textWidth(title) * 3 + 10} y={74} f={f} c="#ffe98a" /> : null}
      <Fade f={f} a={0} b={34} />
    </>
  );
};

const WINDOW = 'M150 28H430L462 62V150L430 186H150Z';

/* 02 — AndyNope's room: the tablet picks up a signal */
const Room: Shot = ({f}) => {
  const ring = (f % 40) / 40;
  const up = f > 96;
  return (
    <Cam x={tw(f, 0, 160, 240, 214)} y={tw(f, 0, 160, 135, 142)} z={tw(f, 0, 160, 1, 1.2)}>
      <CitySet f={f} ground={false} scroll={30} />
      <Glow x={330} y={170} r={11 + Math.sin(f / 4) * 4} c="Y" />
      <circle cx={330} cy={170} r={ring * 34} fill="none" stroke="#ffe98a" strokeWidth={1.5} opacity={1 - ring} />
      <path fillRule="evenodd" fill="#191e3c" d={`M-60 -60H540V330H-60Z ${WINDOW}`} />
      <path fill="none" stroke="#39447a" strokeWidth={4} d={WINDOW} />
      <path fill="none" stroke="#5c6aa8" strokeWidth={1} d={WINDOW} />
      <R x={150} y={190} w={280} h={2} c="#7fe9ff" o={0.5} />
      <R x={-60} y={214} w={600} h={120} c="#242a50" />
      <R x={-60} y={214} w={600} h={2} c="#3d4880" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <R key={i} x={-20 + i * 96} y={216} w={1} h={60} c="#1b2044" />
      ))}
      <R x={16} y={84} w={96} h={4} c="#2f3868" />
      <R x={26} y={66} w={10} h={18} c="#5f7447" />
      <R x={44} y={60} w={14} h={24} c="#8a7850" />
      <R x={64} y={70} w={8} h={14} c="#7de0ea" />
      <Glow x={146} y={196} r={18 + (f % 20 < 10 ? 5 : 0)} c="C" o={0.8} />
      <Andy x={118} y={238} f={f} pose="tablet" z={3} expr={up ? 'w' : 'n'} />
      <Bubble f={f} from={40} to={92} x={152} y={186} lines={['BEEP! BEEP!']} tone="robot" />
      <Bubble f={f} from={100} to={158} x={134} y={128} lines={['HM? A SIGNAL...']} />
    </Cam>
  );
};

/* 03 — she can hardly believe it */
const Gasp: Shot = ({f}) => (
  <Cam z={1 + 0.1 * Math.exp(-f / 5)}>
    <Sky sky={['#1b1d52', '#3a3f96', '#7fa6e8']} />
    <Focus f={f} cx={165} cy={135} c="#dbe6ff" o={0.45} inner={130} />
    <Portrait x={tw(f, 0, 10, 80, 165, easeOut)} y={152} f={f} face="wow" z={2.2} />
    <Sparkle x={300} y={50} f={f} c="#ffe98a" z={2} />
    <Bubble f={f} from={8} to={78} x={266} y={104} lines={['A FALLEN', 'STAR?!']} loud z={1.6} />
  </Cam>
);

/* 04 — the tablet locks on to the signal */
const TabletUI: Shot = ({f}) => {
  const type = (s: string, from: number) => s.slice(0, clamp(Math.floor((f - from) * 1.2), 0, s.length));
  const tap = f >= 46;
  const fx = tw(f, 26, 46, 520, 318, easeOut) + tw(f, 54, 70, 0, 220, easeIn);
  const fy = tw(f, 26, 46, 320, 158, easeOut) + tw(f, 54, 70, 0, 160, easeIn);
  return (
    <>
      <R x={0} y={0} w={W} h={H} c="#061426" />
      {Array.from({length: 21}, (_, i) => (
        <R key={`v${i}`} x={i * 24} y={0} w={1} h={H} c="#0e2a44" />
      ))}
      {Array.from({length: 12}, (_, i) => (
        <R key={`h${i}`} x={0} y={i * 24 + 3} w={W} h={1} c="#0e2a44" />
      ))}
      {[0, 1, 2, 3].map((k) => {
        const r = (f * 1.6 + k * 30) % 120;
        return <circle key={k} cx={310} cy={140} r={r} fill="none" stroke="#3fd0e0" strokeWidth={1.5} opacity={1 - r / 120} />;
      })}
      <line x1={310} y1={140} x2={310 + Math.cos(f / 6) * 120} y2={140 + Math.sin(f / 6) * 120} stroke="#3fd0e0" strokeWidth={2} opacity={0.7} />
      <R x={190} y={140} w={240} h={1} c="#1f6a80" />
      <R x={310} y={20} w={1} h={240} c="#1f6a80" />
      <Glow x={310} y={140} r={26 + Math.sin(f / 3) * 6} c="Y" />
      <T t="★" x={310} y={130} z={3} al="c" c={f % 10 < 5 ? '#ffe37a' : '#fff7cf'} />
      {tap ? <circle cx={310} cy={140} r={(f - 46) * 4} fill="none" stroke="#ffe98a" strokeWidth={2} opacity={1 - prog(f, 46, 70)} /> : null}
      <T t={type('SIGNAL FOUND', 2)} x={22} y={40} z={2} c={f % 16 < 11 ? '#7ff3f0' : '#3fa7b8'} />
      <T t={type('TYPE: STAR', 14)} x={22} y={76} c="#9fd8e8" />
      <T t={type('STATUS: FALLEN', 24)} x={22} y={90} c="#ff9aa8" />
      <T t={type('DISTANCE: 2 KM', 34)} x={22} y={104} c="#9fd8e8" />
      {tap ? <T t={f % 12 < 8 ? 'TRACKING...' : 'TRACKING'} x={22} y={132} z={2} c="#ffe37a" /> : null}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const h = 6 + Math.round(Math.abs(Math.sin(f / 5 + i * 1.3)) * 30);
        return <R key={i} x={24 + i * 12} y={220 - h} w={8} h={h} c={i % 2 ? '#3fd0e0' : '#1f8aa0'} />;
      })}
      <R x={22} y={222} w={96} h={1} c="#3fd0e0" />
      {/* her finger taps the star */}
      <g transform={`translate(${fx} ${fy})`}>
        <path d="M2 -2h14v2h2v2h2v140h-22v-140h2v-2h2z" fill={INK} />
        <path d="M4 0h10v2h2v2h2v136h-18v-136h2v-2h2z" fill="#d2eaf8" />
        <R x={5} y={3} w={8} h={7} c="#eef8ff" />
        <R x={14} y={6} w={4} h={132} c="#a8cbe6" />
      </g>
      <R x={0} y={(f * 5) % H} w={W} h={2} c="#ffffff" o={0.06} />
      <path fill="none" stroke="#2c4a6e" strokeWidth={10} d={`M0 0H${W}V${H}H0Z`} />
    </>
  );
};

/* 05 — at the crater */
const Crater: Shot = ({f}) => {
  const ax = tw(f, 0, 96, -12, 262, linear);
  const walking = f < 96;
  return (
    <Cam x={tw(f, 0, 160, 230, 312)} y={tw(f, 0, 160, 158, 176)} z={tw(f, 0, 160, 1.35, 2)}>
      <Sky sky="night" />
      <Stars f={f} />
      <Moon x={96} y={52} z={0.8} />
      <Tile s={skyline(1, 96, '#262a68', '#5a76dc')} y={112} scroll={210} o={0.55} />
      <Tile s={dunes(2, 56, '#1d1a46')} y={158} scroll={0} />
      <Ground c="#14122e" c2="#27245c" edge="#3c3880" />
      <ellipse cx={350} cy={206} rx={52} ry={9} fill="#0a0920" />
      <ellipse cx={350} cy={208} rx={40} ry={5} fill="#06051a" />
      {[[296, 203, 6], [404, 204, 5], [318, 198, 3], [388, 199, 4], [426, 207, 3]].map(([x, y, s], i) => (
        <R key={i} x={x} y={y} w={s} h={Math.ceil(s / 2)} c="#3c3880" />
      ))}
      <Smoke x={326} y={200} f={f} c="#4a4670" n={4} />
      <Smoke x={376} y={202} f={f + 11} c="#4a4670" n={4} />
      <Lumi x={350 + (f % 4 < 2 ? 0 : 1)} y={196} f={f} mood={f > 110 ? 'wow' : 'sad'} glow={0.6} />
      <Andy x={ax} y={202} f={f} pose={walking ? 'walk' : 'idle'} expr={walking ? 'n' : 'w'} />
      <Bubble f={f} from={44} to={98} x={356} y={184} lines={['...']} tone="star" />
      <Bubble f={f} from={102} to={158} x={270} y={168} lines={['HEY, LITTLE ONE.']} dir={-1} />
    </Cam>
  );
};

/* 06 — the star only wants one thing */
const Meet: Shot = ({f}) => {
  if (f < 80) {
    const mood = f < 22 ? 'sad' : f < 56 ? 'wow' : 'ok';
    return (
      <Cam x={tw(f, 0, 80, 200, 240)} z={tw(f, 0, 80, 1.3, 1)}>
        <Sky sky={['#0b0a20', '#1a1846', '#3a2f78']} />
        <Tile s={dunes(4, 70, '#100e2c')} y={200} scroll={40} />
        <Glow x={150} y={150} r={95} c="Y" o={0.45} />
        <Lumi x={150} y={152} f={f} mood={mood} z={6} />
        <Bubble f={f} from={24} to={80} x={206} y={112} lines={['★ → ▲ → ⌂ ?']} tone="star" z={2} />
      </Cam>
    );
  }
  const g = f - 80;
  const hop = g > 44 ? Math.abs(Math.sin((g - 44) / 5)) * 14 : 0;
  return (
    <>
      <Sky sky={['#141240', '#2d2a70', '#6a58b0']} />
      {Array.from({length: 14}, (_, i) => (
        <Sparkle key={i} x={rnd(i, 1) * W} y={rnd(i, 2) * H} f={f + i * 5} c="#b9a8ff" />
      ))}
      <Lumi x={120} y={156 - hop} f={f} mood={g > 44 ? 'happy' : 'ok'} z={4} />
      <Portrait x={346} y={150} f={f} face={g > 50 ? 'happy' : 'soft'} z={2} flip />
      <Bubble f={g} from={4} to={78} x={252} y={196} lines={['YOU WANT TO', 'GO HOME?']} dir={-1} below z={1.5} />
      <Bubble f={g} from={46} to={80} x={150} y={112} lines={['♥ ♥ ♥']} tone="star" z={1.5} />
    </>
  );
};

const ROUTE = [[58, 196], [112, 184], [164, 190], [212, 172], [258, 152], [300, 138], [340, 112], [380, 92], [414, 68], [424, 48]];

/* 07 — the plan: all the way to the Star Gate */
const MapShot: Shot = ({f}) => {
  const dots: number[][] = [];
  for (let i = 0; i + 1 < ROUTE.length; i++) {
    const [ax, ay] = ROUTE[i];
    const [bx, by] = ROUTE[i + 1];
    const n = Math.round(Math.hypot(bx - ax, by - ay) / 6);
    for (let k = 0; k < n; k++) {
      dots.push([lerp(ax, bx, k / n), lerp(ay, by, k / n)]);
    }
  }
  const shown = Math.floor(prog(f, 12, 112) * dots.length);
  const head = dots[Math.min(dots.length - 1, shown)];
  return (
    <>
      <Cam x={tw(f, 0, 160, 206, 268)} y={tw(f, 0, 160, 148, 124)} z={1.18}>
      <R x={-40} y={-40} w={W + 80} h={H + 80} c="#0a1830" />
      {Array.from({length: 24}, (_, i) => (
        <R key={`v${i}`} x={-40 + i * 24} y={-40} w={1} h={H + 80} c="#102646" />
      ))}
      {Array.from({length: 15}, (_, i) => (
        <R key={`h${i}`} x={-40} y={-40 + i * 24} w={W + 80} h={1} c="#102646" />
      ))}
      {/* city */}
      {[0, 1, 2, 3, 4].map((i) => (
        <R key={i} x={36 + i * 9} y={196 - [14, 22, 10, 18, 12][i]} w={7} h={[14, 22, 10, 18, 12][i]} c="#3f6fd0" />
      ))}
      <T t="CITY" x={58} y={204} al="c" c="#7fa8ff" />
      {/* dunes */}
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${110 + i * 22} ${206 - i * 4}q8 -8 16 0`} fill="none" stroke="#b79a5a" strokeWidth={1.5} />
      ))}
      <T t="DUNES" x={140} y={214} al="c" c="#d8bc78" />
      {/* canyon */}
      <path d="M204 150l8 14l-6 12l10 16l-5 14l8 18" fill="none" stroke="#04101e" strokeWidth={6} />
      <path d="M204 150l8 14l-6 12l10 16l-5 14l8 18" fill="none" stroke="#2a5a8a" strokeWidth={1} />
      {/* scrapyard */}
      {[[250, 172], [274, 164], [296, 158]].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={6} fill="none" stroke="#6f8a96" strokeWidth={3} strokeDasharray="3 2" />
          <R x={x - 1} y={y - 1} w={2} h={2} c="#6f8a96" />
        </g>
      ))}
      <T t="SCRAPYARD" x={276} y={182} al="c" c="#8fb0bc" />
      {/* cloud sea */}
      {[[326, 124], [352, 112], [372, 122]].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={13} ry={5} fill="#8a96e0" />
          <ellipse cx={x - 3} cy={y - 3} rx={7} ry={4} fill="#b4bcf4" />
        </g>
      ))}
      <T t="CLOUD SEA" x={350} y={132} al="c" c="#b4bcf4" />
      {/* the mountain and its gate */}
      <path d="M380 92L424 30L466 92Z" fill="#4c5a9c" />
      <path d="M412 46L424 30L436 46L428 42L424 50L418 42Z" fill="#e8f0ff" />
      <circle cx={424} cy={26} r={7} fill="none" stroke="#7ff3f0" strokeWidth={2.5} />
      <Glow x={424} y={26} r={14 + Math.sin(f / 4) * 4} c="C" />
      <T t="STAR GATE" x={424} y={98} al="c" c="#7ff3f0" />
      {dots.slice(0, shown).map(([x, y], i) => (
        <R key={i} x={Math.round(x) - 1} y={Math.round(y) - 1} w={2} h={2} c={i % 2 ? '#ffe37a' : '#fff7cf'} />
      ))}
      <Lumi x={head[0]} y={head[1] - 2} f={f} mood="happy" />
      {/* deadline */}
      <g opacity={prog(f, 96, 106)}>
        <circle cx={84} cy={52} r={8} fill="#f6efd9" />
        <circle cx={88} cy={49} r={7} fill="#0a1830" />
        <T t="→" x={98} y={48} c="#ffffff" />
        <circle cx={120} cy={52} r={7} fill="#ffc857" />
        <T t="BEFORE SUNRISE!" x={134} y={48} c={f % 14 < 9 ? '#ffc857' : '#ff9a5a'} />
      </g>
      </Cam>
      <Bubble f={f} from={60} to={156} x={26} y={262} lines={['THE STAR GATE?', "LET'S TAKE YOU HOME!"]} z={1.3} />
    </>
  );
};

/* 08 — getting ready */
const GearUp: Shot = ({f}) => {
  const slide = (from: number) => 300 * (1 - backOut(prog(f, from, from + 10)));
  return (
    <>
      <R x={0} y={0} w={W} h={H} c="#12122e" />
      {Array.from({length: 14}, (_, i) => (
        <path key={i} d={`M${i * 60 - 200 + ((f * 3) % 60)} ${H}l160 ${-H}h20l-160 ${H}z`} fill="#1b1b44" />
      ))}
      <g transform={`translate(0 ${slide(0)})`}>
        <Panel x={22} y={34} w={136} h={200} bg="#2c3460" r={-2}>
          <Andy x={112 + (f < 14 ? (f % 2) * 2 : 0)} y={164} f={0} pose="idle" z={7} />
          <Sfx f={f} from={5} len={40} t="ZIP!" x={66} y={28} />
        </Panel>
      </g>
      <g transform={`translate(0 ${slide(20)})`}>
        <Panel x={172} y={34} w={136} h={200} bg="#3a2f5e" r={1}>
          <R x={0} y={150} w={136} h={50} c="#221a3e" />
          <Andy x={74} y={152 + (f > 24 && f < 28 ? 3 : 0)} f={f < 26 ? f : 0} pose={f < 26 ? 'walk' : 'idle'} z={12} />
          <Dust f={f} at={26} x={30} y={152} />
          <Dust f={f} at={26} x={110} y={152} dir={1} />
          <Sfx f={f} from={26} len={40} t="STOMP!" x={68} y={30} />
        </Panel>
      </g>
      <g transform={`translate(0 ${slide(40)})`}>
        <Panel x={322} y={34} w={136} h={200} bg="#1f3a5c" r={-1}>
          <R x={0} y={118} w={136} h={90} c="#33455f" />
          <R x={30} y={132} w={76} h={3} c="#52709a" />
          <Lumi x={68} y={tw(f, 44, 58, 40, 122, easeIn) - (f > 58 ? Math.abs(Math.sin((f - 58) / 4)) * 10 : 0)} f={f} mood="happy" z={4} />
          <R x={30} y={135} w={76} h={70} c="#2a3a52" />
          <Sfx f={f} from={46} len={34} t="HOP!" x={68} y={24} />
        </Panel>
      </g>
    </>
  );
};

/* 08b — the hoverbike */
const Garage: Shot = ({f}) => {
  const open = prog(f, 0, 44);
  const lit = f >= 50;
  const ax = tw(f, 0, 58, 40, 222, linear);
  const mounted = f >= 70;
  return (
    <Cam x={tw(f, 0, 80, 240, 250)} y={150} z={tw(f, 0, 80, 1.15, 1.3)}>
      <CitySet f={f} scroll={120} />
      <R x={-40} y={-40} w={160} h={H + 80} c="#0c0e22" />
      <R x={360} y={-40} w={160} h={H + 80} c="#0c0e22" />
      <R x={120} y={-40} w={240} h={98} c="#0c0e22" />
      <R x={120} y={58} w={240} h={Math.round(152 * (1 - easeOut(open)))} c="#1a2040" />
      {Array.from({length: 12}, (_, i) =>
        58 + i * 13 < 58 + 152 * (1 - easeOut(open)) ? <R key={i} x={120} y={58 + i * 13} w={240} h={1} c="#2b3360" /> : null,
      )}
      <R x={-40} y={210} w={W + 80} h={100} c="#14183a" />
      <path d="M120 210H360L440 290H40Z" fill="#7fe9ff" opacity={0.1 * open} />
      <R x={116} y={56} w={4} h={156} c="#39447a" />
      <R x={360} y={56} w={4} h={156} c="#39447a" />
      {lit ? <Glow x={298} y={206} r={36} c="W" o={0.8} /> : null}
      <Bike x={248} y={228} f={f} z={2} rider={mounted} thrust={lit ? 0.4 : 0} />
      {!mounted ? (
        <Andy x={ax} y={230 - (f > 58 ? Math.sin(prog(f, 58, 70) * Math.PI) * 26 : 0)} f={f} pose={f < 58 ? 'walk' : 'jump'} z={2} />
      ) : null}
      <Lumi x={(mounted ? 262 : ax - 26) + 0} y={mounted ? 176 : 186} f={f} mood="happy" />
      <Sfx f={f} from={50} len={26} t="CLICK!" x={300} y={160} c="#7ff3f0" z={1.5} />
    </Cam>
  );
};

/* 09 — the engine charges with the riser in the music */
const Charge: Shot = ({f}) => {
  const t = prog(f, 0, 80);
  const [sx, sy] = shake(f, t * 2.5);
  const n = Math.min(8, Math.floor(t * 9));
  return (
    <>
      <Cam x={228 + sx} y={186 + sy} z={lerp(1.6, 2.7, easeIn(t))}>
        <CitySet f={f} scroll={160} />
        {Array.from({length: 14}, (_, i) => {
          const age = (f * 1.4 + i * 9) % 22;
          const a = rnd(i, 3) * Math.PI * 2;
          const r = (1 - age / 22) * (30 + rnd(i, 4) * 30);
          return <R key={i} x={Math.round(212 + Math.cos(a) * r)} y={Math.round(191 + Math.sin(a) * r * 0.6)} w={2} h={2} c={i % 2 ? '#7ff3f0' : '#ffffff'} />;
        })}
        <Glow x={212} y={191} r={8 + t * 30} c="C" />
        <Bike x={240} y={202} f={f} thrust={0.2 + t * 0.6} />
        <Lumi x={263} y={176} f={f} mood="wow" />
      </Cam>
      <T t="POWER" x={W / 2} y={228} al="c" c="#7ff3f0" sh={INK} />
      <T t={'■'.repeat(n) + '□'.repeat(8 - n)} x={W / 2} y={240} al="c" z={2} c={n >= 8 && f % 4 < 2 ? '#ffffff' : '#7ff3f0'} sh={INK} />
      <R x={0} y={0} w={W} h={H} c="#ffffff" o={0.45 * easeIn(prog(f, 56, 80))} />
    </>
  );
};

/* 10 — the music holds its breath */
const HoldOn: Shot = ({f}) => (
  <>
    <Sky sky={['#0c0b2c', '#28227a', '#6a48c0']} />
    <Speed f={f} n={16} speed={7} o={0.3} c="#b9a8ff" />
    <Portrait x={176} y={152} f={f} face={f < 44 ? 'det' : 'happy'} z={2.2} />
    <Lumi x={352} y={160} f={f} mood={f < 44 ? 'wow' : 'happy'} z={3} />
    <Bubble f={f} from={4} to={78} x={276} y={100} lines={['HOLD ON', 'TIGHT!']} loud z={1.6} />
    <Bubble f={f} from={46} to={80} x={362} y={128} lines={['!']} tone="star" z={2} />
    <R x={0} y={0} w={W} h={H} c="#ffffff" o={easeIn(prog(f, 68, 80))} />
  </>
);

export const ACT1: Cue[] = [
  [2, Title],
  [2, Room],
  [1, Gasp],
  [1, TabletUI],
  [2, Crater],
  [2, Meet],
  [2, MapShot],
  [1, GearUp],
  [1, Garage],
  [1, Charge],
  [1, HoldOn],
];
