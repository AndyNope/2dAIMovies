import type {FC} from 'react';
import {AndyFigure, mixPose, POSES} from '../../race/cast';
import {Cam, G, Glow, Say, Sparkle, Txt, Wash} from '../../race/kit';
import {lerp, out3, pulse, ramp, seg} from '../../race/time';
import {AndySpacePortrait, BoltAt, LumiFriend, PartyAlien, StarConfetti} from '../cast';
import {PartyPalace} from '../world';
import type {Cue, ShotProps} from '../types';

const S13ClubReveal: FC<ShotProps> = ({t, b}) => {
  const light = ramp(b, 1, 8, 0, 1, out3);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960 + 35 * Math.sin(t * 0.55)} y={570 - 35 * light} z={1.04 + 0.06 * light}>
        <G x={960} y={940} s={1.04}>
          <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.7}} pose={POSES.cheer} />
        </G>
        <LumiFriend x={1280} y={705} t={t} s={0.82} mood="happy" />
        <BoltAt x={690} y={840} t={t} s={0.85} arms={155} />
        {[0, 1, 2, 3].map((i) => <PartyAlien key={i} x={290 + i * 440} y={1000} t={t} seed={i + 11} s={0.65} />)}
        <Txt x={960} y={115} size={48} fill="#fff" spacing={8} o={light}>
          STARLIGHT CLUB
        </Txt>
        <Glow x={960} y={730} r={620} c="Hot" o={0.18 + 0.12 * Math.sin(t * 4)} />
      </Cam>
    </>
  );
};

const S14DanceFloor: FC<ShotProps> = ({t, b}) => {
  const beat = pulse(b, 8);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960 + 90 * Math.sin(t * 0.7)} y={810 + 24 * Math.sin(t * 2)} z={1.05 + 0.03 * beat} rot={4 * Math.sin(t * 0.7)}>
        {[0, 1, 2, 3, 4, 5].map((i) => <PartyAlien key={i} x={170 + i * 300} y={880 - (i % 2) * 120} t={t} seed={i + 20} s={0.8 + (i % 3) * 0.12} />)}
        <G x={840} y={870} s={0.96} r={12 * Math.sin(t * 4)}>
          <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.5}} pose={{...POSES.cheer, armL: [120 + 20 * Math.sin(t * 8), 35], armR: [145 + 22 * Math.sin(t * 8 + 1), 12], lean: 7 * Math.sin(t * 4)}} />
        </G>
        <LumiFriend x={1115} y={710} t={t} s={0.78} mood="happy" r={360 * t} />
        <BoltAt x={1335} y={850} t={t} s={0.72} arms={155 + 20 * Math.sin(t * 9)} tilt={18 * Math.sin(t * 4)} />
        <Glow x={960} y={850} r={660} c="Pink" o={0.16 + 0.22 * beat} />
      </Cam>
      <StarConfetti x={960} y={300} t={t} count={16} seed={23} />
    </>
  );
};

const S15LumiSpin: FC<ShotProps> = ({t, b}) => {
  const spin = ramp(b, 1, 10, 0, 1, out3);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960} y={580} z={1.2 + 0.12 * spin} rot={-7 * Math.sin(t * 0.9)}>
        <G x={950} y={620} s={2.2 + 0.18 * Math.sin(t * 5)} r={360 * spin}>
          <LumiFriend x={0} y={0} t={t} s={1} mood="happy" glow={1} />
        </G>
        <G x={540} y={820} s={0.8}>
          <AndySpacePortrait x={0} y={0} t={t} s={0.78} face={{happy: true, mouth: 'grin', sparkle: 1, blush: 0.8}} wave />
        </G>
        <G x={1420} y={820} s={0.8}>
          <BoltAt x={0} y={0} t={t} s={0.92} arms={150} />
        </G>
        {Array.from({length: 12}, (_, i) => <Sparkle key={i} x={960 + 430 * Math.cos(i * Math.PI / 6 + t)} y={570 + 330 * Math.sin(i * Math.PI / 6 + t)} r={14 + 14 * Math.abs(Math.sin(t * 4 + i))} c={i % 2 ? '#fff' : '#ffe27a'} rot={t * 85 + i * 30} />)}
        <Txt x={960} y={140} size={52} fill="#fff2d6" spacing={6}>
          LUMI'S BACK!
        </Txt>
      </Cam>
    </>
  );
};

const S16AndyDance: FC<ShotProps> = ({t, b}) => {
  const turn = 22 * Math.sin(t * 3.2);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960 + 160 * Math.sin(t * 0.8)} y={580 + 18 * Math.sin(t * 2)} z={1.22 + 0.05 * pulse(b, 5)} rot={-turn * 0.18}>
        <Glow x={950} y={550} r={640} c="Pink" o={0.26 + 0.12 * Math.sin(t * 4)} />
        <G x={930} y={1010 + 10 * Math.sin(t * 8)} s={1.55} r={turn}>
          <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.9, blush: 0.6}} pose={{...POSES.cheer, armL: [148 + 18 * Math.sin(t * 8), 26], armR: [118 + 20 * Math.sin(t * 8 + 2), 42], legL: [12 * Math.sin(t * 5), 5], legR: [-12 * Math.sin(t * 5), 5], lean: 8 * Math.sin(t * 4)}} />
        </G>
        <G x={340} y={710} s={0.55}>
          <AndySpacePortrait x={0} y={0} t={t} s={0.68} face={{happy: true, mouth: 'grin', sparkle: 0.8}} wave />
        </G>
        <Say at={[1400, 230]} to={[1060, 400]} text="LET'S GO!" p={b - 4} hold={4} size={55} shout />
        <StarConfetti x={880} y={240} t={t} count={15} seed={70} />
      </Cam>
    </>
  );
};

const S17BoltBreakdance: FC<ShotProps> = ({t, b}) => {
  const flip = ramp(b, 1.5, 10.5, 0, 1, out3);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960} y={780} z={1.05 + 0.13 * flip} rot={8 * Math.sin(t * 1.6)}>
        <ellipse cx={960} cy={890} rx={600} ry={170} fill="#0c1234" stroke="#53eaff" strokeWidth={13} />
        <ellipse cx={960} cy={890} rx={390} ry={100} fill="none" stroke="#ff56c9" strokeWidth={12} />
        <G x={960} y={800 + 40 * Math.sin(t * 7)} s={1.16} r={lerp(0, 360, flip)}>
          <BoltAt x={0} y={0} t={t} s={1.25} eyes={flip > 0.65 ? 'star' : 'happy'} arms={150} tilt={32 * Math.sin(t * 7)} />
        </G>
        {[0, 1, 2, 3].map((i) => <PartyAlien key={i} x={420 + i * 360} y={1020} t={t} seed={i + 28} s={0.65} />)}
        <Txt x={960} y={195} size={72} fill="#ffe27a" stroke="#44217f" sw={10} spacing={8}>
          BOLT'S GOT MOVES!
        </Txt>
        <Sparkle x={300 + 1320 * (0.5 + 0.5 * Math.sin(t * 5))} y={440} r={35} c="#fff" rot={t * 75} />
      </Cam>
    </>
  );
};

const S18GroupChoreo: FC<ShotProps> = ({t, b}) => {
  const swing = 15 * Math.sin(t * 4);
  return (
    <>
      <PartyPalace t={t} />
      <G x={560} y={920} s={0.92} r={-swing}>
        <AndyFigure f={{t, happy: true, mouth: 'grin'}} pose={{...POSES.cheer, armL: [140 + swing, 20], armR: [135 - swing, 24], lean: swing * 0.18}} />
      </G>
      <LumiFriend x={960} y={770} t={t} s={0.96} mood="happy" r={swing} />
      <BoltAt x={1275} y={885} t={t} s={0.86} arms={130 + swing} tilt={swing} />
      {[0, 1, 2, 3, 4].map((i) => <PartyAlien key={i} x={170 + i * 390} y={1050} t={t} seed={i + 44} s={0.5 + (i % 2) * 0.12} />)}
      <Cam x={960 + 120 * Math.sin(t * 0.6)} y={570} z={1.08 + 0.05 * pulse(b, 6)} rot={3 * Math.sin(t * 0.7)}>
        <Glow x={960} y={600} r={780} c="Violet" o={0.12} />
      </Cam>
      <StarConfetti x={980} y={170} t={t} count={22} seed={42} />
    </>
  );
};

const S19PartyPop: FC<ShotProps> = ({t, b}) => {
  const pop = seg(b, 2, 3);
  return (
    <>
      <PartyPalace t={t} />
      <Cam x={960} y={610} z={1.02 + 0.04 * pulse(b, 5)}>
        <G x={960} y={870} s={1.03}>
          <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.9}} pose={POSES.cheer} />
        </G>
        <LumiFriend x={1220} y={650} t={t} s={0.9} mood="happy" r={15 * Math.sin(t * 4)} />
        <BoltAt x={700} y={860} t={t} s={0.79} arms={160} />
        {[0, 1, 2, 3, 4, 5].map((i) => <PartyAlien key={i} x={160 + i * 320} y={1050} t={t} seed={i + 61} s={0.58} />)}
        <StarConfetti x={960} y={190} t={t} count={38} seed={55} />
        <Glow x={960} y={700} r={850} c="Hot" o={0.24 + 0.13 * pop} />
        <Say at={[960, 230]} to={[980, 500]} text="BEST NIGHT EVER!" p={b - 4} hold={4} size={67} shout />
        <Wash c="#fff5ce" o={0.32 * seg(b, 11.3, 11.8)} />
      </Cam>
    </>
  );
};

const S20RooftopCheers: FC<ShotProps> = ({t, b}) => {
  const lift = ramp(b, 1, 7, 0, 1, out3);
  return (
    <>
      <PartyPalace t={t} />
      <G x={960} y={835} s={0.92}>
        <AndyFigure f={{t, happy: true, mouth: 'grin', sparkle: 0.9}} pose={mixPose(POSES.cheer, {...POSES.cheer, lean: -5}, 0.5 + 0.2 * Math.sin(t * 2))} />
      </G>
      <LumiFriend x={1210} y={640} t={t} s={0.76} mood="happy" r={12 * Math.sin(t * 4)} />
      <BoltAt x={700} y={850} t={t} s={0.79} arms={165} tilt={8 * Math.sin(t * 4)} />
      {[0, 1, 2].map((i) => <PartyAlien key={i} x={320 + i * 640} y={1040} t={t} seed={i + 82} s={0.56} />)}
      {[0, 1, 2, 3].map((i) => {
        const x = 330 + i * 430;
        const y = 140 + 38 * Math.sin(t * 2 + i);
        const k = seg(b, 1 + i * 1.7, 3 + i * 1.7);
        return (
          <g key={i} opacity={1 - seg(b, 4 + i * 1.7, 7 + i * 1.7)}>
            <path d={`M${x},${y + 250 * k} L${x},${y}`} stroke="#ffe8a3" strokeWidth={7} opacity={0.8} />
            <Glow x={x} y={y} r={170} c={i % 2 ? 'Cyan' : 'Pink'} o={0.3 * lift} />
            {Array.from({length: 9}, (_, j) => <Sparkle key={j} x={x + 95 * Math.cos((j * Math.PI) / 4)} y={y + 95 * Math.sin((j * Math.PI) / 4)} r={6 + 7 * Math.sin(t * 5 + j)} c={i % 2 ? '#aef8ff' : '#ffe59c'} rot={t * 75 + j * 30} />)}
          </g>
        );
      })}
      <StarConfetti x={960} y={180} t={t} count={25} seed={82} />
      <Say at={[960, 220]} to={[980, 500]} text="TO FRIENDS!" p={b - 3} hold={3} size={62} shout />
    </>
  );
};

export const ACT3: Cue[] = [
  [12, S13ClubReveal],
  [12, S14DanceFloor],
  [12, S15LumiSpin],
  [12, S16AndyDance],
  [12, S17BoltBreakdance],
  [12, S18GroupChoreo],
  [12, S19PartyPop],
  [12, S20RooftopCheers],
];
