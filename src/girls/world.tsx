import {useId, type FC} from 'react';
import {Glow, H, INK, W, tf} from '../race/kit';
import {clamp, hash, r1} from '../race/time';
import {SKY, Sky, Stars} from '../race/world';

export const DeepSpace: FC<{t: number; seed?: number; nebula?: number}> = ({t, seed = 11, nebula = 0.5}) => (
  <>
    <Sky stops={SKY.space} />
    <ellipse cx={420 + 30 * Math.sin(t * 0.18)} cy={370} rx={640} ry={290} fill="#a323bc" opacity={0.14 * nebula} transform="rotate(-18 420 370)" />
    <ellipse cx={1470} cy={700 + 20 * Math.sin(t * 0.13)} rx={760} ry={250} fill="#167ba8" opacity={0.14 * nebula} transform="rotate(-22 1470 700)" />
    <Stars t={t} n={190} seed={seed} dx={-t * 42} dy={t * 12} />
    <Stars t={t} n={80} seed={seed + 4} dx={-t * 120} dy={t * 20} o={0.6} />
  </>
);

export const LumiWorld: FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
  const id = `home${useId().replace(/:/g, '')}`;
  return (
    <g transform={tf(x, y, s, -8 + 2 * Math.sin(t * 0.2))}>
      <defs>
        <linearGradient id={id} x1="-0.5" y1="-1" x2="0.65" y2="1">
          <stop offset="0" stopColor="#b8f5e8" />
          <stop offset="0.42" stopColor="#5cc9c1" />
          <stop offset="1" stopColor="#49428f" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <circle r={360} />
        </clipPath>
      </defs>
      <Glow x={0} y={0} r={600} c="Mint" o={0.45} />
      <ellipse rx={570} ry={135} fill="none" stroke="#e9a9ff" strokeWidth={42} opacity={0.82} transform="rotate(-8)" />
      <circle r={360} fill={`url(#${id})`} stroke={INK} strokeWidth={9} />
      <g clipPath={`url(#${id}clip)`}>
        {[-210, -100, 8, 118, 228].map((yy, i) => (
          <path key={i} d={`M-400,${yy} Q-170,${yy - 58 + 12 * Math.sin(t * 0.4 + i)} 40,${yy + 10} T400,${yy - 5} L400,${yy + 55} Q160,${yy + 72} -400,${yy + 58}Z`} fill={i % 2 ? '#78e4c4' : '#b0f2c5'} opacity={0.66} />
        ))}
        {[[-170, -78], [126, 104], [-42, 188], [212, -186]].map(([px, py], i) => (
          <g key={i} transform={tf(px, py, 1 + 0.08 * Math.sin(t * 2 + i))}>
            <path d="M-58,28 L-42,-8 L-18,18 L6,-52 L28,12 L50,-18 L60,40Z" fill="#ff9bd6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <circle cx={-20} cy={8} r={8} fill="#fff1a8" />
          </g>
        ))}
        <circle cx={-100} cy={-130} r={110} fill="#fff" opacity={0.14} />
      </g>
      <ellipse rx={570} ry={135} fill="none" stroke="#fff0d4" strokeWidth={12} opacity={0.8} transform="rotate(-8)" />
      <circle r={360} fill="none" stroke={INK} strokeWidth={9} />
    </g>
  );
};

export const PartyPalace: FC<{t: number}> = ({t}) => (
  <g>
    <rect width={W} height={H} fill="#100a31" />
    {Array.from({length: 18}, (_, i) => {
      const x = 70 + i * 108;
      const h = 280 + hash(i, 2) * 420;
      return (
        <g key={i}>
          <path d={`M${x - 24},700 L${x - 24},${700 - h} Q${x},${635 - h} ${x + 24},${700 - h} L${x + 24},700Z`} fill={i % 2 ? '#271653' : '#1a1b50'} stroke="#44366e" strokeWidth={5} />
          <path d={`M${x},${695 - h} L${x},${700}`} stroke={i % 3 ? '#ff64ce' : '#63eaff'} strokeWidth={6} opacity={0.65 + 0.25 * Math.sin(t * 4 + i)} />
          {Array.from({length: 4}, (_, j) => <rect key={j} x={x - 8} y={720 - h + j * 82} width={16} height={27} rx={8} fill={j % 2 ? '#ffd76a' : '#7ff4ff'} opacity={0.52} />)}
        </g>
      );
    })}
    <path d="M0,710 Q480,630 960,705 T1920,680 L1920,1080 L0,1080Z" fill="#21134c" />
    <ellipse cx={960} cy={870} rx={740} ry={240} fill="#282268" stroke="#5d4cb0" strokeWidth={12} transform={`rotate(${2 * Math.sin(t * 0.6)} 960 870)`} />
    {[0, 1, 2, 3].map((i) => (
      <ellipse key={i} cx={960} cy={870} rx={640 - i * 118} ry={196 - i * 27} fill="none" stroke={['#ff4fc6', '#53eaff', '#ffd76a', '#a88dff'][i]} strokeWidth={8} opacity={0.75 + 0.25 * Math.sin(t * 4 + i)} />
    ))}
    <path d="M0,0 L1920,0 L1510,660 L410,660Z" fill="#5f3b99" opacity={0.12 + 0.08 * Math.sin(t * 3)} />
    {Array.from({length: 8}, (_, i) => (
      <path key={i} d={`M${180 + i * 230},0 L${680 + i * 70},780`} stroke={i % 2 ? '#ff47c8' : '#49e7ff'} strokeWidth={12} opacity={0.25 + 0.2 * Math.sin(t * 5 + i)} />
    ))}
    <path d="M350,220 Q960,20 1570,220 L1545,286 Q960,100 375,286Z" fill="#ff5ec8" stroke={INK} strokeWidth={10} />
    <text x={960} y={235} textAnchor="middle" fontFamily="Manrope, Arial" fontSize={86} fontWeight={900} letterSpacing={10} fill="#fff" stroke="#8b297f" strokeWidth={8} paintOrder="stroke">
      STARLIGHT CLUB
    </text>
    <Glow x={960} y={240} r={650} c="Hot" o={0.28} />
  </g>
);

export const JungleWorld: FC<{t: number; crash?: boolean}> = ({t, crash = false}) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#0b0c25" />
    <ellipse cx={1420} cy={155} rx={160} ry={160} fill="#c6ffcb" opacity={0.1} />
    <circle cx={1420} cy={155} r={88} fill="#b8d7bb" opacity={0.75} />
    <circle cx={1390} cy={125} r={18} fill="#7586a0" opacity={0.35} />
    <circle cx={1455} cy={180} r={25} fill="#7586a0" opacity={0.3} />
    {Array.from({length: 23}, (_, i) => {
      const x = hash(i, 5) * W;
      const y = 120 + hash(i, 6) * 530;
      const w = 80 + hash(i, 7) * 170;
      const c = ['#173d49', '#1d594d', '#254069', '#28645a'][i % 4];
      return (
        <g key={i} transform={`rotate(${(hash(i, 8) - 0.5) * 50} ${r1(x)} ${r1(y)})`}>
          <path d={`M${r1(x)},${r1(y)} Q${r1(x + (hash(i, 3) - 0.5) * 170)},${r1(y - 120)} ${r1(x + w)},${r1(y - 220 - hash(i, 4) * 100)} Q${r1(x + w * 0.55)},${r1(y - 80)} ${r1(x)},${r1(y)}Z`} fill={c} stroke="#152d47" strokeWidth={8} />
          <path d={`M${r1(x)},${r1(y)} Q${r1(x + w * 0.38)},${r1(y - 120)} ${r1(x + w)},${r1(y - 220 - hash(i, 4) * 100)}`} fill="none" stroke="#69c99b" strokeWidth={5} opacity={0.65} />
        </g>
      );
    })}
    {[-120, 330, 1590, 1970].map((x, i) => (
      <g key={i}>
        <path d={`M${x},-80 Q${x - 80},390 ${x + (i % 2 ? 140 : -130)},1080`} fill="none" stroke="#162a43" strokeWidth={100 + (i % 2) * 30} strokeLinecap="round" />
        <path d={`M${x + 24},-60 Q${x - 30},390 ${x + (i % 2 ? 150 : -105)},1050`} fill="none" stroke="#2d7159" strokeWidth={14} strokeLinecap="round" opacity={0.7} />
      </g>
    ))}
    <path d="M0,810 Q420,730 900,820 T1920,800 L1920,1080 L0,1080Z" fill="#142d39" />
    <path d="M0,955 Q400,870 900,930 T1920,900 L1920,1080 L0,1080Z" fill="#101d32" />
    {Array.from({length: 22}, (_, i) => {
      const x = hash(i, 21) * W;
      const y = 270 + hash(i, 22) * 680;
      const bright = 0.55 + 0.45 * Math.sin(t * 2 + i);
      return (
        <g key={i}>
          <Glow x={x} y={y} r={65} c={i % 2 ? 'Mint' : 'Cyan'} o={0.34 * bright} />
          <circle cx={x} cy={y} r={5 + 5 * bright} fill={i % 2 ? '#afffba' : '#9df8ff'} opacity={bright} />
        </g>
      );
    })}
    {crash ? <Glow x={960} y={800} r={420} c="Orange" o={0.55 * clamp(1 - t * 0.04)} /> : null}
    {Array.from({length: 9}, (_, i) => (
      <path key={i} d={`M${-100 + i * 260},1000 Q${50 + i * 240},${820 + 45 * Math.sin(t + i)} ${300 + i * 210},1080`} fill="none" stroke={i % 2 ? '#6d459d' : '#2c8c70'} strokeWidth={12 + (i % 3) * 5} opacity={0.65} />
    ))}
  </g>
);

export const Firefly: FC<{x: number; y: number; t: number; seed: number}> = ({x, y, t, seed}) => {
  const yy = y + 22 * Math.sin(t * 2 + seed);
  const xx = x + 24 * Math.sin(t * 1.4 + seed * 2);
  return (
    <g>
      <Glow x={xx} y={yy} r={42} c="Mint" o={0.62} />
      <circle cx={r1(xx)} cy={r1(yy)} r={5 + 3 * Math.sin(t * 4 + seed)} fill="#d5ffd9" />
    </g>
  );
};
