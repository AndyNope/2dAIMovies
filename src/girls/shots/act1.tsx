import type {FC} from 'react';
import {AndyFigure, mixPose, POSES} from '../../race/cast';
import {AndyShipSide, PrizeShip} from '../../race/ships';
import {Cam, FocusLines, G, Glow, Say, Sparkle, Streaks, Txt, Wash} from '../../race/kit';
import {lerp, out3, outBack, pulse, ramp, seg} from '../../race/time';
import {AndySpacePortrait, BoltAt, CockpitWindow, LumiFriend} from '../cast';
import {DeepSpace, LumiWorld} from '../world';
import type {Cue, ShotProps} from '../types';

const S01PrizeShip: FC<ShotProps> = ({t, b}) => {
  const rise = ramp(b, 1, 8, 0, 1, out3);
  return (
    <>
      <rect width={1920} height={1080} fill="#161035" />
      <DeepSpace t={t} seed={4} />
      <path d="M0,792 L1920,792 L2130,1080 L-210,1080Z" fill="#22224d" />
      <path d="M0,800 L1920,800" stroke="#7cf4ff" strokeWidth={8} opacity={0.7} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <path d={`M${120 + i * 340},0 L${120 + i * 340},780`} stroke="#39336c" strokeWidth={18} />
          <path d={`M${120 + i * 340},0 L${120 + i * 340},${780 - rise * 170}`} stroke="#7ff4ff" strokeWidth={7} opacity={0.75} />
        </g>
      ))}
      <Glow x={980} y={470} r={760} c="Cyan" o={0.34 + 0.15 * Math.sin(t * 2)} />
      <G x={960} y={530 - rise * 34} s={1.16 + 0.04 * Math.sin(t * 1.4)} r={-3 + 2 * Math.sin(t * 1.1)}>
        <PrizeShip t={t} flame={0.18 + rise * 0.2} />
      </G>
      <G x={510} y={972 + 8 * Math.sin(t * 3)} s={0.86}>
        <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.65, blush: 0.4}} pose={mixPose(POSES.stand, POSES.cheer, 0.45 + 0.12 * Math.sin(t * 2))} />
      </G>
      <BoltAt x={1420} y={870} t={t} s={1.02} arms={145} />
      <Say at={[592, 208]} to={[540, 540]} text="WE WON!" p={b - 1} hold={3} size={64} shout />
      <Txt x={960} y={126} size={42} fill="#c8f9ff" spacing={8}>
        THE STARSHIP IS THEIRS
      </Txt>
      <Sparkle x={1420} y={280} r={27} c="#fff3ac" rot={t * 60} />
    </>
  );
};

const S02HoloMessage: FC<ShotProps> = ({t, b}) => (
  <>
    <DeepSpace t={t} seed={7} nebula={0.3} />
    <Cam x={960 + 90 * Math.sin(t * 0.5)} y={540 - 30 * Math.sin(t * 0.7)} z={1.04 + 0.04 * Math.sin(t * 0.6)}>
      <G x={960} y={660} s={1.24}>
        <PrizeShip t={t} flame={0.22} />
      </G>
      <G x={970} y={400 + 20 * Math.sin(t * 2)} s={1.24}>
        <ellipse rx={270} ry={190} fill="#112955" stroke="#7ff4ff" strokeWidth={8} opacity={0.88} />
        <ellipse rx={248} ry={170} fill="#16224d" stroke="#ff8fd8" strokeWidth={4} strokeDasharray="12 16" />
        <LumiFriend x={0} y={-15} t={t} s={0.76} mood="wow" glow={0.9} />
      </G>
      <Sparkle x={730} y={190} r={28} c="#b9faff" rot={t * 48} />
      <Say at={[1330, 280]} to={[1130, 390]} text="I MISS YOU!" p={b - 1} hold={4} size={58} />
      <Say at={[1325, 245]} to={[1130, 390]} text="COME VISIT!" p={b - 5} hold={3.5} size={54} shout />
      <FocusLines t={t} cx={960} cy={420} n={28} inner={330} color="#7ff4ff" o={0.2} rate={7} />
    </Cam>
  </>
);

const S03ChartRoom: FC<ShotProps> = ({t, b}) => {
  const k = ramp(b, 2, 9, 0, 1, out3);
  return (
    <>
      <rect width={1920} height={1080} fill="#101231" />
      <DeepSpace t={t} seed={13} nebula={0.22} />
      <ellipse cx={960} cy={1020} rx={790} ry={118} fill="#17254d" stroke="#413c7d" strokeWidth={14} />
      <G x={960} y={540} s={1.12}>
        <path d="M-440,180 Q-350,-205 0,-235 Q350,-205 440,180 Q0,340 -440,180Z" fill="#20234d" stroke="#7ff4ff" strokeWidth={13} />
        <path d="M-390,150 Q-270,-145 0,-180 Q270,-145 390,150" fill="none" stroke="#ff7dd1" strokeWidth={6} strokeDasharray="16 14" />
        <path d={`M-270,40 Q-80,${-90 - 40 * k} 90,-30 T290,-145`} fill="none" stroke="#ffe27a" strokeWidth={10} strokeDasharray="18 15" />
        <circle cx={-270} cy={40} r={24} fill="#fff" />
        <circle cx={290} cy={-145} r={35} fill="#ffd76a" />
        <LumiFriend x={290} y={-145} t={t} s={0.34} mood="happy" glow={0.6} />
        <G x={-168} y={290} s={0.75}>
          <AndyFigure f={{t, mouth: 'grin', sparkle: 0.4}} pose={{...POSES.fist, armR: [82 + 10 * Math.sin(t * 2), 70]}} />
        </G>
        <BoltAt x={156} y={198} t={t} s={0.78} arms={75} />
      </G>
      <Txt x={960} y={120} size={54} fill="#c5f8ff" spacing={6}>
        DESTINATION: LUMI'S WORLD
      </Txt>
      <Say at={[1320, 225]} to={[1160, 390]} text="SET A COURSE!" p={b - 3} hold={4} size={50} />
      <Glow x={1230} y={360} r={240} c="Gold" o={0.2 + k * 0.18} />
    </>
  );
};

const S04Launch: FC<ShotProps> = ({t, b}) => {
  const launch = ramp(b, 2.5, 8.5, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={3} />
      <path d="M0,810 L1920,810 L1920,1080 L0,1080Z" fill="#222049" />
      <path d="M0,810 Q960,735 1920,810" fill="none" stroke="#5d52a2" strokeWidth={20} />
      <LumiWorld x={1640} y={246} t={t} s={0.45} />
      {Array.from({length: 8}, (_, i) => (
        <path key={i} d={`M${120 + i * 245},0 L${120 + i * 245},${820 - launch * 360}`} stroke={i % 2 ? '#ff4fc6' : '#61efff'} strokeWidth={7} opacity={0.55} />
      ))}
      <Cam y={lerp(770, 360, launch)} z={lerp(1, 1.17, launch)} rot={-3 * Math.sin(t * 1.2) * launch}>
        <G x={lerp(690, 1080, launch)} y={lerp(650, 310, launch)} s={1.25 + 0.12 * launch} r={-5 + 2 * Math.sin(t * 3)}>
          <PrizeShip t={t} flame={0.35 + launch * 0.9} />
        </G>
        {launch > 0.2 ? <Streaks t={t * launch} n={24} speed={900} color="#a8f9ff" o={0.45 * launch} y0={200} y1={1000} len={230} /> : null}
      </Cam>
      <G x={960} y={1000 - 760 * out3(launch)} s={0.62} o={1 - launch * 0.75}>
        <AndyFigure f={{t, mouth: 'grin', happy: true}} pose={POSES.cheer} />
      </G>
      <Wash c="#b6ffff" o={0.65 * seg(b, 10.1, 10.8)} />
    </>
  );
};

const S05Cockpit: FC<ShotProps> = ({t, b}) => {
  const look = seg(b, 4, 7);
  return (
    <>
      <DeepSpace t={t} seed={25} />
      <Cam x={960 + 25 * Math.sin(t)} y={520 + 10 * Math.sin(t * 1.7)} z={1.12 + 0.04 * pulse(b, 4)}>
        <G x={960} y={560 + 16 * Math.sin(t * 1.6)} s={0.98}>
          <CockpitWindow t={t} outside="planet" />
        </G>
        <G x={1500} y={826} s={0.78}>
          <LumiFriend x={0} y={0} t={t} s={0.64} mood="happy" />
        </G>
        <Say at={[424, 232]} to={[748, 415]} text={look > 0.5 ? 'HERE WE COME!' : 'BUCKLE UP!'} p={b - 1.5} hold={4.5} size={54} />
        <Glow x={960} y={530} r={850} c="Cyan" o={0.14} />
      </Cam>
    </>
  );
};

const S06Warp: FC<ShotProps> = ({t, b}) => {
  const warp = ramp(b, 2, 7, 0, 1, outBack);
  return (
    <>
      <DeepSpace t={t} seed={8} nebula={0.1} />
      <FocusLines t={t} cx={920} cy={530} n={82} inner={260 - warp * 130} color="#9cf9ff" o={0.3 + warp * 0.25} rate={24} seed={5} />
      <Streaks t={t * (1 + warp * 5)} n={48} speed={820 + warp * 4200} color="#c6faff" o={0.45 + warp * 0.2} len={520} thick={4} seed={18} />
      <Cam x={960 - 120 * warp} y={530} z={1 + 0.16 * warp} rot={2 * Math.sin(t * 2) * warp}>
        <G x={lerp(1220, 840, warp)} y={560 + 45 * Math.sin(t * 3)} s={1.08 + warp * 0.32} r={-8 + 5 * Math.sin(t * 2)}>
          <PrizeShip t={t} flame={1.15 + warp * 0.5} />
        </G>
        <G x={1040} y={540} s={0.85}>
          <AndyShipSide p={{t, face: {mouth: 'grin', happy: true, sparkle: 0.7}, bolt: {eyes: 'star', mouth: 'open'}, flame: 1.3, boost: true}} />
        </G>
      </Cam>
      <Txt x={960} y={130} size={48} fill="#d9fbff" spacing={8} o={0.7 + 0.3 * Math.sin(t * 8)}>
        SEE YOU SOON, LUMI!
      </Txt>
      <Wash c="#ecfcff" o={0.5 * seg(b, 11.1, 11.8)} />
    </>
  );
};

export const ACT1: Cue[] = [
  [12, S01PrizeShip],
  [12, S02HoloMessage],
  [12, S03ChartRoom],
  [12, S04Launch],
  [12, S05Cockpit],
  [12, S06Warp],
];
