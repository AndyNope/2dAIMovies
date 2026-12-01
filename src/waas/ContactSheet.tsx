import type {FC} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {DURATION} from './beats';
import {WaasFilm} from './WaasFilm';

export const SHEET_STEP = 12;
const COLUMNS = 4;
const ROWS = 4;
export const SHEET_COUNT = Math.ceil(DURATION / SHEET_STEP / (COLUMNS * ROWS));

/**
 * Review aid: every frame of this composition is a grid of film frames taken
 * every SHEET_STEP frames, to check the whole film at a glance.
 */
export const ContactSheet: FC = () => {
  const sheet = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {Array.from({length: COLUMNS * ROWS}, (_, cell) => {
        const filmFrame = (sheet * COLUMNS * ROWS + cell) * SHEET_STEP;
        if (filmFrame >= DURATION) {
          return null;
        }
        return (
          <div
            key={cell}
            style={{
              position: 'absolute',
              left: (cell % COLUMNS) * 480,
              top: Math.floor(cell / COLUMNS) * 270,
              width: 480,
              height: 270,
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 1920,
                height: 1080,
                transform: 'scale(0.25)',
                transformOrigin: '0 0',
              }}
            >
              <Sequence from={sheet - filmFrame} layout="none">
                <WaasFilm />
              </Sequence>
            </div>
            <div
              style={{
                position: 'absolute',
                right: 4,
                top: 4,
                padding: '1px 6px',
                backgroundColor: 'rgba(0,0,0,0.7)',
                color: '#fff',
                font: '12px monospace',
              }}
            >
              {filmFrame}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
