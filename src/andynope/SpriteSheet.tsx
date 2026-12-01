import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Bubble, R, Screen, T} from './engine';
import {
  Andy,
  AndyBack,
  Bike,
  BikeBack,
  Bolt,
  Drone,
  Lumi,
  Nimbus,
  NimbusBack,
  Portrait,
  Warden,
  type AndyPose,
  type BoltMood,
  type Face,
  type LumiMood,
} from './sprites';

const POSES: AndyPose[] = ['idle', 'walk', 'run', 'rungun', 'aim', 'jump', 'fall', 'cheer', 'sad', 'carry'];
const FACES: Face[] = ['neutral', 'soft', 'happy', 'wow', 'det', 'shout', 'sad', 'cry', 'crysmile', 'blink'];
const LUMI: LumiMood[] = ['ok', 'happy', 'wow', 'sad', 'weak', 'off'];
const BOLT: BoltMood[] = ['off', 'on', 'happy', 'alert', 'sad', 'love'];

/** Review aid: every character and pose on one sheet. Frame 0: cast, frame 1: faces. */
export const SpriteSheet: FC = () => {
  const page = useCurrentFrame();
  const f = 12;
  return (
    <AbsoluteFill>
      <Screen bg="#3a4468">
        {page === 0 ? (
          <>
            {POSES.map((pose, i) => (
              <g key={pose}>
                <Andy x={26 + i * 46} y={84} f={f + i * 3} pose={pose} z={2} />
                <T t={pose.toUpperCase()} x={26 + i * 46} y={90} al="c" />
              </g>
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Andy key={i} x={20 + i * 26} y={140} f={i * 3} pose="walk" />
            ))}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <Andy key={i} x={250 + i * 28} y={140} f={i * 2} pose="run" />
            ))}
            <AndyBack x={24} y={200} f={f} z={2} />
            {LUMI.map((mood, i) => (
              <Lumi key={mood} x={70 + i * 34} y={170} f={f} mood={mood} z={2} still />
            ))}
            {BOLT.map((mood, i) => (
              <Bolt key={mood} x={66 + i * 40} y={262} f={f} mood={mood} z={2} arms={i === 2 ? 'up' : i === 3 ? 'punch' : 'down'} core={i > 0} />
            ))}
            <Drone x={300} y={176} f={f} z={2} />
            <Drone x={350} y={176} f={f} z={1} />
            <Drone x={380} y={176} f={f} z={1} alive={false} />
            <Bike x={330} y={262} f={f} z={2} />
            <BikeBack x={430} y={262} f={f} z={2} />
            <Nimbus x={420} y={170} f={f} />
          </>
        ) : null}
        {page === 1 ? (
          <>
            {FACES.map((face, i) => (
              <g key={face}>
                <Portrait x={50 + (i % 5) * 95} y={62 + Math.floor(i / 5) * 130} f={40} face={face} z={1} />
                <T t={face.toUpperCase()} x={50 + (i % 5) * 95} y={118 + Math.floor(i / 5) * 130} al="c" />
              </g>
            ))}
          </>
        ) : null}
        {page === 2 ? (
          <>
            <Warden x={90} y={120} z={1} eye={1} />
            <Warden x={250} y={120} z={1} eye={2} dmg={3} core />
            <NimbusBack x={400} y={60} f={f} />
            <Nimbus x={400} y={140} f={f + 20} happy />
            <R x={330} y={170} w={150} h={100} c="#20253f" />
            <T t="THE QUICK BROWN FOX JUMPS" x={334} y={176} />
            <T t="OVER THE LAZY DOG 0123456789" x={334} y={186} />
            <T t="HI! WHY? IT'S OK, 50% - A+B: ♥★→▲⌂♪■□" x={334} y={196} />
            <Bubble f={40} from={0} to={99} x={350} y={250} lines={['A FALLEN STAR?!', 'LET US GO.']} />
            <Bubble f={40} from={0} to={99} x={460} y={236} lines={['BEEP!']} dir={-1} tone="robot" />
            <Bubble f={40} from={0} to={99} x={420} y={208} lines={['★ → ⌂']} tone="star" below />
          </>
        ) : null}
      </Screen>
    </AbsoluteFill>
  );
};
