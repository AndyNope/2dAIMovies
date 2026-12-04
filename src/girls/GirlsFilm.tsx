import type {FC} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {clamp, pulse} from '../race/time';
import {Stage, Wash} from '../race/kit';
import {Vignette} from '../race/world';
import {ACT1} from './shots/act1';
import {ACT2} from './shots/act2';
import {ACT3} from './shots/act3';
import {ACT4} from './shots/act4';
import {ACT5} from './shots/act5';
import {ACT6} from './shots/act6';
import {BEAT, FPS, SONG_SECONDS, TOTAL} from './time';
import type {Cue} from './types';

export const GIRLS_FPS = FPS;
export const GIRLS_DURATION = TOTAL;
export type GirlsSheetProps = {step: number; from: number};

const CUES: Cue[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5, ...ACT6];
const STARTS = CUES.reduce<number[]>((acc, [beats], i) => [...acc, acc[i] + beats], [0]);
export const GIRLS_BEATS = STARTS[STARTS.length - 1];

export const GirlsPicture: FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const beats = sec / BEAT;
  let i = 0;
  while (i + 1 < CUES.length && beats >= STARTS[i + 1]) {
    i++;
  }
  const [len, Shot] = CUES[i];
  const b = Math.min(beats - STARTS[i], len);
  const party = beats >= 144 && beats < 240;
  const pump = party ? 1 + 0.009 * pulse(beats, 6) : 1;
  return (
    <AbsoluteFill style={{backgroundColor: '#080714'}}>
      <Stage bg="#080714">
        <g transform={`translate(960 540) scale(${pump}) translate(-960 -540)`}>
          <Shot key={i} t={b * BEAT} b={b} len={len} />
        </g>
        <Vignette o={0.28} />
        <Wash c="#080714" o={1 - clamp(sec / 0.72)} />
        <Wash c="#03040d" o={clamp((sec - (SONG_SECONDS - 1)) / 1)} />
      </Stage>
    </AbsoluteFill>
  );
};

const COLUMNS = 4;
const ROWS = 4;
export const girlsSheetCount = (step: number, from = 0) => Math.max(1, Math.ceil((GIRLS_BEATS - from) / step / (COLUMNS * ROWS)));

export const GirlsSheet: FC<GirlsSheetProps> = ({step, from}) => {
  const sheet = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {Array.from({length: COLUMNS * ROWS}, (_, cell) => {
        const beat = from + (sheet * COLUMNS * ROWS + cell) * step + Math.min(0.5, step / 2);
        const filmFrame = Math.round(beat * BEAT * FPS);
        if (filmFrame >= GIRLS_DURATION) {
          return null;
        }
        return (
          <div key={cell} style={{position: 'absolute', left: (cell % COLUMNS) * 480, top: Math.floor(cell / COLUMNS) * 270, width: 480, height: 270, overflow: 'hidden'}}>
            <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.25)', transformOrigin: '0 0'}}>
              <Sequence from={sheet - filmFrame} layout="none">
                <GirlsPicture />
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

export const GirlsFilm: FC = () => (
  <AbsoluteFill>
    <GirlsPicture />
    <Audio src={staticFile('girls/girls-wanna-have-fun.mp3')} />
  </AbsoluteFill>
);

export const GIRLS_CUE_COUNT = CUES.length;
