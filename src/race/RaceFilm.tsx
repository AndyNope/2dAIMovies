import type {FC} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Stage, Wash} from './kit';
import {ACT1} from './shots/part1';
import {ACT2, ACT3} from './shots/part2';
import {ACT4, ACT5} from './shots/part3';
import {ACT6, ACT7, ACT8, ACT9} from './shots/part4';
import {ACT10, ACT11} from './shots/part5';
import {BEAT, FPS, OFFSET, SONG_SECONDS, TOTAL, clamp, pulse, type ShotProps} from './time';
import {Vignette} from './world';

export const RACE_FPS = FPS;
export const RACE_DURATION = TOTAL;

export type Cue = [beats: number, shot: FC<ShotProps>];

/** The whole film: every shot with its length in beats (four beats are one bar of the song). */
const CUES: Cue[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5, ...ACT6, ...ACT7, ...ACT8, ...ACT9, ...ACT10, ...ACT11];

const STARTS = CUES.reduce<number[]>((acc, [beats], i) => [...acc, acc[i] + beats], [0]);
export const RACE_BEATS = STARTS[STARTS.length - 1];

/** Beats during which the whole picture pumps with the music: the two choruses. */
const PUMP: Array<[number, number]> = [
  [128, 192],
  [296, 344],
];

/** The picture without sound, so the review sheets can show many frames at once. */
export const RacePicture: FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const beats = Math.max(0, (sec - OFFSET) / BEAT);
  let i = 0;
  while (i + 1 < CUES.length && beats >= STARTS[i + 1]) {
    i++;
  }
  const [len, Shot] = CUES[i];
  const b = Math.min(beats - STARTS[i], len);
  const pump = PUMP.some(([from, to]) => beats >= from && beats < to) ? 1 + 0.012 * pulse(beats, 6) : 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#0b0620'}}>
      <Stage bg="#0b0620">
        <g transform={`translate(960 540) scale(${Math.round(pump * 10000) / 10000}) translate(-960 -540)`}>
          <Shot key={i} t={b * BEAT} b={b} len={len} />
        </g>
        <Vignette o={0.34} />
        <Wash c="#0b0620" o={1 - clamp(sec / 0.6)} />
        <Wash c="#0b0620" o={clamp((sec - (SONG_SECONDS - 5)) / 4.2)} />
      </Stage>
    </AbsoluteFill>
  );
};

export const RaceFilm: FC = () => (
  <AbsoluteFill>
    <RacePicture />
    <Audio src={staticFile('race/race-in-bubblegum-land.mp3')} />
  </AbsoluteFill>
);

const COLUMNS = 4;
const ROWS = 4;
export type SheetProps = {step: number; from: number};
/** How many sheets it takes to show the whole film with one picture per `step` beats. */
export const sheetCount = (step: number, from = 0) => Math.max(1, Math.ceil((RACE_BEATS - from) / step / (COLUMNS * ROWS)));

/** Review aid: every frame of this composition shows 16 moments of the film. */
export const RaceSheet: FC<SheetProps> = ({step, from}) => {
  const sheet = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {Array.from({length: COLUMNS * ROWS}, (_, cell) => {
        const beat = from + (sheet * COLUMNS * ROWS + cell) * step + Math.min(0.5, step / 2);
        const filmFrame = Math.round((OFFSET + beat * BEAT) * FPS);
        if (filmFrame >= TOTAL) {
          return null;
        }
        return (
          <div key={cell} style={{position: 'absolute', left: (cell % COLUMNS) * 480, top: Math.floor(cell / COLUMNS) * 270, width: 480, height: 270, overflow: 'hidden'}}>
            <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.25)', transformOrigin: '0 0'}}>
              <Sequence from={sheet - filmFrame} layout="none">
                <RacePicture />
              </Sequence>
            </div>
            <div style={{position: 'absolute', right: 4, top: 4, padding: '1px 6px', backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff', font: '12px monospace'}}>
              {`bar ${Math.floor(beat / 4)} · beat ${Math.round(beat * 100) / 100}`}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
