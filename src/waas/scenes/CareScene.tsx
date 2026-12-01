import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {careBeats, sceneOf} from '../beats';
import {Icon, type IconName} from '../parts/Icon';
import {LaptopBack} from '../parts/Laptop';
import {UniqLogo} from '../parts/Logo';
import {LEA, Person, TOM, blinking, type ArmPose} from '../parts/Person';
import {Desk, Plant, WallWindow} from '../parts/Scenery';
import {BrandBar, Bubble, Camera, CheckBadge, StepTitle} from '../parts/Stage';
import {C, FONT, easeInOut, glide, pop, tween} from '../theme';

// Curve along which updates travel from UNIQ to the user's laptop.
const LINK = {from: {x: 1270, y: 560}, control: {x: 930, y: 250}, to: {x: 640, y: 560}};
const onLink = (t: number) => ({
  x:
    (1 - t) ** 2 * LINK.from.x +
    2 * (1 - t) * t * LINK.control.x +
    t ** 2 * LINK.to.x,
  y:
    (1 - t) ** 2 * LINK.from.y +
    2 * (1 - t) * t * LINK.control.y +
    t ** 2 * LINK.to.y,
});

const Packet: FC<{frame: number; start: number; icon: IconName}> = ({
  frame,
  start,
  icon,
}) => {
  if (frame < start || frame > start + 24) {
    return null;
  }
  const t = tween(frame, start, start + 22, 0, 1, easeInOut);
  const {x, y} = onLink(t);
  const scale = Math.min(1, pop(frame, start), (start + 24 - frame) / 3);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - 39,
        top: y - 39,
        width: 78,
        height: 78,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        backgroundColor: C.white,
        boxShadow: '0 12px 30px rgba(223,36,84,0.4)',
        transform: `scale(${scale})`,
      }}
    >
      <Icon name={icon} size={44} color={C.pink} strokeWidth={2.2} />
    </div>
  );
};

const StatusPill: FC<{frame: number; start: number; top: number; label: string}> = ({
  frame,
  start,
  top,
  label,
}) => {
  const scale = pop(frame, start);
  return (
    <div
      style={{
        position: 'absolute',
        left: 150,
        top,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '10px 26px 10px 10px',
        borderRadius: 40,
        backgroundColor: C.white,
        boxShadow: '0 14px 34px rgba(14,16,33,0.14)',
        color: C.ink,
        fontSize: 30,
        fontWeight: 800,
        opacity: Math.min(1, scale * 2),
        transform: `scale(${scale})`,
        transformOrigin: '100% 50%',
      }}
    >
      <CheckBadge frame={frame} start={start + 2} size={50} style={{boxShadow: 'none'}} />
      {label}
    </div>
  );
};

const Monitor: FC<{frame: number; start: number}> = ({frame, start}) => {
  const appear = glide(frame, start, 22);
  return (
    <div
      style={{
        position: 'absolute',
        left: 1640,
        top: 250 + Math.sin(frame / 16) * 7,
        width: 220,
        padding: 20,
        boxSizing: 'border-box',
        borderRadius: 24,
        backgroundColor: 'rgba(255,255,255,0.08)',
        border: '2px solid rgba(255,255,255,0.14)',
        opacity: appear,
        transform: `translateY(${(1 - appear) * 40}px)`,
      }}
    >
      <div style={{color: '#a9acc4', fontSize: 18, fontWeight: 700, letterSpacing: '0.08em'}}>
        GERÄTE
      </div>
      <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 96, marginTop: 14}}>
        {[0.55, 0.8, 0.65, 0.95, 0.75].map((height, index) => (
          <div
            key={index}
            style={{
              flex: 1,
              height: `${height * 100 * tween(frame, start + 8 + index * 3, start + 24 + index * 3, 0, 1) * (0.92 + 0.08 * Math.sin(frame / 7 + index))}%`,
              borderRadius: 6,
              backgroundColor: index === 3 ? C.pink : 'rgba(255,255,255,0.35)',
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          marginTop: 14,
          color: C.white,
          fontSize: 20,
          fontWeight: 700,
        }}
      >
        <div style={{width: 12, height: 12, borderRadius: '50%', backgroundColor: C.mint}} />
        Alle aktuell
      </div>
    </div>
  );
};

export const CareScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('care');
  const beats = careBeats;

  const reveal = glide(frame, beats.reveal, 26);
  const shift = (1 - reveal) * 320;
  const asking = glide(frame, beats.help - 4, 12) - glide(frame, beats.answer + 12, 12);
  const thanks = glide(frame, beats.answer + 14, 14);
  const typing = Math.sin(frame * 0.9) * 5;
  const leaRight: ArmPose = [16 + 134 * asking + 134 * thanks, -32 + typing + 196 * asking + 196 * thanks];
  const leaLeft: ArmPose = [16 + 134 * thanks, -32 - typing + 196 * thanks];
  const tomWave = glide(frame, beats.answer, 12);
  const tomRight: ArmPose = [10 + 140 * tomWave, 6 + 152 * tomWave + Math.sin(frame * 0.6) * 14 * tomWave];
  const linkDraw = tween(frame, beats.reveal + 12, beats.reveal + 34, 0, 1, easeInOut);

  return (
    <AbsoluteFill style={{backgroundColor: '#f4eee5', fontFamily: FONT, overflow: 'hidden'}}>
      <Camera frame={frame} duration={duration} to={{scale: 1.04}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${shift}px)`}}>
          <div
            style={{
              position: 'absolute',
              left: -400,
              right: -400,
              top: 872,
              bottom: -200,
              backgroundColor: '#e2d5c1',
              borderTop: '10px solid #d3c4ad',
            }}
          />
          <WallWindow x={640} y={110} width={330} height={270} drift={frame * 0.3} />
          <div
            style={{
              position: 'absolute',
              left: 462,
              top: 500,
              width: 156,
              height: 204,
              borderRadius: '34px 34px 0 0',
              backgroundColor: C.inkSoft,
            }}
          />
          <Person
            look={LEA}
            height={600}
            legs={false}
            armLeft={leaLeft}
            armRight={leaRight}
            blink={blinking(frame, 12)}
            mouth={thanks > 0.5 ? 'open' : 'smile'}
            headTilt={Math.sin(frame / 26) * 2}
            style={{left: 376, top: 332}}
          />
          <Desk x={170} y={700} width={740} height={180} />
          <LaptopBack width={230} style={{left: 540, top: 700}} />
          <Plant x={258} ground={700} scale={0.62} sway={Math.sin(frame / 20) * 3} />
          <svg
            width={90}
            height={150}
            viewBox="0 0 90 150"
            style={{position: 'absolute', left: 750, top: 552}}
          >
            {[0, 1].map((index) => (
              <path
                key={index}
                d={`M${28 + index * 22} 70 q-10 -14 0 -28 q10 -14 0 -28`}
                fill="none"
                stroke="#cbbfae"
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.5 + 0.4 * Math.sin(frame / 8 + index * 2)}
                transform={`translate(0 ${-((frame + index * 20) % 30) / 3})`}
              />
            ))}
            <rect x={10} y={84} width={56} height={64} rx={10} fill={C.white} />
            <path d="M66 98 q22 0 22 20 q0 18 -22 18" fill="none" stroke={C.white} strokeWidth={9} />
            <rect x={10} y={84} width={56} height={12} rx={6} fill="#e8e0d4" />
          </svg>

          <StatusPill frame={frame} start={beats.update + 22} top={400} label="Aktuell" />
          <StatusPill frame={frame} start={beats.secure + 22} top={488} label="Geschützt" />

          <Bubble
            x={660}
            y={300}
            progress={pop(frame, beats.question) * (1 - tween(frame, beats.reveal + 20, beats.reveal + 30, 0, 1))}
          >
            Und danach?
          </Bubble>
          <Bubble
            x={650}
            y={388}
            progress={pop(frame, beats.help) * (1 - tween(frame, beats.answer + 10, beats.answer + 16, 0, 1))}
          >
            Kurze Frage …
          </Bubble>
          <Bubble x={704} y={372} progress={pop(frame, beats.answer + 16)} color={C.pink} style={{color: C.white}}>
            Danke!
          </Bubble>
        </div>

        <div
          style={{
            position: 'absolute',
            left: 1040 + (1 - reveal) * 1100,
            top: -60,
            width: 1300,
            height: 1260,
            transform: 'skewX(-8deg)',
            background: `radial-gradient(circle at 45% 55%, #2a1730, ${C.ink} 62%)`,
            boxShadow: '-30px 0 80px rgba(14,16,33,0.25)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 12,
              backgroundColor: C.pink,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: reveal,
            transform: `translateX(${(1 - reveal) * 900}px)`,
          }}
        >
          <UniqLogo width={170} color={C.white} style={{position: 'absolute', left: 1180, top: 96}} />
          <div
            style={{
              position: 'absolute',
              left: 1182,
              top: 156,
              color: '#a9acc4',
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: '0.12em',
            }}
          >
            BETRIEB UND SUPPORT
          </div>
          <Monitor frame={frame} start={beats.reveal + 10} />
          {[0, 1, 2].map((index) => {
            const pulse = ((frame + index * 30) % 90) / 90;
            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  left: 1488 - 120 - pulse * 300,
                  top: 500 - 120 - pulse * 300,
                  width: 240 + pulse * 600,
                  height: 240 + pulse * 600,
                  borderRadius: '50%',
                  border: `3px solid ${C.pink}`,
                  boxSizing: 'border-box',
                  opacity: 0.35 * (1 - pulse),
                }}
              />
            );
          })}
          <div
            style={{
              position: 'absolute',
              left: 1410,
              top: 500,
              width: 156,
              height: 204,
              borderRadius: '34px 34px 0 0',
              backgroundColor: '#3b3f63',
            }}
          />
          <Person
            look={TOM}
            height={600}
            legs={false}
            headset
            armLeft={[16, -32 - typing * (1 - tomWave)]}
            armRight={tomRight}
            blink={blinking(frame, 55)}
            mouth={frame > beats.answer ? 'open' : 'smile'}
            headTilt={Math.sin(frame / 30 + 1) * 2}
            style={{left: 1324, top: 332}}
          />
          <div
            style={{
              position: 'absolute',
              left: 1010,
              right: -200,
              top: 872,
              height: 3,
              backgroundColor: 'rgba(255,255,255,0.08)',
            }}
          />
          <Desk x={1150} y={700} width={720} height={180} top="#3b3f63" legs="#2b2e4a" />
          <LaptopBack width={230} style={{left: 1488, top: 700}} />
          <div
            style={{
              position: 'absolute',
              left: LINK.from.x - 36,
              top: LINK.from.y - 36,
              width: 72,
              height: 72,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundColor: C.pink,
              boxShadow: `0 0 0 ${8 + 6 * Math.sin(frame / 6)}px rgba(223,36,84,0.25)`,
            }}
          >
            <Icon name="refresh" size={38} color={C.white} strokeWidth={2.4} style={{transform: `rotate(${frame * 6}deg)`}} />
          </div>
          <Bubble x={1130} y={300} tail="right" progress={pop(frame, beats.answer)}>
            <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <Icon name="check" size={36} color={C.mint} strokeWidth={3.2} />
              Schon erledigt!
            </span>
          </Bubble>
        </div>

        <svg width={1920} height={1080} style={{position: 'absolute', left: 0, top: 0}}>
          <path
            d={`M${LINK.from.x} ${LINK.from.y} Q${LINK.control.x} ${LINK.control.y} ${LINK.to.x} ${LINK.to.y}`}
            fill="none"
            stroke={C.pink}
            strokeWidth={6}
            strokeLinecap="round"
            strokeDasharray="4 20"
            strokeDashoffset={frame * 1.6}
            opacity={0.9 * linkDraw}
          />
        </svg>
        <Packet frame={frame} start={beats.update} icon="refresh" />
        <Packet frame={frame} start={beats.secure} icon="shield" />
      </Camera>

      <BrandBar frame={frame} />
      <StepTitle frame={frame} step="4" title="Laufend betreut" />
    </AbsoluteFill>
  );
};
