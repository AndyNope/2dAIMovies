import type {CSSProperties, FC} from 'react';
import {C} from '../theme';

export type PersonLook = {
  skin: string;
  hair: string;
  top: string;
  bottom: string;
  shoes: string;
  hairStyle: 'long' | 'short';
};

export const LEA: PersonLook = {
  skin: '#f3c3a2',
  hair: '#4a2f2a',
  top: C.pink,
  bottom: '#2b2e4a',
  shoes: '#15172b',
  hairStyle: 'long',
};

export const TOM: PersonLook = {
  skin: '#e2a981',
  hair: '#1d1e30',
  top: '#f4f3f8',
  bottom: '#2b2e4a',
  shoes: '#15172b',
  hairStyle: 'short',
};

/**
 * An arm pose: angle of the upper arm and of the forearm in degrees.
 * 0 points straight down, 90 sideways away from the body, 180 straight up.
 * Negative forearm angles bend the hand in front of the body.
 */
export type ArmPose = [upper: number, forearm: number];

const UPPER = 62;
const FOREARM = 58;

const armPoints = (side: -1 | 1, [upper, forearm]: ArmPose) => {
  const shoulder = {x: 120 + side * 37, y: 158};
  const a = (upper * Math.PI) / 180;
  const b = (forearm * Math.PI) / 180;
  const elbow = {
    x: shoulder.x + side * Math.sin(a) * UPPER,
    y: shoulder.y + Math.cos(a) * UPPER,
  };
  const hand = {
    x: elbow.x + side * Math.sin(b) * FOREARM,
    y: elbow.y + Math.cos(b) * FOREARM,
  };
  return {shoulder, elbow, hand};
};

/** True for a few frames every few seconds. */
export const blinking = (frame: number, offset = 0) =>
  (frame + offset) % 96 < 4 ? 1 : 0;

export const Person: FC<{
  look: PersonLook;
  /** Rendered height in pixels of the full figure (head to feet). */
  height: number;
  armLeft?: ArmPose;
  armRight?: ArmPose;
  blink?: number;
  mouth?: 'smile' | 'open';
  headTilt?: number;
  headset?: boolean;
  /** Hide the legs for figures that sit or stand behind furniture. */
  legs?: boolean;
  style?: CSSProperties;
}> = ({
  look,
  height,
  armLeft = [8, 4],
  armRight = [8, 4],
  blink = 0,
  mouth = 'smile',
  headTilt = 0,
  headset = false,
  legs = true,
  style,
}) => {
  const left = armPoints(-1, armLeft);
  const right = armPoints(1, armRight);
  const sleeve = {
    fill: 'none',
    stroke: look.top,
    strokeWidth: 27,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <svg
      viewBox="0 0 240 440"
      height={height}
      width={(height * 240) / 440}
      style={{position: 'absolute', overflow: 'visible', ...style}}
    >
      {legs ? (
        <>
          <path
            d="M104 250 L101 404 M136 250 L139 404"
            fill="none"
            stroke={look.bottom}
            strokeWidth={31}
            strokeLinecap="round"
          />
          <path
            d="M82 410 Q82 396 100 396 L112 396 Q118 396 118 404 L118 418 L82 418 Z M122 404 Q122 396 128 396 L140 396 Q158 396 158 410 L158 418 L122 418 Z"
            fill={look.shoes}
          />
        </>
      ) : null}

      <path
        d="M80 156 Q82 138 104 136 L136 136 Q158 138 160 156 L164 262 Q164 274 150 274 L90 274 Q76 274 76 262 Z"
        fill={look.top}
      />
      <path d="M106 137 Q120 152 134 137 Z" fill={look.skin} />

      <g transform={`rotate(${headTilt} 120 128)`}>
        {look.hairStyle === 'long' ? (
          <path
            d="M72 86 C66 22 174 22 168 86 L172 138 Q172 152 158 150 L82 150 Q68 152 68 138 Z"
            fill={look.hair}
          />
        ) : null}
        <rect x={108} y={112} width={24} height={34} rx={11} fill={look.skin} />
        <path d="M108 128 Q120 140 132 128 L132 122 L108 122 Z" fill="#000" opacity={0.1} />
        <circle cx={78} cy={90} r={8} fill={look.skin} />
        <circle cx={162} cy={90} r={8} fill={look.skin} />
        <ellipse cx={120} cy={84} rx={42} ry={46} fill={look.skin} />
        {look.hairStyle === 'long' ? (
          <path
            d="M76 88 C70 44 96 30 122 31 C152 31 170 50 164 90 C158 72 148 60 134 55 C120 68 98 70 86 64 C80 70 77 78 76 88 Z"
            fill={look.hair}
          />
        ) : (
          <path
            d="M77 82 C72 44 98 28 124 30 C152 31 168 50 163 82 C158 66 146 56 130 55 C112 57 92 58 82 68 C79 72 78 76 77 82 Z"
            fill={look.hair}
          />
        )}
        <g
          transform={`translate(0 ${90 * blink * 0.86}) scale(1 ${1 - blink * 0.86})`}
          fill={C.ink}
        >
          <ellipse cx={104} cy={90} rx={4.6} ry={5.6} />
          <ellipse cx={136} cy={90} rx={4.6} ry={5.6} />
        </g>
        <path
          d="M95 78 Q104 73 112 77 M128 77 Q136 73 145 78"
          fill="none"
          stroke={look.hair}
          strokeWidth={3}
          strokeLinecap="round"
          opacity={0.75}
        />
        <circle cx={95} cy={104} r={7.5} fill={C.pink} opacity={0.2} />
        <circle cx={145} cy={104} r={7.5} fill={C.pink} opacity={0.2} />
        {mouth === 'open' ? (
          <path d="M108 105 Q120 124 132 105 Z" fill="#8f2f3f" />
        ) : (
          <path
            d="M108 106 Q120 118 132 106"
            fill="none"
            stroke="#9c4046"
            strokeWidth={3.6}
            strokeLinecap="round"
          />
        )}
        {headset ? (
          <>
            <path
              d="M76 86 C74 26 166 26 164 86"
              fill="none"
              stroke={C.ink}
              strokeWidth={7}
            />
            <rect x={66} y={76} width={17} height={30} rx={7} fill={C.ink} />
            <rect x={157} y={76} width={17} height={30} rx={7} fill={C.ink} />
            <path
              d="M75 104 Q78 126 102 124"
              fill="none"
              stroke={C.ink}
              strokeWidth={4}
              strokeLinecap="round"
            />
            <circle cx={104} cy={124} r={5.5} fill={C.pink} />
          </>
        ) : null}
      </g>

      {[left, right].map((arm, index) => (
        <g key={index}>
          <path
            d={`M${arm.shoulder.x} ${arm.shoulder.y} L${arm.elbow.x} ${arm.elbow.y} L${arm.hand.x} ${arm.hand.y}`}
            {...sleeve}
          />
          <circle cx={arm.hand.x} cy={arm.hand.y} r={14} fill={look.skin} />
        </g>
      ))}
    </svg>
  );
};
