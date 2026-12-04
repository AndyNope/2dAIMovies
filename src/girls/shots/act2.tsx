import type {FC} from 'react';
import {AndyFigure, mixPose, POSES} from '../../race/cast';
import {PrizeShip} from '../../race/ships';
import {Cam, G, Glow, Say, Sparkle, Streaks, Txt, Wash} from '../../race/kit';
import {lerp, out3, outBack, ramp, seg} from '../../race/time';
import {BoltAt, LumiFriend, PartyAlien} from '../cast';
import {DeepSpace, LumiWorld} from '../world';
import type {Cue, ShotProps} from '../types';

const S07HomeReveal: FC<ShotProps> = ({t, b}) => {
  const approach = ramp(b, 1, 10, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={41} />
      <Cam x={lerp(1500, 960, approach)} y={lerp(460, 540, approach)} z={lerp(0.82, 1.12, approach)}>
        <LumiWorld x={1350} y={510} t={t} s={1.05 + 0.02 * Math.sin(t)} />
        <G x={lerp(1320, 490, approach)} y={520 + 14 * Math.sin(t * 2)} s={lerp(0.52, 1.04, approach)} r={-4}>
          <PrizeShip t={t} flame={0.75} />
        </G>
        <path d={`M${lerp(1480, 860, approach)},650 Q1100,${310 - 80 * approach} 760,520`} fill="none" stroke="#fff1a0" strokeWidth={8} strokeDasharray="14 24" opacity={0.75} />
        <Glow x={1290} y={530} r={650} c="Mint" o={0.26 + 0.1 * Math.sin(t * 2)} />
      </Cam>
      <Txt x={960} y={130} size={48} fill="#e1fff2" spacing={7}>
        LUMI'S WORLD
      </Txt>
      <Sparkle x={410} y={268} r={29} c="#fff4b1" rot={t * 44} />
    </>
  );
};

const S08RingDive: FC<ShotProps> = ({t, b}) => {
  const dive = ramp(b, 1, 10, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={43} />
      <Cam x={960 + 35 * Math.sin(t * 0.8)} y={550} z={1 + 0.12 * dive} rot={4 * Math.sin(t * 1.3) * dive}>
        <LumiWorld x={1110} y={480} t={t} s={1.12} />
        <ellipse cx={1060} cy={485} rx={620} ry={168} fill="none" stroke="#ffe5ff" strokeWidth={18} opacity={0.75} transform={`rotate(-13 ${1060} 485)`} />
        <G x={lerp(310, 1080, dive)} y={lerp(140, 470, dive)} s={lerp(0.36, 0.86, dive)} r={lerp(-17, 16, dive)}>
          <PrizeShip t={t} flame={1.1} />
        </G>
        <Streaks t={t * (1 + dive * 3)} n={26} speed={1800 + 1400 * dive} color="#c6fffb" o={0.5} seed={22} />
        <path d="M-50,920 Q720,760 1970,910" fill="none" stroke="#ff8fd8" strokeWidth={8} strokeDasharray="22 28" opacity={0.5} />
      </Cam>
      <Say at={[430, 250]} to={[730, 390]} text="SMOOTH LANDING?" p={b - 3} hold={3} size={50} />
      <Wash c="#b5faff" o={0.36 * seg(b, 11, 11.8)} />
    </>
  );
};

const S09Harbor: FC<ShotProps> = ({t, b}) => {
  const land = ramp(b, 5, 10.5, 0, 1, outBack);
  return (
    <>
      <rect width={1920} height={1080} fill="#194662" />
      <DeepSpace t={t} seed={50} nebula={0.22} />
      <LumiWorld x={1450} y={140} t={t} s={0.37} />
      <path d="M0,760 Q500,680 960,760 T1920,730 L1920,1080 L0,1080Z" fill="#204b5e" />
      <path d="M0,835 Q960,760 1920,830" fill="none" stroke="#96ffe4" strokeWidth={10} opacity={0.7} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <g key={i} transform={`translate(${150 + i * 270} 0)`}>
          <path d={`M-45,790 L-30,${480 - (i % 3) * 90} Q0,${430 - (i % 3) * 90} 30,${480 - (i % 3) * 90} L45,790Z`} fill={i % 2 ? '#3d397f' : '#276878'} stroke="#213457" strokeWidth={7} />
          <path d={`M0,${505 - (i % 3) * 90} L0,790`} stroke={i % 2 ? '#ff8fd8' : '#90fff0'} strokeWidth={7} opacity={0.7 + 0.2 * Math.sin(t * 3 + i)} />
          {Array.from({length: 4}, (_, j) => <circle key={j} cx={-55 + j * 36} cy={750 - j * 50} r={5} fill="#fff2a1" opacity={0.7} />)}
        </g>
      ))}
      <ellipse cx={960} cy={920} rx={480} ry={70} fill="#101b3d" stroke="#7ff4ff" strokeWidth={8} />
      <ellipse cx={960} cy={920} rx={340} ry={44} fill="none" stroke="#ff88d8" strokeWidth={8} />
      <G x={lerp(1450, 960, land)} y={lerp(415, 700, land)} s={lerp(0.58, 0.92, land)} r={-9 + 12 * land * Math.sin(t * 2)}>
        <PrizeShip t={t} flame={1.1 * (1 - land)} />
      </G>
      <Glow x={960} y={840} r={360} c="Cyan" o={0.24 + 0.14 * land} />
      <Wash c="#fff7cd" o={0.5 * seg(b, 10.9, 11.8)} />
    </>
  );
};

const S10LumiWaits: FC<ShotProps> = ({t, b}) => {
  const notice = ramp(b, 3.5, 6, 0, 1, outBack);
  return (
    <>
      <DeepSpace t={t} seed={52} nebula={0.32} />
      <LumiWorld x={1390} y={350} t={t} s={0.63} />
      <path d="M0,900 Q300,785 700,900 T1500,870 T2100,910 L2100,1080 L0,1080Z" fill="#263c68" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${280 + i * 335} ${760 - (i % 2) * 80}) scale(${1 + (i % 3) * 0.12})`}>
          <path d="M-120,0 Q-88,-118 0,-145 Q88,-118 120,0Z" fill={i % 2 ? '#4c4a97' : '#3a638b'} stroke="#182343" strokeWidth={9} />
          <path d="M-120,-6 Q-25,-35 120,-6" fill="none" stroke="#8fffe7" strokeWidth={10} />
          <Glow x={0} y={-95} r={165} c={i % 2 ? 'Pink' : 'Cyan'} o={0.25} />
        </g>
      ))}
      <G x={960} y={690 + 16 * Math.sin(t * 2)} s={1.45}>
        <LumiFriend x={0} y={0} t={t} s={1.08} mood={notice > 0.5 ? 'wow' : 'happy'} />
      </G>
      <G x={1440} y={380} s={0.45 + 0.17 * notice} o={0.8}>
        <PrizeShip t={t} flame={0.48} />
      </G>
      <Say at={[1240, 370]} to={[1050, 600]} text="THAT'S THEM!" p={b - 5} hold={3.5} size={55} shout />
      <Glow x={960} y={700} r={340} c="Gold" o={0.22 + 0.2 * notice} />
    </>
  );
};

const S11Reunion: FC<ShotProps> = ({t, b}) => {
  const hug = ramp(b, 2.5, 5.5, 0, 1, outBack);
  return (
    <>
      <rect width={1920} height={1080} fill="#20234b" />
      <LumiWorld x={1550} y={180} t={t} s={0.46} />
      <path d="M0,790 Q960,680 1920,790 L1920,1080 L0,1080Z" fill="#33406d" />
      <ellipse cx={960} cy={910} rx={720} ry={130} fill="#6a5099" />
      <G x={lerp(620, 790, hug)} y={790 + 14 * Math.sin(t * 5)} s={1.28}>
        <AndyFigure f={{t, mouth: 'grin', happy: hug > 0.4, sparkle: 0.9, blush: 0.6}} pose={mixPose(POSES.cheer, {...POSES.cheer, lean: 6}, hug)} />
      </G>
      <G x={lerp(1260, 1090, hug)} y={650 + 12 * Math.sin(t * 3 + 1)} s={1.18} r={lerp(-10, 8, hug)}>
        <LumiFriend x={0} y={0} t={t} s={1.04} mood="happy" glow={1} />
      </G>
      <BoltAt x={1500 - 120 * hug} y={850} t={t} s={0.96} arms={165} tilt={10 * Math.sin(t * 5)} />
      <Glow x={960} y={590} r={600} c="Gold" o={0.38 + hug * 0.34} />
      <Say at={[500, 220]} to={[790, 470]} text="LUMI!" p={b - 1} hold={3} size={74} shout />
      <Say at={[1370, 225]} to={[1180, 450]} text="YOU CAME!" p={b - 5} hold={3.6} size={62} />
      {Array.from({length: 9}, (_, i) => <Sparkle key={i} x={520 + i * 115} y={420 + 36 * Math.sin(t * 3 + i)} r={10 + 12 * Math.abs(Math.sin(t * 4 + i))} c={i % 2 ? '#fff' : '#ffe78a'} rot={t * 50 + i * 18} />)}
    </>
  );
};

const S12WelcomeWalk: FC<ShotProps> = ({t, b}) => {
  const march = b / 12;
  return (
    <>
      <DeepSpace t={t} seed={58} nebula={0.15} />
      <LumiWorld x={1590} y={180} t={t} s={0.37} />
      <path d="M0,850 Q960,690 1920,850 L1920,1080 L0,1080Z" fill="#23204f" />
      <path d="M0,930 Q960,790 1920,930" fill="none" stroke="#ff9bd6" strokeWidth={14} opacity={0.85} />
      {Array.from({length: 8}, (_, i) => (
        <g key={i} transform={`translate(${80 + i * 250},${650 + 25 * Math.sin(t * 2 + i)})`}>
          <path d="M0,170 L0,-100 M-62,-58 L0,-128 L62,-58" fill="none" stroke="#463b82" strokeWidth={18} strokeLinecap="round" />
          <circle cy={-146} r={36} fill={i % 2 ? '#ff84d2' : '#75f4ff'} />
          <Glow x={0} y={-146} r={110} c={i % 2 ? 'Pink' : 'Cyan'} o={0.45} />
        </g>
      ))}
      <G x={lerp(-170, 680, seg(march, 0, 1))} y={870 + 10 * Math.abs(Math.sin(t * 6))} s={0.82}>
        <AndyFigure f={{t, happy: true, mouth: 'grin'}} pose={{...POSES.stand, armL: [22 + 18 * Math.sin(t * 5), 10], armR: [22 + 18 * Math.sin(t * 5 + 2), 10], legL: [12 * Math.sin(t * 5), 0], legR: [-12 * Math.sin(t * 5), 0]}} />
      </G>
      <G x={lerp(410, 1120, seg(march + 0.18, 0, 1))} y={870 + 8 * Math.abs(Math.sin(t * 6 + 1))} s={0.94}>
        <LumiFriend x={0} y={0} t={t} s={0.6} mood="happy" />
      </G>
      <BoltAt x={lerp(910, 1480, seg(march + 0.35, 0, 1))} y={875} t={t} s={0.65} arms={90} tilt={6 * Math.sin(t * 6)} />
      <PartyAlien x={1700} y={870} t={t} seed={4} s={0.78} />
      <Txt x={960} y={120} size={43} fill="#fff2c5" spacing={6}>
        TONIGHT, THE STARS ARE OURS
      </Txt>
      <Say at={[1510, 280]} to={[1430, 570]} text="THIS WAY!" p={b - 2} hold={3} size={50} />
    </>
  );
};

export const ACT2: Cue[] = [
  [12, S07HomeReveal],
  [12, S08RingDive],
  [12, S09Harbor],
  [12, S10LumiWaits],
  [12, S11Reunion],
  [12, S12WelcomeWalk],
];
