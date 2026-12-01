import type {CSSProperties, FC} from 'react';
import {C} from '../theme';

export type IconName =
  | 'cart'
  | 'truck'
  | 'laptop'
  | 'shield'
  | 'headset'
  | 'check'
  | 'refresh'
  | 'sliders'
  | 'apps'
  | 'box'
  | 'home'
  | 'building'
  | 'lock'
  | 'user';

const PATHS: Record<IconName, string[]> = {
  cart: [
    'M2.5 4h2.4l2.3 10.6h10l2.1-7.4H6.3',
    'M9.6 18.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z',
    'M16.4 18.2a.9.9 0 1 0 0 1.8.9.9 0 0 0 0-1.8Z',
  ],
  truck: [
    'M2 6h11.5v9.5H2z',
    'M13.5 9.2h4l3 3.3v3h-7z',
    'M6.4 15.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z',
    'M16.9 15.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z',
  ],
  laptop: ['M5 5.5h14v10H5z', 'M2.5 18.5h19'],
  shield: [
    'M12 3l7 2.6v5.5c0 4.5-3 7.7-7 9.4-4-1.7-7-4.9-7-9.4V5.6z',
    'M8.8 11.8l2.3 2.3 4.2-4.6',
  ],
  headset: [
    'M5 13.5V12a7 7 0 0 1 14 0v1.5',
    'M5 13h2.4v5.2H6a1 1 0 0 1-1-1z',
    'M19 13h-2.4v5.2H18a1 1 0 0 0 1-1z',
    'M18 18.4c0 1.5-1.8 2.3-4.6 2.3',
  ],
  check: ['M5 12.6l4.6 4.6L19 7.4'],
  refresh: ['M19.4 12a7.4 7.4 0 1 1-2.2-5.3', 'M19.6 3.8v4.6H15'],
  sliders: [
    'M4 7h9',
    'M17.5 7H20',
    'M4 12h2.5',
    'M11 12h9',
    'M4 17h7',
    'M15.5 17H20',
    'M15.2 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
    'M8.7 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
    'M13.2 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  ],
  apps: [
    'M4.5 4.5h6v6h-6z',
    'M13.5 4.5h6v6h-6z',
    'M4.5 13.5h6v6h-6z',
    'M13.5 13.5h6v6h-6z',
  ],
  box: [
    'M3.5 7.6L12 3.5l8.5 4.1v8.8L12 20.5l-8.5-4.1z',
    'M3.5 7.6l8.5 4 8.5-4',
    'M12 11.6v8.9',
  ],
  home: ['M3.5 11.2L12 4l8.5 7.2', 'M5.8 9.6V20h12.4V9.6', 'M10 20v-5.5h4V20'],
  building: [
    'M5.5 20.5V3.5h9v17',
    'M14.5 9h4v11.5',
    'M3.5 20.5h17',
    'M8.5 7.5h3',
    'M8.5 11h3',
    'M8.5 14.5h3',
  ],
  lock: ['M6.5 11h11v9h-11z', 'M8.8 11V8.2a3.2 3.2 0 0 1 6.4 0V11'],
  user: [
    'M12 4.5a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z',
    'M4.8 20c.9-3.7 3.8-5.3 7.2-5.3s6.3 1.6 7.2 5.3',
  ],
};

export const Icon: FC<{
  name: IconName;
  size: number;
  color?: string;
  strokeWidth?: number;
  /** 0–1: how much of the outline has been drawn. */
  draw?: number;
  style?: CSSProperties;
}> = ({name, size, color = C.ink, strokeWidth = 1.8, draw = 1, style}) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke={color}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{display: 'block', flexShrink: 0, ...style}}
  >
    {PATHS[name].map((d) => (
      <path
        key={d}
        d={d}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - draw}
      />
    ))}
  </svg>
);
