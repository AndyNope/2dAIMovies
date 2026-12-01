import type {FC} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {deliveryBeats, sceneOf} from '../beats';
import {Icon, type IconName} from '../parts/Icon';
import {LEA, Person, blinking, type ArmPose} from '../parts/Person';
import {
  Cloud,
  House,
  Office,
  Parcel,
  StreetLamp,
  Tree,
  Van,
} from '../parts/Scenery';
import {Burst, CheckBadge, StepTitle} from '../parts/Stage';
import {C, FONT, clamp, easeInOut, pop, tween} from '../theme';

const SIDEWALK = 772;
const ROAD = 808;
const VAN_X = 300;
const VAN_GROUND = 902;
const DISTANCE = 3300;

const SKYLINE = Array.from({length: 26}, (_, index) => ({
  x: index * 150,
  width: 110 + ((index * 53) % 60),
  height: 150 + ((index * 97) % 230),
}));

const Pin: FC<{
  frame: number;
  start: number;
  x: number;
  y: number;
  icon: IconName;
  label: string;
}> = ({frame, start, x, y, icon, label}) => {
  const scale = pop(frame, start);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + Math.sin((frame - start) / 9) * 5,
        transform: `translateX(-50%) scale(${scale})`,
        transformOrigin: '50% 120%',
        opacity: Math.min(1, scale * 2),
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          height: 72,
          padding: '0 30px 0 22px',
          borderRadius: 36,
          backgroundColor: C.pink,
          boxShadow: '0 16px 34px rgba(134,21,60,0.35)',
          color: C.white,
          fontFamily: FONT,
          fontSize: 32,
          fontWeight: 800,
        }}
      >
        <Icon name={icon} size={36} color={C.white} strokeWidth={2.2} />
        {label}
      </div>
      <div
        style={{
          width: 26,
          height: 26,
          margin: '-14px auto 0',
          borderRadius: 5,
          backgroundColor: C.pink,
          transform: 'rotate(45deg)',
        }}
      />
    </div>
  );
};

export const DeliveryScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('delivery');
  const beats = deliveryBeats;

  // The van stays put; the world scrolls past and slows down to a stop.
  const travel = clamp(frame / beats.arrive, 0, 1);
  const scroll = DISTANCE * (1 - (1 - travel) ** 2.2);
  const speed = (1 - travel) ** 1.2;
  const sinceStop = frame - beats.arrive;
  const pitch =
    sinceStop > 0 ? 1.5 * Math.exp(-sinceStop / 7) * Math.cos(sinceStop * 0.55) : 0;
  const world = (x: number) => x - scroll;

  const holding = tween(frame, beats.handover + 6, beats.handover + 16, 0, 1);
  const wave = Math.sin(frame * 0.55) * 16;
  const armRight: ArmPose = [150 - 125 * holding, 158 + wave * (1 - holding) - 233 * holding];
  const armLeft: ArmPose = [8 + 17 * holding, 4 - 79 * holding];

  const fly = tween(frame, beats.handover, beats.handover + 16, 0, 1);
  const leaX = world(DISTANCE + 1085);
  const parcelX = 1010 + (leaX + 110 - 1010) * fly;
  const parcelY = 640 + (598 - 640) * fly - Math.sin(fly * Math.PI) * 150;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(${C.skyDeep}, ${C.sky} 55%, #f3ede2 78%)`,
        fontFamily: FONT,
        overflow: 'hidden',
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${1 + 0.05 * tween(frame, beats.arrive - 10, duration, 0, 1, easeInOut)})`,
          transformOrigin: '62% 62%',
        }}
      >
      <div
        style={{
          position: 'absolute',
          left: 1480,
          top: 110,
          width: 190,
          height: 190,
          borderRadius: '50%',
          backgroundColor: C.sun,
          boxShadow: '0 0 0 46px rgba(255,200,87,0.22), 0 0 0 100px rgba(255,200,87,0.1)',
        }}
      />
      <Cloud x={260 - scroll * 0.04 - frame * 0.5} y={110} scale={1.5} />
      <Cloud x={1050 - scroll * 0.05 - frame * 0.4} y={230} scale={1.1} opacity={0.85} />
      <Cloud x={1900 - scroll * 0.045 - frame * 0.45} y={90} scale={1.3} opacity={0.9} />

      {SKYLINE.map((building) => (
        <div
          key={building.x}
          style={{
            position: 'absolute',
            left: building.x - scroll * 0.12,
            top: SIDEWALK - building.height,
            width: building.width,
            height: building.height,
            borderRadius: '10px 10px 0 0',
            backgroundColor: '#b9cfe6',
            opacity: 0.75,
          }}
        />
      ))}
      {[0, 1, 2, 3, 4].map((index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: index * 900 - 200 - scroll * 0.3,
            top: SIDEWALK - 120,
            width: 1100,
            height: 320,
            borderRadius: '50%',
            backgroundColor: index % 2 ? '#bfe0c6' : '#cde8cf',
          }}
        />
      ))}

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: SIDEWALK,
          height: ROAD - SIDEWALK,
          backgroundColor: '#e6dccb',
          borderBottom: '8px solid #cfc3ae',
          boxSizing: 'border-box',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: ROAD,
          bottom: 0,
          backgroundColor: '#3d415e',
        }}
      />
      {Array.from({length: 12}, (_, index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: ((((index * 260 - scroll) % 3120) + 3120) % 3120) - 300,
            top: 960,
            width: 140,
            height: 12,
            borderRadius: 6,
            backgroundColor: 'rgba(255,255,255,0.5)',
          }}
        />
      ))}

      <Tree x={world(820)} ground={SIDEWALK + 6} scale={1.25} />
      <StreetLamp x={world(1300)} ground={SIDEWALK + 6} />
      <Tree x={world(1750)} ground={SIDEWALK + 6} scale={1.05} tone="#a5d6b4" />
      <StreetLamp x={world(2300)} ground={SIDEWALK + 6} />
      <Tree x={world(2700)} ground={SIDEWALK + 6} scale={1.3} />
      <Office x={world(DISTANCE + 20)} ground={SIDEWALK + 6} />
      <Tree x={world(DISTANCE + 560)} ground={SIDEWALK + 6} scale={0.95} tone="#a5d6b4" />
      <House x={world(DISTANCE + 1240)} ground={SIDEWALK + 6} />
      <Tree x={world(DISTANCE + 1850)} ground={SIDEWALK + 6} scale={1.2} />

      {[0, 1, 2].map((index) => (
        <div
          key={index}
          style={{
            position: 'absolute',
            left: VAN_X - 150 - index * 46 - ((frame * 9) % 40),
            top: 680 + index * 62,
            width: 120 - index * 20,
            height: 8,
            borderRadius: 4,
            backgroundColor: C.white,
            opacity: 0.75 * speed,
          }}
        />
      ))}
      <Van
        x={VAN_X}
        ground={VAN_GROUND}
        wheelAngle={(scroll / 50) * (180 / Math.PI)}
        bounce={Math.sin(frame * 0.8) * 2.4 * speed}
        pitch={pitch}
      />

      <Person
        look={LEA}
        height={410}
        armLeft={armLeft}
        armRight={armRight}
        blink={blinking(frame, 30)}
        mouth={frame > beats.handover + 14 ? 'open' : 'smile'}
        style={{left: leaX, top: SIDEWALK + 30 - 410}}
      />
      {frame >= beats.handover ? (
        <Parcel
          x={parcelX}
          y={parcelY}
          size={70 + 50 * fly}
          rotate={(1 - fly) * -160}
        />
      ) : null}

      <Pin frame={frame} start={beats.office} x={world(DISTANCE + 230)} y={54} icon="building" label="Ins Büro" />
      <Pin frame={frame} start={beats.home} x={world(DISTANCE + 1500)} y={196} icon="home" label="Nach Hause" />

      <Burst
        frame={frame}
        start={beats.delivered}
        x={leaX + 112}
        y={SIDEWALK - 400}
        distance={190}
        count={18}
      />
      <CheckBadge
        frame={frame}
        start={beats.delivered}
        size={84}
        style={{position: 'absolute', left: leaX + 70, top: SIDEWALK - 470}}
      />
      </AbsoluteFill>

      <StepTitle frame={frame} step="2" title="Direkt geliefert" />
    </AbsoluteFill>
  );
};
