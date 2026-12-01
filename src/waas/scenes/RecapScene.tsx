import type {FC} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {recapBeats, sceneOf} from '../beats';
import {Icon, type IconName} from '../parts/Icon';
import {BrandBar, Camera, Ripple, Words} from '../parts/Stage';
import {C, FONT, glide, pop, tween} from '../theme';

const STEPS: Array<{icon: IconName; label: string}> = [
  {icon: 'cart', label: 'Bestellt'},
  {icon: 'truck', label: 'Geliefert'},
  {icon: 'laptop', label: 'Eingerichtet'},
  {icon: 'headset', label: 'Betreut'},
];
const FIRST = 330;
const SPACING = 420;
const ROW = 612;
const SIZE = 230;

export const RecapScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('recap');

  // Pink progress line: reaches step n exactly when its word is spoken.
  const lineFrames: number[] = [];
  const lineValues: number[] = [];
  recapBeats.forEach((beat, index) => {
    const previous = lineFrames[lineFrames.length - 1] ?? -1;
    if (index > 0) {
      lineFrames.push(Math.max(previous + 1, beat - 12));
      lineValues.push(index - 1);
    }
    lineFrames.push(Math.max((lineFrames[lineFrames.length - 1] ?? -1) + 1, beat));
    lineValues.push(index);
  });
  const line = interpolate(frame, lineFrames, lineValues, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor: C.paper, fontFamily: FONT}}>
      <Camera frame={frame} duration={duration} from={{scale: 1}} to={{scale: 1.05}}>
        <div
          style={{
            position: 'absolute',
            left: 1380 + Math.sin(frame / 30) * 16,
            top: -190,
            width: 640,
            height: 640,
            borderRadius: '50%',
            backgroundColor: C.pinkSoft,
            opacity: 0.7,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: -160,
            top: 720 + Math.cos(frame / 34) * 14,
            width: 520,
            height: 520,
            borderRadius: '50%',
            backgroundColor: C.lilac,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 222,
            textAlign: 'center',
            color: C.pink,
            fontSize: 26,
            fontWeight: 800,
            letterSpacing: '0.16em',
            opacity: tween(frame, 2, 14, 0, 1),
          }}
        >
          WORKPLACE AS A SERVICE
        </div>
        <Words
          frame={frame}
          start={4}
          text="Alles aus einer Hand."
          stagger={3}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 260,
            justifyContent: 'center',
            color: C.ink,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.1,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: FIRST,
            top: ROW - 5,
            width: SPACING * 3,
            height: 10,
            borderRadius: 5,
            backgroundColor: C.line,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: FIRST,
            top: ROW - 5,
            width: SPACING * line,
            height: 10,
            borderRadius: 5,
            backgroundColor: C.pink,
          }}
        />

        {STEPS.map((step, index) => {
          const beat = recapBeats[index];
          const x = FIRST + index * SPACING;
          const appear = glide(frame, 6 + index * 3, 20);
          const active = pop(frame, beat);
          const on = frame >= beat;
          return (
            <div key={step.label}>
              <Ripple frame={frame} start={beat} x={x} y={ROW} size={420} duration={22} />
              <div
                style={{
                  position: 'absolute',
                  left: x - SIZE / 2,
                  top: ROW - SIZE / 2,
                  width: SIZE,
                  height: SIZE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  backgroundColor: on ? C.pink : C.white,
                  boxShadow: on
                    ? '0 30px 60px rgba(223,36,84,0.35)'
                    : '0 20px 50px rgba(14,16,33,0.1)',
                  opacity: appear,
                  transform: `scale(${(0.7 + 0.3 * appear) * (on ? 0.86 + 0.2 * active : 0.86)})`,
                }}
              >
                <Icon
                  name={step.icon}
                  size={112}
                  color={on ? C.white : '#c9c6d6'}
                  strokeWidth={1.7}
                  draw={on ? tween(frame, beat, beat + 16, 0.15, 1) : 1}
                />
              </div>
              <div
                style={{
                  position: 'absolute',
                  left: x - 220,
                  top: ROW + 150,
                  width: 440,
                  textAlign: 'center',
                  color: C.ink,
                  fontSize: 48,
                  fontWeight: 800,
                  letterSpacing: '-0.025em',
                  opacity: Math.min(1, active * 1.5),
                  transform: `translateY(${(1 - active) * 30}px)`,
                }}
              >
                {step.label}
              </div>
            </div>
          );
        })}
      </Camera>
      <BrandBar frame={frame} />
    </AbsoluteFill>
  );
};
