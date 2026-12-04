import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {AndyBust, type Bust} from './andy';
import {AndyFigure, Bolt, POSES, Vex, type BoltEyes, type VexEyes} from './cast';
import {G, Stage, Txt} from './kit';
import {AndyShipFront, AndyShipRear, AndyShipSide, PrizeShip, RivalRear, RivalSide, VexShipRear, VexShipSide} from './ships';
import {Candy, Cloud, CloudSea, field, Gate, Geyser, GumBubble, GumPlanet, Island, Lane3D, Scene3D, SKY, Sky, Skyline, Spire, Stars, type CandyKind, type View3} from './world';

const FACES: Array<[string, Partial<Bust>]> = [
  ['calm', {}],
  ['dream', {sparkle: 1, mouth: 'grin', mo: 0.5, browUp: 1, blush: 1}],
  ['fierce', {brow: 1, mouth: 'grit', yaw: 0.45, goggles: true, wind: {ang: Math.PI, amt: 0.8}}],
  ['yell', {brow: 0.8, mouth: 'shout', mo: 1, yaw: -0.5, goggles: true, wind: {ang: 0, amt: 0.9}}],
  ['worried', {brow: -1, mouth: 'wavy', sweat: true, look: [0.6, 0.2]}],
  ['happy', {happy: true, mouth: 'grin', mo: 1, blush: 1, tilt: 8}],
  ['smirk', {brow: 0.5, mouth: 'smirk', yaw: 0.7, open: 0.75}],
  ['shock', {brow: -0.4, browUp: 1, mouth: 'o', mo: 1, yaw: -0.25}],
];

const hash01 = (i: number) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5453;
  return x - Math.floor(x);
};

/** Review sheet for the characters; one page per frame. */
export const RaceLab: FC = () => {
  const page = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage bg="#f4c6e6">
        {page === 0
          ? FACES.map(([name, f], i) => (
              <G key={name} x={250 + (i % 4) * 470} y={190 + Math.floor(i / 4) * 540} s={0.78}>
                <AndyBust f={{t: 0.4, ...f}} />
                <Txt x={0} y={420} size={40} fill="#33265f">
                  {name}
                </Txt>
              </G>
            ))
          : null}
        {page === 1 ? (
          <G x={960} y={330} s={1.9}>
            <AndyBust f={{t: 1.3, yaw: 0.35, brow: 0.6, mouth: 'grin', mo: 0.7, goggles: true, steer: -12, wind: {ang: Math.PI * 1.05, amt: 0.7}}} />
          </G>
        ) : null}
        {page === 2 ? (
          <>
            {(['stand', 'cheer', 'fist', 'hips', 'lookUp'] as const).map((k, i) => (
              <G key={k} x={170 + i * 250} y={540} s={0.95}>
                <AndyFigure f={{t: 0.3 + i, mouth: i === 1 ? 'grin' : 'smile', happy: i === 1}} pose={{...POSES[k], back: i === 4}} />
              </G>
            ))}
            {(['happy', 'open', 'wide', 'angry', 'squeeze', 'heart', 'sad', 'star', 'wink', 'low'] as BoltEyes[]).map((e, i) => (
              <G key={e} x={130 + i * 185} y={690} s={0.72}>
                <Bolt p={{t: 0.2, eyes: e, mouth: i % 2 ? 'open' : 'smile', armL: 20 + i * 16, armR: 170 - i * 14, jet: i > 6 ? 1 : 0}} />
              </G>
            ))}
            {(['smug', 'angry', 'shock', 'laugh', 'dizzy'] as VexEyes[]).map((e, i) => (
              <G key={e} x={1420 + (i % 2) * 300} y={110 + Math.floor(i / 2) * 200} s={0.42}>
                <Vex p={{t: 0, eyes: e, yaw: i * 0.3 - 0.4, glow: i === 1 ? 1 : 0}} />
              </G>
            ))}
          </>
        ) : null}
        {page === 3 ? (
          <>
            <G x={380} y={200} s={0.9}>
              <AndyShipSide p={{t: 0.3, face: {mouth: 'grin', brow: 0.5}, bolt: {eyes: 'happy'}, flame: 1}} />
            </G>
            <G x={1150} y={200} s={0.9}>
              <AndyShipSide p={{t: 0.7, face: {mouth: 'shout', brow: 1, mo: 1}, bolt: {eyes: 'squeeze', mouth: 'open'}, flame: 1.3, boost: true}} />
            </G>
            <G x={330} y={520} s={0.8}>
              <VexShipSide p={{t: 0.2, cannon: 1, claw: 1}} />
            </G>
            <G x={960} y={500} s={0.6}>
              <RivalSide kind="tank" t={0.1} />
            </G>
            <G x={1500} y={460} s={0.6}>
              <RivalSide kind="twin" t={0.1} />
            </G>
            <G x={1500} y={640} s={0.6}>
              <RivalSide kind="needle" t={0.1} />
            </G>
            <G x={220} y={860} s={0.75}>
              <AndyShipRear p={{t: 0.2, bolt: {}, bank: -12, boost: true}} />
            </G>
            <G x={600} y={860} s={0.75}>
              <AndyShipFront p={{t: 0.2, bolt: {eyes: 'wide'}, face: {mouth: 'grin', brow: 0.6}, bank: 8}} />
            </G>
            <G x={960} y={880} s={0.6}>
              <VexShipRear p={{t: 0.2}} />
            </G>
            {(['tank', 'twin', 'needle'] as const).map((k, i) => (
              <G key={k} x={1270 + i * 240} y={880} s={0.5}>
                <RivalRear kind={k} t={0.2} />
              </G>
            ))}
          </>
        ) : null}
        {page === 4 ? (
          <>
            <Sky stops={SKY.night} />
            <Stars t={1} />
            <GumPlanet x={1500} y={260} s={0.7} />
            <Skyline y={900} seed={2} c="#2a1766" scale={0.7} />
            <Skyline y={1000} seed={5} />
            <G x={620} y={420} s={0.8}>
              <PrizeShip t={1} holo />
            </G>
            <G x={620} y={820} s={0.7}>
              <PrizeShip t={1} flame={1} />
            </G>
          </>
        ) : null}
        {page === 5 ? (
          <>
            <Sky stops={SKY.gum} />
            <GumPlanet x={300} y={200} s={0.5} />
            <Cloud x={1300} y={220} s={1.2} />
            <CloudSea y={760} c="#ffc2e6" sh="#f59fd2" scroll={120} seed={3} />
            <G x={300} y={900}>
              <Spire h={500} w={120} />
            </G>
            <G x={520} y={900}>
              <Spire h={380} w={100} a="#5fd8ff" top="swirl" />
            </G>
            <Island x={1500} y={520} s={0.8} />
            {(['donut', 'ball', 'wrap', 'rock', 'lolly', 'mallow'] as CandyKind[]).map((k, i) => (
              <G key={k} x={760 + i * 190} y={880} s={0.7}>
                <Candy kind={k} seed={i} />
              </G>
            ))}
            <G x={900} y={420}>
              <GumBubble s={1.4} />
            </G>
            <G x={1150} y={640}>
              <Geyser k={0.5} t={0.4} />
            </G>
          </>
        ) : null}
        {page === 6
          ? (() => {
              const v: View3 = {horizon: 430, camY: -260, curve: (z) => (z / 1000) ** 2 * 60};
              const dist = 1234;
              return (
                <>
                  <Sky stops={SKY.gum} />
                  <GumPlanet x={1400} y={250} s={0.5} />
                  <CloudSea y={470} c="#ffc2e6" sh="#f59fd2" size={60} seed={3} />
                  <Lane3D v={v} dist={dist} y={0} />
                  <Scene3D
                    v={v}
                    items={[
                      ...field(14, 1, 6000, dist, (id) => ({x: (id % 2 ? 1 : -1) * (700 + hash01(id) * 500), y: 0, el: <Spire h={700 + hash01(id + 9) * 600} w={170} />})),
                      ...field(10, 2, 6000, dist, (id) => ({x: (hash01(id + 3) - 0.5) * 900, y: -260 - hash01(id + 5) * 300, el: <GumBubble s={1.5 + hash01(id) * 1.2} />})),
                      ...field(3, 3, 6000, dist, () => ({x: 0, y: -330, el: <Gate t={0} />})),
                      {x: -260, y: -250, z: 1500, key: 'r1', el: <RivalRear kind="twin" t={0.2} bank={8} />},
                      {x: 300, y: -300, z: 2600, key: 'r2', el: <VexShipRear p={{t: 0.2}} />},
                    ]}
                  />
                  <G x={900} y={800} s={0.95}>
                    <AndyShipRear p={{t: 0.3, bolt: {}, bank: -9, boost: true, flame: 1.2}} />
                  </G>
                </>
              );
            })()
          : null}
      </Stage>
    </AbsoluteFill>
  );
};
