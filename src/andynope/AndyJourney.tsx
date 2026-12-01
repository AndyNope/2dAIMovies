import type {FC} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BAR, Cam, FPS, Screen, TOTAL, beatPulse, type Cue} from './engine';
import {ACT1} from './shots/act1';
import {ACT2} from './shots/act2';
import {ACT3} from './shots/act3';
import {ACT4} from './shots/act4';
import {ACT5} from './shots/act5';

export const JOURNEY_FPS = FPS;
export const JOURNEY_DURATION = TOTAL;

/** The whole film as a list of shots; lengths are in bars of the song. */
const CUES: Cue[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5];

const STARTS = CUES.reduce<number[]>((acc, [bars], i) => [...acc, (acc[i] ?? 0) + bars * BAR], [0]);

/** Bars in which the whole picture pumps with the beat: the loud parts of the song. */
const PUMP: Array<[number, number]> = [
  [16, 24],
  [40, 48],
  [56, 64],
  [80, 92],
];

/** The picture without sound, so the contact sheet can show many frames at once. */
export const JourneyPicture: FC = () => {
  // The downbeats of the recording sit about 45 ms after the bar grid.
  const frame = Math.max(0, useCurrentFrame() - 1);
  let i = 0;
  while (i + 1 < CUES.length && frame >= STARTS[i + 1]) {
    i++;
  }
  const [bars, Shot] = CUES[i];
  const f = frame - STARTS[i];
  const bar = frame / BAR;
  const pump = PUMP.some(([a, b]) => bar >= a && bar < b) ? 1 + 0.014 * beatPulse(frame, 6) : 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#05040f'}}>
      <Screen bg="#05040f">
        <Cam z={pump}>{f >= 0 && f < bars * BAR ? <Shot f={f} /> : null}</Cam>
      </Screen>
      {/* a touch of CRT: scanlines and a soft vignette */}
      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(to bottom, rgba(0,0,0,0) 0, rgba(0,0,0,0) 3px, rgba(0,0,0,0.09) 3px, rgba(0,0,0,0.09) 4px)',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.36) 100%)'}} />
    </AbsoluteFill>
  );
};

export const AndyJourney: FC = () => (
  <AbsoluteFill>
    <JourneyPicture />
    <Audio src={staticFile('andynope/little-journey.mp3')} />
  </AbsoluteFill>
);

export const SHEET_STEP = 20;
const COLUMNS = 4;
const ROWS = 4;
export const SHEET_COUNT = Math.ceil(TOTAL / SHEET_STEP / (COLUMNS * ROWS));

/** Review aid: each frame of this composition shows 16 film frames, one per beat. */
export const JourneySheet: FC = () => {
  const sheet = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {Array.from({length: COLUMNS * ROWS}, (_, cell) => {
        const filmFrame = (sheet * COLUMNS * ROWS + cell) * SHEET_STEP + 10;
        if (filmFrame >= TOTAL) {
          return null;
        }
        return (
          <div
            key={cell}
            style={{position: 'absolute', left: (cell % COLUMNS) * 480, top: Math.floor(cell / COLUMNS) * 270, width: 480, height: 270, overflow: 'hidden'}}
          >
            <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.25)', transformOrigin: '0 0'}}>
              <Sequence from={sheet - filmFrame} layout="none">
                <JourneyPicture />
              </Sequence>
            </div>
            <div style={{position: 'absolute', right: 4, top: 4, padding: '1px 6px', backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff', font: '12px monospace'}}>
              {filmFrame}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
