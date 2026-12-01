import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {hookBeats, sceneOf} from '../beats';
import {Icon, type IconName} from '../parts/Icon';
import {Laptop} from '../parts/Laptop';
import {UniqCube} from '../parts/Logo';
import {Desk, DeskLamp, Plant} from '../parts/Scenery';
import {BrandBar, Burst, Camera, Cursor, Ripple, Words} from '../parts/Stage';
import {C, FONT, easeInOut, glide, pop, tween} from '../theme';

const CHIPS: Array<{icon: IconName; x: number; y: number}> = [
  {icon: 'cart', x: 1150, y: 330},
  {icon: 'truck', x: 1640, y: 270},
  {icon: 'shield', x: 1730, y: 470},
];

export const HookScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('hook');
  const beats = hookBeats;
  const clicked = frame >= beats.click;
  const laptop = pop(frame, beats.click);

  const cursorX =
    tween(frame, beats.cursor, beats.click - 3, 1860, 1470, easeInOut) +
    tween(frame, beats.click + 10, beats.click + 30, 0, 130, easeInOut);
  const cursorY =
    tween(frame, beats.cursor, beats.click - 3, 1010, 540, easeInOut) +
    tween(frame, beats.click + 10, beats.click + 30, 0, 180, easeInOut);
  const highlight = tween(frame, beats.line2 + 14, beats.line2 + 34, 0, 1);

  return (
    <AbsoluteFill style={{backgroundColor: C.paper, fontFamily: FONT}}>
      <Camera frame={frame} duration={duration} to={{scale: 1.05, x: -16}}>
        <div
          style={{
            position: 'absolute',
            left: 1010,
            top: 110,
            width: 860,
            height: 860,
            borderRadius: '50%',
            backgroundColor: C.white,
            transform: `scale(${0.9 + 0.1 * glide(frame, 0, 40)})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 1560 + Math.sin(frame / 40) * 14,
            top: 40 + Math.cos(frame / 50) * 10,
            width: 300,
            height: 300,
            borderRadius: '50%',
            backgroundColor: C.pinkSoft,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 1050 + Math.cos(frame / 45) * 12,
            top: 800 + Math.sin(frame / 38) * 10,
            width: 110,
            height: 110,
            borderRadius: '50%',
            backgroundColor: C.lilac,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: 1140,
            top: 866,
            width: 620,
            height: 34,
            borderRadius: '50%',
            backgroundColor: 'rgba(14,16,33,0.08)',
          }}
        />
        <Desk x={1110} y={640} width={670} height={240} />
        <DeskLamp x={1132} ground={640} />
        <Plant x={1700} ground={640} scale={0.62} sway={Math.sin(frame / 22) * 3} />

        {!clicked ? (
          <svg
            width={420}
            height={300}
            viewBox="0 0 420 300"
            style={{position: 'absolute', left: 1230, top: 360}}
          >
            <rect
              x={46}
              y={24}
              width={328}
              height={210}
              rx={20}
              fill="rgba(223,36,84,0.05)"
              stroke={C.pink}
              strokeWidth={5}
              strokeDasharray="18 14"
              strokeDashoffset={-frame * 1.4}
            />
            <path
              d="M18 262 H402"
              stroke={C.pink}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray="18 14"
              strokeDashoffset={-frame * 1.4}
            />
            <text
              x={210}
              y={170 + Math.sin(frame / 9) * 7}
              textAnchor="middle"
              fontFamily={FONT}
              fontWeight={800}
              fontSize={128}
              fill={C.pink}
            >
              ?
            </text>
          </svg>
        ) : (
          <div
            style={{
              position: 'absolute',
              left: 1440,
              top: 640,
              transform: `scale(${laptop})`,
              transformOrigin: '0 0',
            }}
          >
            <Laptop width={350}>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `radial-gradient(circle at 70% 20%, ${C.pinkDark}, ${C.ink} 70%)`,
                }}
              >
                <UniqCube size={92} />
              </div>
            </Laptop>
          </div>
        )}

        {CHIPS.map((chip, index) => {
          const scale = pop(frame, beats.click + 8 + index * 5);
          return (
            <div
              key={chip.icon}
              style={{
                position: 'absolute',
                left: chip.x,
                top: chip.y + Math.sin(frame / 14 + index * 2) * 9,
                width: 104,
                height: 104,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 30,
                backgroundColor: C.white,
                boxShadow: '0 16px 40px rgba(14,16,33,0.14)',
                transform: `scale(${scale}) rotate(${(1 - scale) * -20}deg)`,
              }}
            >
              <Icon name={chip.icon} size={56} color={C.pink} strokeWidth={2} />
            </div>
          );
        })}

        <Ripple frame={frame} start={beats.click} x={1470} y={540} size={260} />
        <Burst frame={frame} start={beats.click + 2} x={1440} y={520} distance={240} count={18} />
        {frame >= beats.cursor ? (
          <Cursor
            x={cursorX}
            y={cursorY}
            pressed={tween(frame, beats.click - 2, beats.click + 1, 0, 1) - tween(frame, beats.click + 2, beats.click + 6, 0, 1)}
          />
        ) : null}

        <div style={{position: 'absolute', left: 116, top: 262, width: 900}}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 18,
              color: C.pink,
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: '0.16em',
              opacity: tween(frame, 6, 20, 0, 1),
            }}
          >
            <div
              style={{
                width: 56 * glide(frame, 6, 24),
                height: 5,
                borderRadius: 3,
                backgroundColor: C.pink,
              }}
            />
            WORKPLACE AS A SERVICE
          </div>
          <Words
            frame={frame}
            start={beats.line1 - 4}
            text="Ein neuer Arbeitsplatz?"
            stagger={5}
            style={{
              marginTop: 26,
              width: 860,
              color: C.ink,
              fontSize: 128,
              fontWeight: 800,
              letterSpacing: '-0.045em',
              lineHeight: 1.0,
            }}
          />
          <div style={{position: 'relative', marginTop: 40, width: 760}}>
            <div
              style={{
                position: 'absolute',
                left: -12,
                top: 88,
                width: 556 * highlight,
                height: 64,
                borderRadius: 14,
                backgroundColor: C.pinkSoft,
              }}
            />
            <Words
              frame={frame}
              start={beats.line2 - 2}
              text="So einfach wie online einkaufen."
              stagger={4}
              style={{
                position: 'relative',
                width: 560,
                color: C.inkSoft,
                fontSize: 62,
                fontWeight: 700,
                letterSpacing: '-0.025em',
                lineHeight: 1.12,
              }}
            />
          </div>
        </div>
      </Camera>
      <BrandBar frame={frame} />
    </AbsoluteFill>
  );
};
