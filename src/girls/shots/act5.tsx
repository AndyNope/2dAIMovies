import type {FC} from 'react';
import {AndyFigure, mixPose, POSES} from '../../race/cast';
import {AndyShipSide, PrizeShip} from '../../race/ships';
import {Cam, G, Glow, INK, Say, Sparkle, Streaks, Txt, Wash} from '../../race/kit';
import {hash, lerp, noise, out3, outBack, ramp, seg} from '../../race/time';
import {BoltAt, CockpitWindow, LumiFriend} from '../cast';
import {DeepSpace, JungleWorld} from '../world';
import type {Cue, ShotProps} from '../types';

const S27Warning: FC<ShotProps> = ({t, b}) => {
  const shake = ramp(b, 3, 8, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={120} nebula={0.12} />
      <Cam x={960 + 24 * Math.sin(t * 7) * shake} y={540 + 18 * Math.sin(t * 9) * shake} z={1.08 + 0.08 * shake} rot={2.5 * Math.sin(t * 5) * shake}>
        <G x={960} y={555} s={1.1}>
          <CockpitWindow t={t} outside="planet" shake={28 * shake} />
        </G>
        <G x={1420} y={340} s={0.37}>
          <LumiFriend x={0} y={0} t={t} s={0.72} mood="wow" glow={1} />
        </G>
        <rect x={1270} y={280} width={280} height={94} rx={24} fill="#301b39" stroke="#ff4d5e" strokeWidth={8} opacity={0.9} />
        <Txt x={1410} y={345} size={42} fill="#ffb5a8" spacing={5}>
          ENGINE ALERT
        </Txt>
        <Say at={[440, 245]} to={[760, 420]} text="THAT'S NOT OUR PLANET!" p={b - 4} hold={3.7} size={47} shout />
        {shake > 0.4 ? <Wash c="#ff434d" o={0.12 + 0.18 * Math.abs(Math.sin(t * 14))} /> : null}
      </Cam>
    </>
  );
};

const S28MeteorScramble: FC<ShotProps> = ({t, b}) => {
  const danger = ramp(b, 1, 9.5, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={122} nebula={0.3} />
      <Cam x={960 + 70 * Math.sin(t * 1.3)} y={540} z={1 + 0.14 * danger} rot={7 * Math.sin(t * 2.4) * danger}>
        {Array.from({length: 22}, (_, i) => {
          const x = ((hash(i, 2) * 2300 - t * (140 + hash(i, 3) * 220 + danger * 360)) % 2400 + 2400) % 2400 - 240;
          const y = 30 + ((hash(i, 4) * 1000 + t * (90 + i * 5)) % 1120);
          const s = 0.3 + hash(i, 5) * (0.75 + danger * 0.65);
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${t * 48 + i * 17}) scale(${s})`}>
              <path d="M-58,-24 L-24,-69 L22,-56 L66,-11 L40,45 L-18,62 L-65,23Z" fill={i % 2 ? '#716a91' : '#a17483'} stroke={INK} strokeWidth={8} />
              <path d="M-20,-45 L15,-34 L28,-6" fill="none" stroke="#e0b0bd" strokeWidth={7} opacity={0.7} />
            </g>
          );
        })}
        <G x={lerp(760, 1090, danger)} y={590 + 38 * noise(t * 4, 2)} s={1.13 + 0.12 * danger} r={-10 + 16 * Math.sin(t * 2) * danger}>
          <AndyShipSide p={{t, flame: 1.15, smoke: danger * 0.65, face: {happy: false, mouth: 'grit', brow: 0.7}, bolt: {eyes: 'wide', mouth: 'o'}}} />
        </G>
        <Streaks t={t * 4} n={27} speed={2600} color="#fff" o={0.52} seed={127} len={350} />
        <Wash c="#fff0d9" o={0.2 * Math.abs(Math.sin(t * 12)) * danger} />
      </Cam>
      <Say at={[390, 260]} to={[790, 445]} text="HOLD ON!" p={b - 6} hold={3} size={64} shout />
    </>
  );
};

const S29JungleDrop: FC<ShotProps> = ({t, b}) => {
  const dive = ramp(b, 1, 10, 0, 1, outBack);
  return (
    <>
      <JungleWorld t={t} />
      <ellipse cx={990} cy={720} rx={710} ry={360} fill="#72f5ba" opacity={0.08} />
      <Cam x={960 + 30 * Math.sin(t * 2)} y={520 + 40 * dive} z={1 + 0.21 * dive} rot={5 * Math.sin(t * 2) * dive}>
        <G x={lerp(400, 960, dive)} y={lerp(-160, 660, dive)} s={lerp(0.55, 1.35, dive)} r={lerp(-25, 16, dive)}>
          <PrizeShip t={t} flame={1.2 * (1 - dive)} />
        </G>
        <path d={`M${lerp(350, 600, dive)},${lerp(80, 460, dive)} Q960,${lerp(450, 740, dive)} ${lerp(1600, 1300, dive)},${lerp(20, 330, dive)}`} fill="none" stroke="#ffb354" strokeWidth={30} opacity={0.72 * (1 - dive * 0.5)} />
        <path d={`M${lerp(350, 600, dive)},${lerp(80, 460, dive)} Q960,${lerp(450, 740, dive)} ${lerp(1600, 1300, dive)},${lerp(20, 330, dive)}`} fill="none" stroke="#fff4b5" strokeWidth={8} opacity={0.9 * (1 - dive)} />
        <Streaks t={t * 5} n={28} speed={1200 + dive * 1200} color="#c7ffe6" o={0.5} seed={130} />
      </Cam>
      <Txt x={960} y={120} size={48} fill="#e1fff0" spacing={7} o={seg(b, 6, 8)}>
        UNKNOWN PLANET
      </Txt>
      <Wash c="#b5ffd5" o={0.68 * seg(b, 10.8, 11.8)} />
    </>
  );
};

const S30CrashLanding: FC<ShotProps> = ({t, b}) => {
  const impact = ramp(b, 2, 4.5, 0, 1, outBack);
  return (
    <>
      <JungleWorld t={t} crash />
      <G x={960} y={760} s={1.24} r={-10 * impact}>
        <PrizeShip t={t} flame={0.1 * (1 - impact)} />
      </G>
      <path d="M300,890 Q960,770 1610,900 L1760,1080 L140,1080Z" fill="#25394b" stroke="#39775c" strokeWidth={15} />
      <path d="M470,900 L610,804 L725,920 M1200,904 L1330,820 L1470,910" fill="none" stroke="#204a43" strokeWidth={25} />
      {impact > 0.12 ? <Glow x={960} y={780} r={560 * (1 - impact * 0.35)} c="Orange" o={0.42 * (1 - impact * 0.55)} /> : null}
      <G x={610} y={1030 + 12 * Math.sin(t * 9)} s={0.6}>
        <AndyFigure f={{t, happy: false, mouth: 'o', sweat: true}} pose={mixPose(POSES.stand, {...POSES.stand, crouch: 20, lean: 7}, impact)} />
      </G>
      <LumiFriend x={960} y={880 - 26 * impact} t={t} s={0.46} mood="wow" glow={0.8} />
      <BoltAt x={1280} y={1000} t={t} s={0.58} eyes={impact > 0.5 ? 'wide' : 'happy'} arms={impact > 0.6 ? 150 : 90} tilt={-12 * impact} />
      <Wash c="#fff4cc" o={0.76 * seg(b, 3, 3.4) * (1 - seg(b, 3.4, 4.1))} />
      <Say at={[420, 230]} to={[670, 640]} text="WE'RE DOWN!" p={b - 5} hold={3} size={59} shout />
    </>
  );
};

export const ACT5: Cue[] = [
  [12, S27Warning],
  [12, S28MeteorScramble],
  [12, S29JungleDrop],
  [12, S30CrashLanding],
];
