import {loadFont} from '@remotion/fonts';
import {Easing, interpolate, spring, staticFile} from 'remotion';

export const C = {
  ink: '#0e1021',
  inkSoft: '#2b2e4a',
  inkMuted: '#6c7089',
  pink: '#df2454',
  pinkDark: '#86153c',
  pinkSoft: '#ffe2e9',
  paper: '#f7f4ef',
  paperDeep: '#ece6dc',
  white: '#ffffff',
  line: '#e4e1ea',
  sky: '#d3e6f6',
  skyDeep: '#aacdea',
  lilac: '#e6e2fa',
  mint: '#25b58c',
  mintSoft: '#d6f4ea',
  sun: '#ffc857',
  wood: '#c99a6b',
  woodDark: '#a87a50',
  skin: '#f1c0a0',
  skinDeep: '#c98f6d',
} as const;

export const FONT = 'Manrope, "Segoe UI", Arial, sans-serif';

for (const weight of ['500', '600', '700', '800']) {
  loadFont({
    family: 'Manrope',
    url: staticFile(`fonts/manrope-latin-${weight}-normal.woff2`),
    weight,
  });
}

export const FPS = 30;

export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Eased interpolation between two frames, clamped outside the range. */
export const tween = (
  frame: number,
  start: number,
  end: number,
  from: number,
  to: number,
  easing: (t: number) => number = easeOut,
) =>
  interpolate(frame, [start, Math.max(start + 1, end)], [from, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** 0 → 1 with a small overshoot; for things that pop into the picture. */
export const pop = (frame: number, start: number) =>
  spring({
    frame: frame - start,
    fps: FPS,
    config: {damping: 11, stiffness: 150, mass: 0.7},
  });

/** 0 → 1 without overshoot; for things that glide into place. */
export const glide = (frame: number, start: number, durationInFrames = 24) =>
  spring({
    frame: frame - start,
    fps: FPS,
    durationInFrames,
    config: {damping: 200},
  });

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));
