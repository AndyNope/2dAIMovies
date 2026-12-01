import type {CSSProperties, FC} from 'react';
import {C} from '../theme';

// Vector data of the official UNIQ logo (wordmark + cube), kept inline so the
// individual pieces can be animated.
const WIDTH = 385.02;
const HEIGHT = 97.8;
const LETTERS = [
  'M64.1,87.35H19.79c-10.93,0-19.79-8.86-19.79-19.79V18.26c0-.78.63-1.41,1.41-1.41h14.13c.78,0,1.41.63,1.41,1.41v45.07c0,3.9,3.16,7.07,7.07,7.07h35.84c3.9,0,7.07-3.16,7.07-7.07V18.26c0-.78.63-1.41,1.41-1.41h14.13c.78,0,1.41.63,1.41,1.41v49.31c0,10.93-8.86,19.79-19.79,19.79Z',
  'M180.71,87.39h-15.54c-.39,0-.71-.32-.71-.71v-45.78c0-3.9-3.16-7.07-7.07-7.07h-35.84c-3.9,0-7.07,3.16-7.07,7.07v45.78c0,.39-.32.71-.71.71h-15.54c-.39,0-.71-.32-.71-.71v-50.01c0-10.93,8.86-19.79,19.79-19.79h44.31c10.93,0,19.79,8.86,19.79,19.79v50.01c0,.39-.32.71-.71.71Z',
  'M195.78,16.72h15.53c.39,0,.71.32.71.71v69.24c0,.39-.32.71-.71.71h-15.53c-.39,0-.71-.32-.71-.71V17.43c0-.39.32-.71.71-.71Z',
  'M322.1,88.19l-27.75-16.43c-1.52-.9-3.26-1.37-5.03-1.37h-39.04c-3.9,0-7.07-3.16-7.07-7.07v-22.42c0-3.9,3.16-7.07,7.07-7.07h35.84c3.9,0,7.07,3.16,7.07,7.07v20.46c0,.5.26.96.69,1.22l15.19,8.97c.47.28,1.07-.06,1.07-.61v-34.27c0-10.93-8.86-19.79-19.79-19.79h-44.31c-10.93,0-19.79,8.86-19.79,19.79v30.88c0,10.93,8.86,19.79,19.79,19.79l41.74-.02c1,0,1.98.27,2.84.77l16.13,9.52c.44.26.98.26,1.42,0l13.92-8.21c.46-.27.46-.93,0-1.2Z',
];
const CUBE = [
  {
    d: 'M373.8,23.56v20.38c0,.41-.21.78-.56.99l-16.65,9.85c-.35.21-.78.21-1.12,0l-16.65-9.85c-.35-.2-.56-.58-.56-.99v-20.38l-11.21-6.64v32.99c0,.82.43,1.57,1.12,1.98l26.74,15.83c.7.41,1.55.41,2.25,0l26.74-15.83c.69-.41,1.12-1.16,1.12-1.98V16.92l-11.21,6.64Z',
    fill: C.pink,
  },
  {
    d: 'M385.02,16.92l-9.48-5.61c-1.07-.63-2.4-.63-3.47,0l-15.47,9.16c-.35.21-.78.21-1.12,0l-15.47-9.16c-1.07-.63-2.4-.63-3.47,0l-9.48,5.61,27.86,16.49c.69.41,1.56.41,2.25,0l27.86-16.49Z',
    fill: C.pinkDark,
  },
  {
    d: 'M356.32,12.87l10.26-6.07c.3-.18.3-.61,0-.79l-9.82-5.81c-.45-.26-1-.26-1.45,0l-9.82,5.81c-.3.18-.3.61,0,.79l10.26,6.07c.18.11.4.11.58,0Z',
    fill: C.pink,
  },
];

/** Height of the logo for a given width. */
export const logoHeight = (width: number) => (width * HEIGHT) / WIDTH;

export const UniqLogo: FC<{
  width: number;
  color?: string;
  /** Reveal progress (0–1) of each of the four letters. */
  letters?: number[];
  /** Vertical offset of the cube in logo units and its scale. */
  cubeY?: number;
  cubeScale?: number;
  cubeOpacity?: number;
  style?: CSSProperties;
}> = ({
  width,
  color = C.ink,
  letters,
  cubeY = 0,
  cubeScale = 1,
  cubeOpacity = 1,
  style,
}) => (
  <svg
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    width={width}
    height={logoHeight(width)}
    style={{overflow: 'visible', display: 'block', ...style}}
  >
    {LETTERS.map((d, index) => {
      const progress = letters?.[index] ?? 1;
      return (
        <path
          key={d}
          d={d}
          fill={color}
          opacity={Math.min(1, progress * 1.4)}
          transform={`translate(0 ${(1 - progress) * 46})`}
        />
      );
    })}
    <g
      opacity={cubeOpacity}
      transform={`translate(356.2 ${34 + cubeY}) scale(${cubeScale}) translate(-356.2 -34)`}
    >
      {CUBE.map((piece) => (
        <path key={piece.d} d={piece.d} fill={piece.fill} />
      ))}
    </g>
  </svg>
);

export const UniqCube: FC<{size: number; style?: CSSProperties}> = ({
  size,
  style,
}) => (
  <svg
    viewBox="326 -1 60.5 70"
    width={(size * 60.5) / 70}
    height={size}
    style={{display: 'block', ...style}}
  >
    {CUBE.map((piece) => (
      <path key={piece.d} d={piece.d} fill={piece.fill} />
    ))}
  </svg>
);
