import type {FC} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {endcardBeats, sceneOf} from '../beats';
import {UniqLogo} from '../parts/Logo';
import {Burst, Ripple, Words} from '../parts/Stage';
import {C, FONT, glide, pop, tween} from '../theme';

const LOGO_WIDTH = 720;
const LOGO_LEFT = (1920 - LOGO_WIDTH) / 2;
const LOGO_TOP = 250;
// The official lockup with claim is 385.51 × 126 units; the wordmark sits
// 0.49 units further right than in the logo without claim.
const UNIT = LOGO_WIDTH / 385.02;

export const EndcardScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('endcard');
  const beats = endcardBeats;

  const letters = [0, 1, 2, 3].map((index) => glide(frame, 1 + index * 2, 14));
  const drop = tween(frame, beats.hit - 9, beats.hit, 0, 1, (t) => t * t);
  const landed = frame >= beats.hit;
  const squash = landed ? pop(frame, beats.hit) : 0;
  const cubeY = (1 - drop) * -150;
  const cubeScale = landed ? 1.28 - 0.28 * squash : 1;
  const impact = landed ? Math.exp(-(frame - beats.hit) / 5) : 0;
  const cube = {
    x: LOGO_LEFT + 356.2 * UNIT,
    y: LOGO_TOP + 34 * UNIT,
  };
  const breathe = 1 + 0.03 * (frame / duration);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.ink,
        fontFamily: FONT,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 46%, rgba(223,36,84,${0.2 + impact * 0.25}), rgba(14,16,33,0) 58%)`,
        }}
      />
      {[0, 1, 2].map((index) => {
        const size = 760 + index * 360;
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: 960 - size / 2,
              top: 500 - size / 2,
              width: size,
              height: size,
              borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.06)',
              transform: `scale(${1 + 0.05 * Math.sin(frame / 30 + index)})`,
            }}
          />
        );
      })}
      {Array.from({length: 22}, (_, index) => {
        const lifetime = 150 + ((index * 37) % 90);
        const age = (frame + index * 31) % lifetime;
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: ((index * 197) % 1920) + Math.sin(age / 20 + index) * 14,
              top: 1100 - (age / lifetime) * 1200,
              width: 5 + (index % 4) * 2,
              height: 5 + (index % 4) * 2,
              borderRadius: '50%',
              backgroundColor: index % 3 === 0 ? C.pink : C.white,
              opacity: 0.1 + (index % 5) * 0.05,
            }}
          />
        );
      })}

      <AbsoluteFill
        style={{
          transform: `scale(${breathe}) translateY(${impact * 10}px)`,
        }}
      >
        <Ripple frame={frame} start={beats.hit} x={cube.x} y={cube.y} size={700} duration={26} />
        <Ripple frame={frame} start={beats.hit + 4} x={cube.x} y={cube.y} size={1100} color={C.white} duration={30} />
        <Burst frame={frame} start={beats.hit} x={cube.x} y={cube.y} distance={330} count={20} duration={30} colors={[C.pink, C.white, C.pinkDark]} />

        <UniqLogo
          width={LOGO_WIDTH}
          color={C.white}
          letters={letters}
          cubeY={cubeY}
          cubeScale={cubeScale}
          cubeOpacity={tween(frame, beats.hit - 9, beats.hit - 5, 0, 1)}
          style={{position: 'absolute', left: LOGO_LEFT, top: LOGO_TOP}}
        />
        <div
          style={{
            position: 'absolute',
            left: LOGO_LEFT - 0.49 * UNIT,
            top: LOGO_TOP + 95.5 * UNIT,
            width: 385.51 * UNIT,
            height: 30.5 * UNIT,
            overflow: 'hidden',
            opacity: tween(frame, beats.hit + 8, beats.hit + 22, 0, 1),
          }}
        >
          <Img
            src={staticFile('brand/UNQ_Logo-Claim_Negative_Web.svg')}
            style={{
              position: 'absolute',
              left: 0,
              top: -95.5 * UNIT,
              width: 385.51 * UNIT,
              height: 126 * UNIT,
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 590,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '12px 34px',
              borderRadius: 40,
              backgroundColor: C.pink,
              color: C.white,
              fontSize: 36,
              fontWeight: 800,
              letterSpacing: '0.02em',
              transform: `scale(${pop(frame, beats.product)})`,
            }}
          >
            Workplace as a Service
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 690,
            display: 'flex',
            justifyContent: 'center',
            gap: 22,
            color: C.white,
            fontSize: 78,
            fontWeight: 800,
            letterSpacing: '-0.035em',
          }}
        >
          <Words frame={frame} start={beats.tagline1} text="Der Arbeitsplatz," stagger={4} />
          <Words frame={frame} start={beats.tagline2} text="der einfach läuft." stagger={4} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
