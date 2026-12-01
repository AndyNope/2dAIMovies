import type {CSSProperties, FC, ReactNode} from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {SCENES} from '../beats';
import {C, FONT, easeInOut, glide, pop, tween} from '../theme';
import {UniqLogo} from './Logo';

export type CameraPose = {scale?: number; x?: number; y?: number};

/** Slow continuous camera move across a whole scene. */
export const Camera: FC<{
  frame: number;
  duration: number;
  from?: CameraPose;
  to?: CameraPose;
  children: ReactNode;
}> = ({frame, duration, from = {}, to = {}, children}) => {
  const value = (a = 0, b = 0) =>
    interpolate(frame, [0, duration], [a, b], {
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.sin),
    });
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${value(from.x, to.x)}px, ${value(from.y, to.y)}px) scale(${value(from.scale ?? 1, to.scale ?? 1)})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Brand-coloured panels that sweep across the picture at every scene cut. */
export const Wipes: FC<{frame: number}> = ({frame}) => (
  <>
    {SCENES.slice(1).map((scene) => {
      const cut = scene.from;
      if (frame < cut - 13 || frame > cut + 13) {
        return null;
      }
      const left = tween(frame, cut - 12, cut + 12, -2850, 2150, easeInOut);
      return (
        <div
          key={scene.id}
          style={{
            position: 'absolute',
            top: -40,
            left,
            width: 2600,
            height: 1160,
            transform: 'skewX(-14deg)',
            backgroundColor: C.pink,
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              right: -150,
              width: 150,
              backgroundColor: C.pinkDark,
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: -110,
              width: 110,
              backgroundColor: C.ink,
            }}
          />
        </div>
      );
    })}
  </>
);

export const BrandBar: FC<{frame: number; color?: string}> = ({
  frame,
  color = C.ink,
}) => (
  <UniqLogo
    width={168}
    color={color}
    style={{
      position: 'absolute',
      left: 76,
      top: 56,
      opacity: tween(frame, 4, 18, 0, 1),
    }}
  />
);

/** Lower third naming the current step of the journey. */
export const StepTitle: FC<{frame: number; step: string; title: string}> = ({
  frame,
  step,
  title,
}) => {
  const enter = glide(frame, 12, 26);
  const words = title.split(' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        bottom: 56,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        padding: '16px 34px 16px 16px',
        borderRadius: 28,
        backgroundColor: C.white,
        boxShadow: '0 18px 50px rgba(14,16,33,0.16)',
        fontFamily: FONT,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 60}px)`,
      }}
    >
      <div
        style={{
          width: 68,
          height: 68,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 20,
          backgroundColor: C.pink,
          color: C.white,
          fontSize: 30,
          fontWeight: 800,
          transform: `scale(${pop(frame, 16)})`,
        }}
      >
        {step}
      </div>
      <div style={{display: 'flex', gap: 12, overflow: 'hidden'}}>
        {words.map((word, index) => {
          const rise = glide(frame, 20 + index * 4, 20);
          return (
            <span
              key={`${word}-${index}`}
              style={{
                color: C.ink,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                lineHeight: '68px',
                transform: `translateY(${(1 - rise) * 70}px)`,
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** Text whose words rise into place one after another. */
export const Words: FC<{
  frame: number;
  start: number;
  text: string;
  stagger?: number;
  style?: CSSProperties;
}> = ({frame, start, text, stagger = 3, style}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', ...style}}>
    {text.split(' ').map((word, index) => {
      const rise = glide(frame, start + index * stagger, 22);
      return (
        <span
          key={`${word}-${index}`}
          style={{display: 'inline-block', overflow: 'hidden', padding: '0.1em 0'}}
        >
          <span
            style={{
              display: 'inline-block',
              transform: `translateY(${(1 - rise) * 115}%)`,
            }}
          >
            {word}
          </span>
        </span>
      );
    })}
  </div>
);

export const Cursor: FC<{x: number; y: number; pressed?: number}> = ({
  x,
  y,
  pressed = 0,
}) => (
  <svg
    viewBox="0 0 24 24"
    width={54}
    height={54}
    style={{
      position: 'absolute',
      left: x - 8,
      top: y - 4,
      overflow: 'visible',
      transform: `scale(${1 - pressed * 0.18})`,
      transformOrigin: '8px 4px',
      filter: 'drop-shadow(0 6px 8px rgba(14,16,33,0.3))',
    }}
  >
    <path
      d="M4.5 2.5 L4.5 19 L9 15 L12 21.5 L15 20.2 L12 13.8 L18 13.5 Z"
      fill={C.ink}
      stroke={C.white}
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </svg>
);

/** Expanding ring, e.g. for clicks and arrivals. */
export const Ripple: FC<{
  frame: number;
  start: number;
  x: number;
  y: number;
  size?: number;
  color?: string;
  duration?: number;
}> = ({frame, start, x, y, size = 160, color = C.pink, duration = 18}) => {
  if (frame < start || frame > start + duration) {
    return null;
  }
  const progress = tween(frame, start, start + duration, 0, 1);
  const diameter = size * progress;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - diameter / 2,
        top: y - diameter / 2,
        width: diameter,
        height: diameter,
        borderRadius: '50%',
        border: `${6 * (1 - progress) + 1}px solid ${color}`,
        opacity: 1 - progress,
        boxSizing: 'border-box',
      }}
    />
  );
};

/** Confetti-like particles flying out from a point. */
export const Burst: FC<{
  frame: number;
  start: number;
  x: number;
  y: number;
  count?: number;
  distance?: number;
  colors?: string[];
  duration?: number;
}> = ({
  frame,
  start,
  x,
  y,
  count = 14,
  distance = 150,
  colors = [C.pink, C.sun, C.mint, C.pinkDark],
  duration = 26,
}) => {
  if (frame < start || frame > start + duration) {
    return null;
  }
  const progress = tween(frame, start, start + duration, 0, 1);
  return (
    <>
      {Array.from({length: count}, (_, index) => {
        const angle = (index / count) * Math.PI * 2 + (index % 2) * 0.35;
        const reach = distance * (0.55 + ((index * 37) % 50) / 100) * progress;
        const size = 9 + ((index * 13) % 9);
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: x + Math.cos(angle) * reach - size / 2,
              top:
                y +
                Math.sin(angle) * reach +
                progress * progress * 46 -
                size / 2,
              width: size,
              height: index % 3 === 0 ? size * 0.5 : size,
              borderRadius: index % 3 === 0 ? 2 : '50%',
              backgroundColor: colors[index % colors.length],
              opacity: 1 - progress ** 3,
              transform: `rotate(${index * 40 + progress * 220}deg)`,
            }}
          />
        );
      })}
    </>
  );
};

/** Speech bubble whose tail points down-left or down-right. */
export const Bubble: FC<{
  x: number;
  y: number;
  progress: number;
  tail?: 'left' | 'right';
  color?: string;
  children: ReactNode;
  style?: CSSProperties;
}> = ({x, y, progress, tail = 'left', color = C.white, children, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      padding: '18px 28px',
      borderRadius: 28,
      backgroundColor: color,
      boxShadow: '0 14px 36px rgba(14,16,33,0.18)',
      fontFamily: FONT,
      fontSize: 34,
      fontWeight: 800,
      color: C.ink,
      whiteSpace: 'nowrap',
      opacity: Math.min(1, progress * 2),
      transform: `scale(${progress})`,
      transformOrigin: tail === 'left' ? '20% 130%' : '80% 130%',
      ...style,
    }}
  >
    {children}
    <div
      style={{
        position: 'absolute',
        bottom: -13,
        [tail === 'left' ? 'left' : 'right']: 38,
        width: 30,
        height: 30,
        borderRadius: 6,
        backgroundColor: color,
        transform: 'rotate(45deg)',
      }}
    />
  </div>
);

/** Round badge with a check mark that draws itself. */
export const CheckBadge: FC<{
  frame: number;
  start: number;
  size: number;
  color?: string;
  style?: CSSProperties;
}> = ({frame, start, size, color = C.mint, style}) => {
  const scale = pop(frame, start);
  return (
    <div
      style={{
        width: size,
        height: size,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        backgroundColor: color,
        transform: `scale(${scale})`,
        boxShadow: '0 8px 20px rgba(14,16,33,0.18)',
        flexShrink: 0,
        ...style,
      }}
    >
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none">
        <path
          d="M5 12.6l4.6 4.6L19 7.4"
          stroke={C.white}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - tween(frame, start + 3, start + 13, 0, 1)}
        />
      </svg>
    </div>
  );
};
