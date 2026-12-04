import {useId, type FC} from 'react';
import {AndyHairBack, AndyHead, type Face} from '../race/andy';
import {Bolt, type BoltEyes} from '../race/cast';
import {Glow, INK, Sparkle, tf} from '../race/kit';
import {hash, r1, type Pt} from '../race/time';

export type LumiMood = 'happy' | 'soft' | 'wow';

const starPoints = (t: number): Pt[] =>
  Array.from({length: 10}, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = (i % 2 ? 72 : 126) * (1 + 0.035 * Math.sin(t * 4 + i * 1.8));
    return [Math.cos(a) * r, Math.sin(a) * r];
  });

export const LumiFriend: FC<{
  x: number;
  y: number;
  t: number;
  s?: number;
  r?: number;
  mood?: LumiMood;
  glow?: number;
}> = ({x, y, t, s = 1, r = 0, mood = 'happy', glow = 1}) => {
  const id = `lumi${useId().replace(/:/g, '')}`;
  const bob = 8 * Math.sin(t * 3.4);
  const points = starPoints(t);
  const mouth =
    mood === 'wow' ? (
      <ellipse cx={0} cy={38} rx={10} ry={14} fill="#763858" />
    ) : (
      <path d="M-20,31 Q0,53 20,31" fill="none" stroke="#763858" strokeWidth={8} strokeLinecap="round" />
    );
  return (
    <g transform={tf(x, y + bob, s, r + 4 * Math.sin(t * 2))}>
      <defs>
        <linearGradient id={id} x1="0" y1="-120" x2="0" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff5a8" />
          <stop offset="0.55" stopColor="#ffd34e" />
          <stop offset="1" stopColor="#ff9e38" />
        </linearGradient>
      </defs>
      {glow > 0.01 ? <Glow x={0} y={0} r={190} c="Gold" o={0.75 * glow} /> : null}
      <path d={`M${points.map(([px, py]) => `${r1(px)},${r1(py)}`).join(' L')}Z`} fill={`url(#${id})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M-60,-72 Q-24,-103 20,-93" fill="none" stroke="#fff9d8" strokeWidth={12} strokeLinecap="round" opacity={0.85} />
      <path d={`M-74,12 Q-142,${-8 + 14 * Math.sin(t * 5)},-157,${-38 + 12 * Math.sin(t * 5)}`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d={`M74,12 Q142,${-10 - 12 * Math.sin(t * 5)},157,${-36 - 12 * Math.sin(t * 5)}`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
      <path d={`M-74,12 Q-142,${-8 + 14 * Math.sin(t * 5)},-157,${-38 + 12 * Math.sin(t * 5)}`} fill="none" stroke="#ffc94c" strokeWidth={9} strokeLinecap="round" />
      <path d={`M74,12 Q142,${-10 - 12 * Math.sin(t * 5)},157,${-36 - 12 * Math.sin(t * 5)}`} fill="none" stroke="#ffc94c" strokeWidth={9} strokeLinecap="round" />
      <ellipse cx={-34} cy={5} rx={10} ry={17} fill="#593859" />
      <ellipse cx={34} cy={5} rx={10} ry={17} fill="#593859" />
      <circle cx={-37} cy={0} r={4} fill="#fff" />
      <circle cx={31} cy={0} r={4} fill="#fff" />
      {mouth}
      <ellipse cx={-57} cy={27} rx={15} ry={7} fill="#ff8b89" opacity={0.7} />
      <ellipse cx={57} cy={27} rx={15} ry={7} fill="#ff8b89" opacity={0.7} />
      {[0, 1, 2].map((i) => (
        <Sparkle key={i} x={-100 + i * 100} y={-115 - 16 * Math.sin(t * 3 + i)} r={7 + 4 * Math.sin(t * 4 + i)} c="#fff9ce" rot={t * 30 + i * 30} o={0.8} />
      ))}
    </g>
  );
};

export const AndySpacePortrait: FC<{
  x: number;
  y: number;
  t: number;
  s?: number;
  face?: Omit<Face, 't'>;
  wave?: boolean;
}> = ({x, y, t, s = 1, face = {}, wave = false}) => {
  const f: Face = {
    t,
    yaw: face.yaw ?? 0,
    pitch: face.pitch ?? 0,
    look: face.look ?? [0, 0],
    open: face.open ?? 1,
    happy: face.happy,
    brow: face.brow ?? 0.15,
    browUp: face.browUp,
    mouth: face.mouth ?? 'grin',
    mo: face.mo ?? 0.5,
    sparkle: face.sparkle ?? 0.4,
    blush: face.blush ?? 0.2,
    wind: {ang: Math.PI / 2, amt: wave ? 0.5 + 0.25 * Math.sin(t * 3) : 0.08},
  };
  return (
    <g transform={tf(x, y, s)}>
      <path d="M-176,350 Q-168,166 -82,145 L82,145 Q168,166 176,350Z" fill="#343650" stroke={INK} strokeWidth={11} />
      <path d="M-95,168 L0,260 L95,168 L70,338 L-70,338Z" fill="#7484a9" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-50,184 L0,248 L50,184" fill="none" stroke="#d7efff" strokeWidth={10} strokeLinecap="round" />
      <g transform="translate(0 0)">
        <AndyHairBack f={f} />
        <AndyHead f={f} />
      </g>
      {wave ? (
        <g transform={`rotate(${r1(-28 + 12 * Math.sin(t * 6))} -104 205)`}>
          <path d="M-104,205 L-150,104 L-174,78" fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" />
          <path d="M-104,205 L-150,104 L-174,78" fill="none" stroke="#343650" strokeWidth={23} strokeLinecap="round" />
          <circle cx={-174} cy={78} r={21} fill="#bfcdf7" stroke={INK} strokeWidth={6} />
        </g>
      ) : null}
    </g>
  );
};

export const PartyAlien: FC<{x: number; y: number; t: number; seed: number; s?: number}> = ({x, y, t, seed, s = 1}) => {
  const c = ['#7ff4ff', '#ff8fd8', '#8dffc8', '#b48cff', '#ffd76a'][Math.floor(hash(seed, 3) * 5)];
  const bounce = Math.abs(Math.sin(t * (4 + hash(seed, 4) * 3) + seed)) * 24;
  return (
    <g transform={tf(x, y - bounce, s, 5 * Math.sin(t * 4 + seed))}>
      <path d="M-54,114 Q-44,32 0,32 Q44,32 54,114Z" fill={c} stroke={INK} strokeWidth={7} />
      <ellipse cy={0} rx={48} ry={55} fill={c} stroke={INK} strokeWidth={7} />
      <path d="M-25,-34 Q-40,-76 -62,-82 M25,-34 Q40,-76 62,-82" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={-62} cy={-82} r={10} fill="#ffe27a" stroke={INK} strokeWidth={4} />
      <circle cx={62} cy={-82} r={10} fill="#ffe27a" stroke={INK} strokeWidth={4} />
      <ellipse cx={-16} cy={-3} rx={7} ry={11} fill="#302150" />
      <ellipse cx={16} cy={-3} rx={7} ry={11} fill="#302150" />
      <path d="M-12,20 Q0,33 12,20" fill="none" stroke="#302150" strokeWidth={5} strokeLinecap="round" />
      <path d={`M-44,62 Q-76,${34 - 20 * Math.sin(t * 6 + seed)},-82,${10 + 20 * Math.sin(t * 6 + seed)} M44,62 Q76,${34 + 20 * Math.sin(t * 6 + seed)},82,${10 - 20 * Math.sin(t * 6 + seed)}`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <path d={`M-44,62 Q-76,${34 - 20 * Math.sin(t * 6 + seed)},-82,${10 + 20 * Math.sin(t * 6 + seed)} M44,62 Q76,${34 + 20 * Math.sin(t * 6 + seed)},82,${10 - 20 * Math.sin(t * 6 + seed)}`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

export const StarConfetti: FC<{x: number; y: number; t: number; count?: number; seed?: number}> = ({x, y, t, count = 18, seed = 0}) => (
  <g>
    {Array.from({length: count}, (_, i) => {
      const fall = (t * (80 + hash(i, seed) * 150) + hash(i, seed + 1) * 850) % 850;
      const px = x + (hash(i, seed + 2) - 0.5) * 950 + 22 * Math.sin(t * 4 + i);
      return <Sparkle key={i} x={px} y={y + fall} r={5 + 10 * hash(i, seed + 3)} c={['#fff', '#ffd76a', '#ff8fd8', '#7ff4ff'][i % 4]} rot={t * 90 + i * 23} o={Math.sin(Math.PI * (fall / 850))} />;
    })}
  </g>
);

export const BoltAt: FC<{x: number; y: number; t: number; s?: number; eyes?: BoltEyes; arms?: number; tilt?: number}> = ({
  x,
  y,
  t,
  s = 1,
  eyes = 'happy',
  arms = 130,
  tilt = 0,
}) => (
  <g transform={tf(x, y + 7 * Math.sin(t * 4), s, tilt + 5 * Math.sin(t * 3))}>
    <Bolt p={{t, eyes, mouth: 'open', armL: arms, armR: arms, jet: 0.8}} />
  </g>
);

export const CockpitWindow: FC<{t: number; outside?: 'stars' | 'planet' | 'lights'; shake?: number}> = ({t, outside = 'stars', shake = 0}) => {
  const clip = `cockpit${useId().replace(/:/g, '')}`;
  const bg = outside === 'planet' ? '#245b9b' : outside === 'lights' ? '#402468' : '#081531';
  return (
    <g transform={`translate(${r1(shake * Math.sin(t * 27))} ${r1(shake * Math.sin(t * 31 + 1))})`}>
      <defs>
        <clipPath id={clip}>
          <rect x={-520} y={-310} width={1040} height={620} rx={190} />
        </clipPath>
      </defs>
      <rect x={-540} y={-330} width={1080} height={660} rx={220} fill="#171637" stroke={INK} strokeWidth={22} />
      <g clipPath={`url(#${clip})`}>
        <rect x={-520} y={-310} width={1040} height={620} fill={bg} />
        {Array.from({length: 34}, (_, i) => (
          <circle key={i} cx={-500 + hash(i, 2) * 1000 + t * (outside === 'stars' ? -10 : 0)} cy={-280 + hash(i, 3) * 560} r={2 + hash(i, 4) * 4} fill={i % 3 ? '#fff' : '#8df6ff'} opacity={0.45 + 0.5 * Math.sin(t * 2 + i)} />
        ))}
        {outside === 'planet' ? (
          <>
            <circle cx={300} cy={105} r={240} fill="#8ce7c9" />
            <ellipse cx={300} cy={105} rx={365} ry={60} fill="none" stroke="#f7c4ff" strokeWidth={22} transform="rotate(-16 300 105)" />
          </>
        ) : null}
        {outside === 'lights'
          ? Array.from({length: 12}, (_, i) => (
              <ellipse key={i} cx={-460 + i * 84} cy={-220 + 35 * Math.sin(t * 2 + i)} rx={16} ry={240} fill={i % 2 ? '#ff56d1' : '#51eaff'} opacity={0.42} transform={`rotate(${i % 2 ? 18 : -18} ${-460 + i * 84} -220)`} />
            ))
          : null}
        <AndySpacePortrait x={-174} y={-24} t={t} s={0.67} face={{happy: false, mouth: 'grin', sparkle: 0.6, look: [0.2, -0.1]}} />
        <g transform="translate(178 -30) scale(0.82)">
          <Bolt p={{t, eyes: 'happy', mouth: 'open', armL: 82, armR: 75, jet: 0.22}} />
        </g>
        <path d="M-490,-275 Q-100,-340 200,-275" fill="none" stroke="#fff" strokeWidth={12} opacity={0.26} />
      </g>
      <rect x={-540} y={-330} width={1080} height={660} rx={220} fill="none" stroke="#9deeff" strokeWidth={13} />
      <path d="M-380,292 Q0,365 380,292" fill="none" stroke="#ffdc84" strokeWidth={10} opacity={0.7} />
    </g>
  );
};
