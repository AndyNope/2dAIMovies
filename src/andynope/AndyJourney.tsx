import type {FC, ReactNode} from 'react';
import {AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';

export const JOURNEY_FPS = 24;
export const JOURNEY_DURATION = Math.ceil(258.66449 * JOURNEY_FPS);

const W = 1280;
const H = 720;
const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * clamp(t);
const smooth = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
const move = (time: number, from: number, to: number) => smooth((time - from) / (to - from));

type Chapter = {
  start: number;
  end: number;
  label: string;
  title: string;
  subtitle: string;
  sky: [string, string];
  ground: string;
  mountain: string;
};

const chapters: Chapter[] = [
  {start: 0, end: 27, label: '01 / DER AUFBRUCH', title: 'A LITTLE JOURNEY', subtitle: 'Eine kleine Reise zu einem grossen Stern', sky: ['#141d43', '#845e94'], ground: '#282e51', mountain: '#343659'},
  {start: 27, end: 60, label: '02 / NEUE WELTEN', title: 'HINTER DEM HORIZONT', subtitle: 'Jeder Weg beginnt mit einem ersten Schritt', sky: ['#273b69', '#e89a9f'], ground: '#45354f', mountain: '#665379'},
  {start: 60, end: 93, label: '03 / DER ABGRUND', title: 'EIN SPRUNG INS UNGEWISSE', subtitle: 'Manchmal endet der Weg. Der Mut nicht.', sky: ['#28335d', '#a36e91'], ground: '#34304c', mountain: '#575071'},
  {start: 93, end: 124, label: '04 / DER STURM', title: 'DURCH DIE NACHT', subtitle: 'Auch Sterne verschwinden manchmal hinter Wolken', sky: ['#101a37', '#45476b'], ground: '#202b45', mountain: '#34445c'},
  {start: 124, end: 160, label: '05 / DIE WÄCHTER', title: 'KEIN WEG ZURÜCK', subtitle: 'Ein bisschen Mut. Ein bisschen Sternenstaub.', sky: ['#171c3a', '#925b75'], ground: '#322d46', mountain: '#4d405d'},
  {start: 160, end: 185, label: '06 / DIE FLUCHT', title: 'IM LETZTEN MOMENT', subtitle: 'Weiter, Andy. Nur noch ein kleines Stück.', sky: ['#151c38', '#735675'], ground: '#2a2a46', mountain: '#46405d'},
  {start: 185, end: 222, label: '07 / DAS SIGNAL', title: 'LICHT IN DER FERNE', subtitle: 'Nach jedem Sturm wartet ein neuer Anfang', sky: ['#263d63', '#b490ad'], ground: '#34445a', mountain: '#637189'},
  {start: 222, end: 258.66449, label: '08 / ANGEKOMMEN', title: 'DU HAST ES GESCHAFFT', subtitle: 'Manchmal ist das Ziel nur der Anfang.', sky: ['#273d6d', '#f4b39b'], ground: '#414760', mountain: '#796e87'},
];

const stars = Array.from({length: 80}, (_, i) => ({
  x: (i * 197 + 31) % W,
  y: (i * 97 + (i % 7) * 23 + 15) % 400,
  size: i % 11 === 0 ? 4 : i % 3 === 0 ? 3 : 2,
  phase: i * 0.67,
}));

const Rect: FC<{x: number; y: number; w: number; h: number; fill: string; opacity?: number}> = ({x, y, w, h, fill, opacity}) => (
  <rect x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />
);

const Star: FC<{x: number; y: number; size?: number; color?: string; opacity?: number}> = ({x, y, size = 8, color = '#fff2ca', opacity = 1}) => (
  <g transform={`translate(${x} ${y})`} fill={color} opacity={opacity}>
    <rect x={-size / 5} y={-size} width={size * 0.4} height={size * 2} />
    <rect x={-size} y={-size / 5} width={size * 2} height={size * 0.4} />
  </g>
);

const Hero: FC<{x: number; y: number; scale?: number; time: number; action?: 'walk' | 'idle' | 'jump' | 'fight' | 'sad' | 'celebrate'; flip?: boolean}> = ({
  x, y, scale = 2.2, time, action = 'walk', flip = false,
}) => {
  const walking = action === 'walk' || action === 'fight';
  const stride = walking ? Math.sin(time * 9) * 16 : 0;
  const bob = walking ? Math.abs(Math.sin(time * 9)) * 2 : Math.sin(time * 2) * 1.5;
  const arm = action === 'fight' ? -65 + Math.sin(time * 12) * 18 : action === 'celebrate' ? -140 : -stride * 0.65;
  return (
    <g transform={`translate(${x} ${y + bob * scale}) scale(${flip ? -scale : scale} ${scale})`} shapeRendering="crispEdges">
      <g transform={`rotate(${stride} 42 100)`}>
        <Rect x={31} y={98} w={17} h={34} fill="#253748" />
        <Rect x={28} y={128} w={23} h={9} fill="#17283c" />
        <Rect x={31} y={102} w={4} h={20} fill="#60717a" />
      </g>
      <g transform={`rotate(${-stride} 57 100)`}>
        <Rect x={50} y={98} w={17} h={34} fill="#304452" />
        <Rect x={48} y={128} w={23} h={9} fill="#17283c" />
        <Rect x={60} y={104} w={4} h={20} fill="#778078" />
      </g>
      <Rect x={22} y={58} w={56} h={45} fill="#1b2b40" />
      <Rect x={16} y={65} w={13} h={31} fill="#776d63" />
      <Rect x={12} y={72} w={9} h={24} fill="#a28d7e" />
      <Rect x={30} y={62} w={37} h={36} fill="#435a70" />
      <Rect x={45} y={64} w={12} h={34} fill="#d2c8bc" />
      <Rect x={29} y={61} w={5} h={39} fill="#8496a3" />
      <Rect x={62} y={61} w={5} h={39} fill="#879ca5" />
      <Rect x={36} y={62} w={4} h={38} fill="#9e9179" />
      <Rect x={40} y={75} w={4} h={27} fill="#9e9179" />
      <g transform={`rotate(${arm} 70 66)`}>
        <Rect x={66} y={62} w={14} h={28} fill="#354d62" />
        <Rect x={70} y={83} w={13} h={17} fill="#bfdef0" />
        <Rect x={73} y={91} w={6} h={4} fill="#e1ffff" />
      </g>
      <g transform={`rotate(${-arm * 0.5} 28 66)`}>
        <Rect x={21} y={62} w={13} h={29} fill="#354d62" />
        <Rect x={21} y={85} w={12} h={14} fill="#bbd9ec" />
      </g>
      <Rect x={33} y={48} w={32} h={15} fill="#a9c8dc" />
      <Rect x={20} y={15} w={61} h={42} fill="#a39bc8" />
      <Rect x={14} y={24} w={16} h={35} fill="#aaa0cf" />
      <Rect x={72} y={21} w={15} h={37} fill="#a99fc9" />
      <Rect x={17} y={49} w={15} h={14} fill="#8f82b4" />
      <Rect x={72} y={47} w={12} h={15} fill="#8d83b6" />
      <Rect x={29} y={22} w={42} h={32} fill="#c6e0ee" />
      <Rect x={68} y={30} w={15} h={8} fill="#c6e0ee" />
      <Rect x={78} y={26} w={9} h={7} fill="#c6e0ee" />
      <Rect x={26} y={18} w={45} h={10} fill="#b9b6dc" />
      <Rect x={23} y={23} w={13} h={11} fill="#b9b6dc" />
      <Rect x={30} y={11} w={36} h={9} fill="#d5d7ed" />
      <Rect x={20} y={20} w={7} h={18} fill="#d5d7ed" />
      <Rect x={39} y={33} w={7} h={8} fill="#342e59" />
      <Rect x={58} y={33} w={7} h={8} fill="#342e59" />
      <Rect x={41} y={33} w={3} h={3} fill="#ffffff" />
      <Rect x={60} y={33} w={3} h={3} fill="#ffffff" />
      <Rect x={48} y={46} w={8} h={2} fill="#9b7a9e" />
      <Rect x={33} y={43} w={4} h={3} fill="#e8a9c7" />
      <Rect x={66} y={43} w={4} h={3} fill="#e8a9c7" />
      <Rect x={48} y={25} w={4} h={4} fill="#eaffff" />
      <Rect x={53} y={29} w={4} h={4} fill="#eaffff" />
      <Rect x={67} y={16} w={8} h={5} fill="#8cedef" />
      <Rect x={70} y={13} w={4} h={10} fill="#8cedef" />
    </g>
  );
};

const Robot: FC<{x: number; y: number; scale?: number; time: number; broken?: boolean}> = ({x, y, scale = 1, time, broken = false}) => (
  <g transform={`translate(${x} ${y + Math.sin(time * 3) * 4}) scale(${scale}) rotate(${broken ? 22 : 0} 75 110)`} shapeRendering="crispEdges">
    <Rect x={30} y={28} w={92} h={78} fill="#19243a" />
    <Rect x={39} y={38} w={74} h={57} fill="#647488" />
    <Rect x={46} y={51} w={60} h={18} fill="#263346" />
    <Rect x={51} y={56} w={16} h={7} fill={broken ? '#655873' : '#ff818b'} />
    <Rect x={85} y={56} w={16} h={7} fill={broken ? '#655873' : '#ff818b'} />
    <Rect x={15} y={80} w={19} h={52} fill="#46546d" />
    <Rect x={118} y={80} w={19} h={52} fill="#46546d" />
    <Rect x={48} y={105} w={22} h={39} fill="#354258" />
    <Rect x={83} y={105} w={22} h={39} fill="#354258" />
    <Rect x={39} y={137} w={34} h={10} fill="#1a263b" />
    <Rect x={80} y={137} w={34} h={10} fill="#1a263b" />
    <Rect x={70} y={15} w={8} h={18} fill="#a5bbca" />
    <Rect x={67} y={9} w={14} h={8} fill="#ffb28e" />
  </g>
);

const Landscape: FC<{chapter: Chapter; time: number; local: number; index: number}> = ({chapter, time, local, index}) => {
  const pan = (time * (index === 5 ? 24 : 5)) % 240;
  const storm = index === 3 || index === 5;
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={chapter.sky[0]} />
          <stop offset="100%" stopColor={chapter.sky[1]} />
        </linearGradient>
        <radialGradient id="sunGlow">
          <stop offset="0%" stopColor="#ffe4c1" stopOpacity=".75" />
          <stop offset="100%" stopColor="#ffe4c1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="groundGlow" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={chapter.ground} />
          <stop offset="100%" stopColor="#171c34" />
        </linearGradient>
      </defs>
      <Rect x={0} y={0} w={W} h={H} fill="url(#sky)" />
      <circle cx={995} cy={175} r={190} fill="url(#sunGlow)" opacity={storm ? 0.2 : 0.7} />
      <circle cx={995} cy={175} r={index === 7 ? 65 : 43} fill="#ffe5c7" opacity={storm ? 0.25 : 0.85} />
      <circle cx={870} cy={115} r={13} fill="#f3c1cd" opacity=".8" />
      {stars.map((s, i) => (
        <Rect key={i} x={s.x} y={s.y} w={s.size} h={s.size} fill="#e8efff" opacity={0.3 + 0.45 * (0.5 + 0.5 * Math.sin(time * 1.5 + s.phase))} />
      ))}
      <g opacity=".65" transform={`translate(${-pan * 0.22} 0)`}>
        <path d="M-200 490 L-30 320 L90 433 L240 263 L370 414 L500 309 L620 432 L790 281 L930 429 L1080 308 L1240 415 L1430 260 L1560 490 Z" fill={chapter.mountain} />
        <path d="M-200 490 L-30 320 L-1 347 L-45 349 L-70 376 L-98 369 Z M240 263 L280 310 L250 299 L231 316 L202 300 Z M790 281 L827 319 L793 307 L768 327 L741 319 Z M1430 260 L1464 302 L1434 291 L1405 312 L1380 301 Z" fill="#c4b8c5" opacity=".35" />
      </g>
      <g transform={`translate(${-pan * 0.55} 0)`}>
        <path d="M-250 505 L-90 420 L40 486 L180 394 L310 491 L440 403 L590 486 L720 408 L870 485 L1030 398 L1160 481 L1330 400 L1500 505 Z" fill={chapter.mountain} />
      </g>
      <Rect x={0} y={510} w={W} h={210} fill="url(#groundGlow)" />
      <g opacity=".22" fill="#b2b4c6" transform={`translate(${-pan} 0)`}>
        {Array.from({length: 16}, (_, i) => <rect key={i} x={i * 112 - 50} y={552 + (i % 3) * 38} width={30 + (i % 4) * 10} height="4" />)}
      </g>
      {storm && Array.from({length: 65}, (_, i) => {
        const x = ((i * 151 + time * 220) % 1450) - 100;
        const y = ((i * 89 + time * 390) % 760) - 30;
        return <path key={i} d={`M${x} ${y} l-13 30`} stroke="#bce3f3" strokeWidth="2" opacity=".36" />;
      })}
      {index === 3 && local > 9 && local < 10 && <Rect x={0} y={0} w={W} h={H} fill="#e5f6ff" opacity={0.55 * Math.sin((local - 9) * Math.PI)} />}
    </>
  );
};

const Portal: FC<{x: number; y: number; time: number; active?: boolean; scale?: number}> = ({x, y, time, active = true, scale = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} shapeRendering="crispEdges">
    <Rect x={-115} y={-190} w={230} h={200} fill="#273447" />
    <Rect x={-97} y={-215} w={194} h={32} fill="#394c61" />
    <Rect x={-75} y={-230} w={150} h={22} fill="#52667c" />
    <Rect x={-82} y={-175} w={164} h={175} fill="#18253a" />
    {active && <>
      <Rect x={-67} y={-160} w={134} h={160} fill="#7ee0e2" opacity={0.5} />
      <Rect x={-56} y={-149} w={112} h={149} fill="#a9f7ee" opacity={0.35 + Math.sin(time * 3) * 0.12} />
      {Array.from({length: 5}, (_, i) => <Rect key={i} x={-54 + i * 24} y={-145 + ((i * 39 + time * 24) % 120)} w={8} h={30} fill="#e1fff6" opacity={0.45} />)}
      <Star x={0} y={-100} size={22} color="#fff4d8" />
    </>}
    <Rect x={-130} y={0} w={260} h={14} fill="#19253a" />
  </g>
);

const Story: FC<{index: number; local: number; time: number; duration: number}> = ({index, local, time, duration}) => {
  const p = local / duration;
  switch (index) {
    case 0:
      return <>
        <g opacity=".8">
          <Rect x={0} y={0} w={W} h={38} fill="#19233c" />
          <Rect x={0} y={0} w={26} h={H} fill="#19233c" />
          <Rect x={1254} y={0} w={26} h={H} fill="#19233c" />
          <Rect x={0} y={510} w={W} h={20} fill="#273448" />
          <Rect x={0} y={530} w={W} h={190} fill="#30394c" />
          {Array.from({length: 9}, (_, i) => <Rect key={i} x={95 + i * 135} y={464 - (i % 3) * 31} w={52} h={46 + (i % 3) * 31} fill="#58637a" />)}
        </g>
        <Hero x={540} y={315} scale={2.25} time={time} action="idle" />
        <g transform="translate(775 335)" opacity={move(local, 3, 5)}>
          <Rect x={0} y={0} w={150} h={100} fill="#1d3650" />
          <Rect x={7} y={7} w={136} h={86} fill="#497589" />
          <path d="M20 70 L52 53 L80 60 L117 24" fill="none" stroke="#a9eef0" strokeWidth="3" strokeDasharray="5 6" />
          <Star x={117} y={24} size={10} />
          <circle cx="20" cy="70" r="5" fill="#ffb0ac" />
        </g>
        <Star x={995} y={175} size={13 + Math.sin(time * 3) * 3} />
      </>;
    case 1:
      return <>
        <g transform={`translate(${1020 - p * 440} 455)`}>
          <ellipse cx="0" cy="44" rx="150" ry="25" fill="#1a283f" opacity=".35" />
          <path d="M-148 20 L-85 -16 L75 -16 L145 20 L85 48 L-82 48 Z" fill="#384b63" />
          <path d="M-76 -16 L-39 -51 L44 -51 L77 -16 Z" fill="#8fbbcc" />
          <Rect x={-112} y={18} w={224} h={10} fill="#8ee5e9" />
        </g>
        <Hero x={lerp(210, 600, p)} y={296} time={time} action={p < 0.78 ? 'walk' : 'idle'} />
        {Array.from({length: 7}, (_, i) => <g key={i} transform={`translate(${(i * 210 + 90 - time * 12 + 5000) % 1500 - 100} ${530 + (i % 2) * 20})`}><Rect x={0} y={-30} w={6} h={30} fill="#77aaa6" /><Rect x={-7} y={-37} w={20} h={9} fill="#a3e1cf" /></g>)}
      </>;
    case 2: {
      const jump = move(local, 10, 15) * (1 - move(local, 24, 28));
      const jumpX = lerp(330, 870, move(local, 10, 27));
      return <>
        <path d="M0 510 H430 L380 720 H0 Z M850 510 H1280 V720 H900 Z" fill="#292942" />
        <path d="M0 510 H430 M850 510 H1280" stroke="#b187a5" strokeWidth="12" />
        <path d="M425 510 L480 535 M800 535 L855 510" stroke="#bd9ca7" strokeWidth="7" strokeDasharray="18 10" />
        <g opacity=".45"><path d="M510 720 L590 560 L640 670 L710 540 L800 720 Z" fill="#151d36" /></g>
        <Hero x={jumpX} y={296 - Math.sin(Math.PI * move(local, 10, 27)) * 170} time={time} action={jump > 0.2 ? 'jump' : 'walk'} />
        {jump > 0.2 && <g opacity=".8"><path d={`M${jumpX + 35} ${505 - Math.sin(Math.PI * move(local, 10, 27)) * 170} l-20 45 l16 -10 l8 36 l17 -71`} fill="#81e7e5" /><Star x={jumpX + 26} y={565 - Math.sin(Math.PI * move(local, 10, 27)) * 170} size={9} /></g>}
      </>;
    }
    case 3:
      return <>
        <path d="M70 510 L135 321 L185 510 Z M140 510 L235 270 L315 510 Z M1040 510 L1120 290 L1208 510 Z" fill="#1c2b40" />
        <Rect x={0} y={510} w={W} h={18} fill="#405166" />
        <Hero x={lerp(215, 730, p)} y={296} time={time} action="walk" />
        <g transform={`translate(${lerp(900, 520, p)} 440)`} opacity=".7">
          <Rect x={0} y={15} w={36} h={55} fill="#22364c" />
          <Rect x={-16} y={0} w={68} h={28} fill="#33485c" />
          <Rect x={4} y={-9} w={27} h={15} fill="#62738a" />
        </g>
      </>;
    case 4: {
      const attack = local > 12 && local < 30;
      const blast = (local - 12) % 3;
      return <>
        <path d="M0 508 H1280" stroke="#b0889c" strokeWidth="8" />
        <Rect x={850} y={342} w={220} h={168} fill="#252c42" />
        <Rect x={875} y={365} w={170} h={130} fill="#3c455b" />
        <Rect x={901} y={392} w={118} h={13} fill="#f4a6a7" opacity={0.65} />
        <Hero x={lerp(210, 445, move(local, 0, 10))} y={296} time={time} action={attack ? 'fight' : 'idle'} />
        <Robot x={690} y={230} scale={1.9} time={time} broken={local > 29} />
        <Robot x={980} y={295} scale={1.45} time={time + 1} broken={local > 29} />
        {attack && blast < 1.4 && <>
          <path d={`M${610 + blast * 200} 420 h42`} stroke="#a8fff5" strokeWidth="12" />
          <Star x={720 + blast * 120} y={415} size={14} color="#fff5c3" />
        </>}
        {local > 27 && local < 32 && <Star x={835} y={365} size={40 + Math.sin(time * 15) * 15} color="#fff4cf" />}
      </>;
    }
    case 5:
      return <>
        {Array.from({length: 6}, (_, i) => <g key={i} transform={`translate(${(i * 260 - time * 60 + 18000) % 1600 - 150} 0)`}><Rect x={0} y={350 - (i % 3) * 35} w={76} h={160 + (i % 3) * 35} fill="#293249" /><Rect x={16} y={380 - (i % 3) * 35} w={8} h={40} fill="#ed95a8" opacity={0.5} /></g>)}
        <Robot x={150} y={320} scale={1.15} time={time} />
        <Hero x={570 + Math.sin(time * 2) * 15} y={296} time={time * 1.35} action="walk" />
        {Array.from({length: 7}, (_, i) => <path key={i} d={`M${(i * 220 + time * 120) % 1500 - 100} ${525 + i * 15} h100`} stroke="#d7bbca" strokeWidth="3" opacity=".3" />)}
      </>;
    case 6:
      return <>
        <Portal x={970} y={510} time={time} active={local > 14} scale={1.1} />
        <Hero x={lerp(190, 700, move(local, 4, 33))} y={296} time={time} action={local < 4 ? 'sad' : 'walk'} />
        <g opacity={move(local, 8, 15)}>
          {Array.from({length: 12}, (_, i) => <Star key={i} x={740 + Math.sin(i * 5 + time) * (70 + i * 5)} y={360 + Math.cos(i * 4 + time) * (40 + i * 4)} size={3 + i % 4} color="#beffef" opacity={0.7} />)}
        </g>
      </>;
    default:
      return <>
        <g opacity=".6">
          <path d="M0 510 Q180 440 390 510 T780 510 T1280 510 V720 H0Z" fill="#54706d" />
          {Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${50 + i * 90} ${565 + i % 3 * 20})`}><Rect x={0} y={-19} w={4} h={19} fill="#8db7a5" /><Rect x={-5} y={-24} w={14} h={7} fill={i % 2 ? '#f5c5c6' : '#b4e7df'} /></g>)}
        </g>
        <Portal x={245} y={510} time={time} scale={0.9} />
        <Hero x={lerp(390, 590, move(local, 0, 10))} y={296} time={time} action={local > 12 ? 'celebrate' : 'walk'} />
        <g opacity={move(local, 8, 14)}>
          <path d="M930 482 L1020 318 L1110 482 Z" fill="#d5bdd0" opacity=".7" />
          <path d="M970 482 L1020 390 L1070 482 Z" fill="#e9d4ca" opacity=".8" />
          <Star x={1020} y={300 + Math.sin(time * 2) * 5} size={26} color="#fff7ce" />
        </g>
      </>;
  }
};

const Overlay: FC<{chapter: Chapter; index: number; local: number; duration: number; time: number}> = ({chapter, index, local, duration, time}) => {
  const intro = move(local, 0.3, 1.5) * (1 - move(local, 6, 8));
  const ending = index === chapters.length - 1 ? move(local, 20, 24) : 0;
  return <>
    <Rect x={0} y={0} w={W} h={10} fill="#18243a" opacity={0.65} />
    <Rect x={0} y={0} w={W * clamp(time / 258.66449)} h={4} fill="#a4ebdf" />
    <g fontFamily="Arial, sans-serif" fill="#f8f2ed">
      <text x="54" y="58" fontSize="13" letterSpacing="3" opacity=".8">ANDYNOPE  /  LITTLE JOURNEY</text>
      <text x="1225" y="58" textAnchor="end" fontSize="13" letterSpacing="3" opacity=".8">{chapter.label}</text>
      <g opacity={intro} transform={`translate(0 ${lerp(14, 0, intro)})`}>
        <Rect x={54} y={86} w={5} h={58} fill="#9af1e4" />
        <text x="75" y="112" fontSize="25" letterSpacing="3" fontWeight="bold">{chapter.title}</text>
        <text x="75" y="138" fontSize="15" letterSpacing="1" opacity=".9">{chapter.subtitle}</text>
      </g>
      {index === 7 && <g opacity={ending}>
        <Rect x={0} y={0} w={W} h={H} fill="#17223a" opacity={0.56} />
        <text x="640" y="325" textAnchor="middle" fontSize="16" letterSpacing="7" fill="#a9f3e4">EINE REISE MIT ANDYNOPE</text>
        <text x="640" y="385" textAnchor="middle" fontSize="52" letterSpacing="6" fontWeight="bold">A LITTLE JOURNEY</text>
        <text x="640" y="428" textAnchor="middle" fontSize="17" letterSpacing="3">DAS ZIEL IST ERST DER ANFANG</text>
        <Star x={640} y={480} size={13} />
      </g>}
    </g>
    <Rect x={0} y={H - 12} w={W} h={12} fill="#121c30" opacity={0.45} />
  </>;
};

const Scene: FC<{chapter: Chapter; index: number; time: number}> = ({chapter, index, time}) => {
  const local = time - chapter.start;
  const duration = chapter.end - chapter.start;
  return <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <Landscape chapter={chapter} time={time} local={local} index={index} />
    <Story index={index} local={local} time={time} duration={duration} />
    <Overlay chapter={chapter} index={index} local={local} duration={duration} time={time} />
  </svg>;
};

export const AndyJourney: FC = () => {
  const frame = useCurrentFrame();
  const time = frame / JOURNEY_FPS;
  const index = Math.max(0, chapters.findIndex((chapter) => time >= chapter.start && time < chapter.end));
  const chapter = chapters[index];
  const transition = index > 0 ? 1 - move(time - chapter.start, 0, 1.2) : 0;
  const fadeIn = interpolate(frame, [0, 40], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [JOURNEY_DURATION - 60, JOURNEY_DURATION - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  let previous: ReactNode = null;
  if (index > 0 && transition > 0) {
    previous = <div style={{position: 'absolute', inset: 0, opacity: transition}}><Scene chapter={chapters[index - 1]} index={index - 1} time={time} /></div>;
  }
  return <AbsoluteFill style={{backgroundColor: '#111a30'}}>
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <Scene chapter={chapter} index={index} time={time} />
      {previous}
    </AbsoluteFill>
    <Audio src={staticFile('andynope/little-journey.mp3')} />
  </AbsoluteFill>;
};
