import type {FC} from 'react';
import {AndyShipFront, AndyShipRear, AndyShipSide, PrizeShip} from '../../race/ships';
import {Cam, FocusLines, G, Glow, INK, Say, Sparkle, Streaks, Txt, Wash} from '../../race/kit';
import {lerp, out3, pulse, ramp, seg} from '../../race/time';
import {AndySpacePortrait, BoltAt, CockpitWindow, LumiFriend} from '../cast';
import {DeepSpace, LumiWorld} from '../world';
import type {Cue, ShotProps} from '../types';

const S20RooftopLaunch: FC<ShotProps> = ({t, b}) => {
  const leave = ramp(b, 5, 11, 0, 1, out3);
  return (
    <>
      <rect width={1920} height={1080} fill="#100b30" />
      <DeepSpace t={t} seed={72} nebula={0.22} />
      <path d="M0,760 Q960,650 1920,760 L1920,1080 L0,1080Z" fill="#262054" />
      <path d="M0,780 Q960,680 1920,780" fill="none" stroke="#ff55ce" strokeWidth={12} />
      <G x={lerp(900, 1180, leave)} y={lerp(640, 310, leave)} s={lerp(0.9, 1.14, leave)} r={-4 - 7 * leave}>
        <PrizeShip t={t} flame={0.34 + 1.05 * leave} />
      </G>
      <G x={lerp(1240, 1570, leave)} y={lerp(685, 535, leave)} s={0.72} o={1 - leave * 0.6}>
        <LumiFriend x={0} y={0} t={t} s={0.55} mood="happy" />
      </G>
      <G x={580} y={900} s={0.72}>
        <AndySpacePortrait x={0} y={0} t={t} s={0.72} face={{happy: true, mouth: 'grin'}} wave />
      </G>
      <BoltAt x={1380} y={910} t={t} s={0.6} arms={165} />
      <Say at={[450, 225]} to={[670, 490]} text="ONE MORE FLIGHT!" p={b - 3} hold={3} size={49} />
      <Wash c="#fff3bf" o={0.48 * seg(b, 11.2, 11.9)} />
    </>
  );
};

const S21Chase: FC<ShotProps> = ({t, b}) => {
  const speed = 0.7 + 0.3 * pulse(b, 3);
  return (
    <>
      <DeepSpace t={t} seed={81} nebula={0.2} />
      <Streaks t={t * 3.5} n={56} speed={2300} color="#c6faff" o={0.72} len={460} seed={8} />
      <Cam x={960 + 90 * Math.sin(t * 0.55)} y={545 + 35 * Math.sin(t * 1.1)} z={1.04 + 0.05 * speed} rot={4 * Math.sin(t * 0.7)}>
        <G x={960} y={610} s={1.32 + 0.08 * Math.sin(t * 2)} r={8 * Math.sin(t * 1.5)}>
          <AndyShipRear p={{t, flame: 1.05, boost: true, face: null, bolt: {eyes: 'happy', mouth: 'open'}, bank: 8 * Math.sin(t * 2)}} />
        </G>
        <LumiWorld x={1450} y={280} t={t} s={0.28} />
        <FocusLines t={t} cx={960} cy={600} n={35} inner={500} color="#fff" o={0.2} rate={12} />
      </Cam>
      <Txt x={960} y={120} size={45} fill="#ddfaff" spacing={7}>
        JUST THE THREE OF US
      </Txt>
    </>
  );
};

const S22CockpitDance: FC<ShotProps> = ({t, b}) => {
  const joy = pulse(b, 5);
  return (
    <>
      <DeepSpace t={t} seed={84} nebula={0.16} />
      <Cam x={960 + 22 * Math.sin(t * 0.8)} y={530} z={1.04 + 0.06 * joy} rot={2 * Math.sin(t * 1.5)}>
        <G x={960} y={560} s={1.12}>
          <CockpitWindow t={t} outside="stars" />
        </G>
        <G x={950} y={830} s={0.8} r={20 * Math.sin(t * 3)}>
          <LumiFriend x={0} y={0} t={t} s={0.64} mood="happy" />
        </G>
        <Sparkle x={490} y={230} r={25} c="#fff5c3" rot={t * 50} />
        <Say at={[1370, 235]} to={[1140, 440]} text="AFTER-PARTY?" p={b - 2} hold={3.5} size={51} />
        <Say at={[1360, 210]} to={[1140, 440]} text="SPACE PARTY!" p={b - 6} hold={3.2} size={51} shout />
        <Glow x={950} y={500} r={780} c="Violet" o={0.12 + 0.08 * joy} />
      </Cam>
    </>
  );
};

const S23NebulaGlide: FC<ShotProps> = ({t, b}) => {
  const drift = ramp(b, 0, 12, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={90} nebula={1.3} />
      {Array.from({length: 7}, (_, i) => (
        <ellipse key={i} cx={470 + i * 195 + 40 * Math.sin(t * 0.4 + i)} cy={510 + 110 * Math.sin(t * 0.5 + i)} rx={300 + i * 45} ry={170 + i * 30} fill={i % 2 ? '#f34ebe' : '#2ad9e2'} opacity={0.07} transform={`rotate(${i * 13 - 38} ${470 + i * 195} 510)`} />
      ))}
      <Cam x={lerp(1250, 860, drift)} y={540 + 30 * Math.sin(t * 0.5)} z={1.03 + 0.07 * drift} rot={3 * Math.sin(t * 0.8)}>
        <G x={lerp(330, 960, drift)} y={550 + 35 * Math.sin(t * 1.8)} s={lerp(0.64, 1.06, drift)} r={7 * Math.sin(t * 1.4)}>
          <AndyShipSide p={{t, flame: 0.9, face: {happy: true, mouth: 'grin', sparkle: 0.7}, bolt: {eyes: 'happy', mouth: 'smile'}}} />
        </G>
        <Sparkle x={1260} y={340} r={37} c="#fff7d1" rot={t * 60} />
        <LumiFriend x={1420} y={720} t={t} s={0.22} mood="happy" glow={0.8} />
      </Cam>
      <Glow x={960} y={510} r={920} c="Violet" o={0.18} />
    </>
  );
};

const S24MantaFlyby: FC<ShotProps> = ({t, b}) => {
  const pass = ramp(b, 4, 10, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={96} nebula={0.7} />
      <G x={lerp(1460, 600, pass)} y={lerp(320, 480, pass)} s={lerp(0.9, 1.9, pass)} r={12 * Math.sin(t)}>
        <path d="M-200,0 Q-100,-100 0,-42 Q100,-100 200,0 Q125,-20 62,62 Q0,100 -62,62 Q-125,-20 -200,0Z" fill="#70d9dc" stroke={INK} strokeWidth={8} />
        <path d="M-170,0 Q-75,16 0,60 Q75,16 170,0" fill="none" stroke="#c6fff0" strokeWidth={7} />
        <circle cx={0} cy={-20} r={18} fill="#ffe27a" />
        <Glow x={0} y={0} r={240} c="Cyan" o={0.48} />
      </G>
      <Cam x={960} y={550} z={1.07 + 0.06 * pass}>
        <G x={1000} y={660} s={1.02} r={5 * Math.sin(t * 1.4)}>
          <PrizeShip t={t} flame={0.96} />
        </G>
        <G x={980} y={605} s={0.5}>
          <AndySpacePortrait x={0} y={0} t={t} s={0.57} face={{happy: true, mouth: 'grin'}} />
        </G>
      </Cam>
      <Say at={[440, 230]} to={[725, 460]} text="LOOK AT THAT!" p={b - 5} hold={3} size={54} />
      <Sparkle x={990} y={390} r={40} c="#fff" rot={t * 70} />
    </>
  );
};

const S25CometDance: FC<ShotProps> = ({t, b}) => {
  const orbit = t * 1.1;
  return (
    <>
      <DeepSpace t={t} seed={100} nebula={0.35} />
      <Cam x={960} y={540} z={1.02 + 0.06 * pulse(b, 4)} rot={4 * Math.sin(t * 0.8)}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <G key={i} x={960 + 430 * Math.cos(orbit + (i * Math.PI) / 3)} y={520 + 220 * Math.sin(orbit + (i * Math.PI) / 3)} s={0.26 + 0.08 * (i % 2)}>
            <LumiFriend x={0} y={0} t={t + i * 0.2} s={1} mood={i % 2 ? 'happy' : 'wow'} glow={0.8} />
          </G>
        ))}
        <G x={960} y={550 + 12 * Math.sin(t * 4)} s={0.8}>
          <AndyShipFront p={{t, face: {happy: true, mouth: 'grin'}, bolt: {eyes: 'star', mouth: 'open'}, flame: 0.8, boost: true, bank: 4 * Math.sin(t)}} />
        </G>
        <Glow x={960} y={530} r={630} c="Gold" o={0.15} />
      </Cam>
      <Txt x={960} y={125} size={43} fill="#fff5cf" spacing={6}>
        THE GALAXY IS OUR DANCE FLOOR
      </Txt>
    </>
  );
};

const S26QuietOrbit: FC<ShotProps> = ({t, b}) => {
  const reveal = ramp(b, 5, 11, 0, 1, out3);
  return (
    <>
      <DeepSpace t={t} seed={108} nebula={0.45} />
      <LumiWorld x={lerp(1550, 1210, reveal)} y={lerp(690, 540, reveal)} t={t} s={lerp(0.2, 0.72, reveal)} />
      <Cam x={960 - 70 * Math.sin(t * 0.3)} y={540} z={1.03 + 0.05 * reveal}>
        <G x={650} y={530 + 15 * Math.sin(t * 1.6)} s={0.86}>
          <PrizeShip t={t} flame={0.34} />
        </G>
        <G x={1400} y={390} s={0.72}>
          <LumiFriend x={0} y={0} t={t} s={0.55} mood="soft" />
        </G>
        <Glow x={1380} y={410} r={460} c="Gold" o={0.12 + 0.14 * reveal} />
        <Say at={[960, 220]} to={[1320, 385]} text="ONE LAST LITTLE LOOP?" p={b - 4} hold={4} size={51} />
      </Cam>
      <Wash c="#f7fcff" o={0.48 * seg(b, 11.4, 11.9)} />
    </>
  );
};

export const ACT4: Cue[] = [
  [12, S20RooftopLaunch],
  [12, S21Chase],
  [12, S22CockpitDance],
  [12, S23NebulaGlide],
  [12, S24MantaFlyby],
  [12, S25CometDance],
  [12, S26QuietOrbit],
];
