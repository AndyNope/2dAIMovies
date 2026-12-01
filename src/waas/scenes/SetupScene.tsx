import type {FC, ReactNode} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {sceneOf, setupBeats} from '../beats';
import {Icon, type IconName} from '../parts/Icon';
import {Laptop, LaptopClosed} from '../parts/Laptop';
import {UniqCube} from '../parts/Logo';
import {LEA, Person, blinking, type ArmPose} from '../parts/Person';
import {Desk, DeskLamp, Plant, WallWindow} from '../parts/Scenery';
import {BrandBar, Burst, CheckBadge, StepTitle} from '../parts/Stage';
import {C, FONT, easeInOut, glide, pop, tween} from '../theme';

// Laptop on the desk and the exact rectangle of its screen in the picture.
const LAPTOP = {x: 1180, y: 640, width: 400};
const BEZEL = LAPTOP.width * 0.026;
const LID = LAPTOP.width * 0.64;
const BASE = LAPTOP.width * 0.045;
const SCREEN = {
  width: LAPTOP.width - BEZEL * 2,
  height: LID - BEZEL * 2,
  centerX: LAPTOP.x,
  centerY: LAPTOP.y - BASE - LID / 2,
};
// The screen content is laid out on a large virtual canvas so it stays sharp
// when the camera flies into the laptop.
const VIRTUAL = {width: 1600, height: (1600 * SCREEN.height) / SCREEN.width};
const SCREEN_SCALE = SCREEN.width / VIRTUAL.width;
const ZOOM = 1920 / SCREEN.width;

const APP_COLORS = [C.pink, C.sun, C.mint, '#5b6298', C.pinkDark];

const Row: FC<{
  frame: number;
  index: number;
  enter: number;
  done: number;
  icon: IconName;
  title: string;
  children: ReactNode;
}> = ({frame, index, enter, done, icon, title, children}) => {
  const appear = glide(frame, enter, 22);
  const finished = frame >= done;
  return (
    <div
      style={{
        position: 'absolute',
        left: 700,
        top: 236 + index * 208,
        width: 810,
        height: 178,
        display: 'flex',
        alignItems: 'center',
        gap: 32,
        padding: '0 36px',
        boxSizing: 'border-box',
        borderRadius: 34,
        backgroundColor: C.white,
        boxShadow: '0 20px 50px rgba(14,16,33,0.1)',
        opacity: appear,
        transform: `translateX(${(1 - appear) * 160}px)`,
      }}
    >
      <div
        style={{
          width: 106,
          height: 106,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 30,
          backgroundColor: finished ? C.mintSoft : C.lilac,
        }}
      >
        <Icon name={icon} size={58} color={finished ? C.mint : C.inkSoft} strokeWidth={2} />
      </div>
      <div style={{flex: 1}}>
        <div
          style={{color: C.ink, fontSize: 42, fontWeight: 800, letterSpacing: '-0.02em'}}
        >
          {title}
        </div>
        <div style={{height: 48, marginTop: 12, display: 'flex', alignItems: 'center', gap: 12}}>
          {children}
        </div>
      </div>
      {finished ? (
        <CheckBadge frame={frame} start={done} size={72} />
      ) : (
        <svg width={72} height={72} viewBox="0 0 72 72">
          <circle cx={36} cy={36} r={27} fill="none" stroke={C.line} strokeWidth={8} />
          <circle
            cx={36}
            cy={36}
            r={27}
            fill="none"
            stroke={C.pink}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray="52 200"
            transform={`rotate(${frame * 14} 36 36)`}
          />
        </svg>
      )}
    </div>
  );
};

const AutopilotScreen: FC<{frame: number}> = ({frame}) => {
  const beats = setupBeats;
  const progress = interpolate(
    frame,
    [beats.zoom + 6, beats.apps, beats.settings, beats.security, beats.ready],
    [0, 0.34, 0.62, 0.9, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const ready = frame >= beats.ready;
  const readyPop = pop(frame, beats.ready);
  const circumference = 2 * Math.PI * 180;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `linear-gradient(150deg, ${C.white}, ${C.lilac})`,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 96,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <UniqCube size={62} />
        <div>
          <div
            style={{color: C.pink, fontSize: 24, fontWeight: 800, letterSpacing: '0.14em'}}
          >
            WINDOWS AUTOPILOT
          </div>
          <div
            style={{color: C.ink, fontSize: 46, fontWeight: 800, letterSpacing: '-0.025em'}}
          >
            {ready ? 'Alles eingerichtet' : 'Wird eingerichtet …'}
          </div>
        </div>
      </div>

      <svg
        width={460}
        height={460}
        viewBox="0 0 460 460"
        style={{
          position: 'absolute',
          left: 140,
          top: 250,
          transform: `scale(${ready ? 0.94 + readyPop * 0.06 : 1})`,
        }}
      >
        <circle cx={230} cy={230} r={180} fill={C.white} />
        <circle cx={230} cy={230} r={180} fill="none" stroke="#e7e3f3" strokeWidth={34} />
        <circle
          cx={230}
          cy={230}
          r={180}
          fill="none"
          stroke={ready ? C.mint : C.pink}
          strokeWidth={34}
          strokeLinecap="round"
          strokeDasharray={`${circumference * progress} ${circumference}`}
          transform="rotate(-90 230 230)"
        />
        {ready ? (
          <path
            d="M160 236 L210 286 L304 182"
            fill="none"
            stroke={C.mint}
            strokeWidth={30}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - tween(frame, beats.ready, beats.ready + 12, 0, 1)}
          />
        ) : (
          <text
            x={230}
            y={266}
            textAnchor="middle"
            fontFamily={FONT}
            fontWeight={800}
            fontSize={108}
            fill={C.ink}
            style={{letterSpacing: '-0.04em'}}
          >
            {Math.round(progress * 100)}%
          </text>
        )}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 726,
          width: 460,
          textAlign: 'center',
        }}
      >
        <span
          style={{
            display: 'inline-block',
            padding: '14px 34px',
            borderRadius: 40,
            backgroundColor: C.pink,
            color: C.white,
            fontSize: 38,
            fontWeight: 800,
            transform: `scale(${readyPop})`,
          }}
        >
          Bereit. Los geht's!
        </span>
      </div>

      <Row
        frame={frame}
        index={0}
        enter={beats.zoom + 8}
        done={beats.apps}
        icon="apps"
        title="Apps"
      >
        {APP_COLORS.map((color, index) => (
          <div
            key={color}
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              backgroundColor: color,
              transform: `scale(${pop(frame, beats.zoom + 20 + index * ((beats.apps - beats.zoom - 24) / 5))})`,
            }}
          />
        ))}
      </Row>
      <Row
        frame={frame}
        index={1}
        enter={beats.zoom + 13}
        done={beats.settings}
        icon="sliders"
        title="Einstellungen"
      >
        {[0, 1, 2].map((index) => {
          const on = tween(
            frame,
            beats.apps + 4 + index * 6,
            beats.apps + 12 + index * 6,
            0,
            1,
            easeInOut,
          );
          return (
            <div
              key={index}
              style={{
                width: 84,
                height: 44,
                padding: 5,
                boxSizing: 'border-box',
                borderRadius: 22,
                backgroundColor: on > 0.5 ? C.mint : '#d9d6e4',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: C.white,
                  transform: `translateX(${on * 40}px)`,
                }}
              />
            </div>
          );
        })}
      </Row>
      <Row
        frame={frame}
        index={2}
        enter={beats.zoom + 18}
        done={beats.security}
        icon="shield"
        title="Sicherheit"
      >
        <div
          style={{
            width: 380,
            height: 18,
            overflow: 'hidden',
            borderRadius: 9,
            backgroundColor: '#e7e3f3',
          }}
        >
          <div
            style={{
              width: `${tween(frame, beats.settings, beats.security, 4, 100, easeInOut)}%`,
              height: '100%',
              borderRadius: 9,
              backgroundColor: C.mint,
            }}
          />
        </div>
      </Row>

      <Burst frame={frame} start={beats.ready + 1} x={370} y={480} distance={420} count={26} duration={32} />
    </div>
  );
};

const LoginScreen: FC<{frame: number}> = ({frame}) => {
  const beats = setupBeats;
  const clicked = frame >= beats.login + 16;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(150deg, ${C.white}, ${C.lilac})`,
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          width: 230,
          height: 230,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          backgroundColor: C.pink,
          transform: `scale(${pop(frame, beats.login - 6)})`,
        }}
      >
        <Icon name="user" size={140} color={C.white} strokeWidth={1.8} />
      </div>
      <div style={{marginTop: 40, color: C.ink, fontSize: 84, fontWeight: 800}}>
        Hallo Lea
      </div>
      <div style={{display: 'flex', gap: 26, marginTop: 44}}>
        <div
          style={{
            width: 620,
            height: 130,
            display: 'flex',
            alignItems: 'center',
            gap: 26,
            padding: '0 48px',
            boxSizing: 'border-box',
            borderRadius: 36,
            backgroundColor: C.white,
            border: `6px solid ${C.line}`,
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div
              key={index}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: C.ink,
                transform: `scale(${pop(frame, beats.login + index * 2)})`,
              }}
            />
          ))}
        </div>
        <div
          style={{
            width: 130,
            height: 130,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 36,
            backgroundColor: clicked ? C.mint : C.pink,
            transform: `scale(${clicked ? 0.9 + 0.1 * pop(frame, beats.login + 16) : 1})`,
          }}
        >
          <Icon name="check" size={76} color={C.white} strokeWidth={3} />
        </div>
      </div>
    </div>
  );
};

const BootScreen: FC<{frame: number}> = ({frame}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `radial-gradient(circle at 50% 45%, ${C.pinkDark}, ${C.ink} 75%)`,
    }}
  >
    <UniqCube
      size={300}
      style={{
        transform: `scale(${0.9 + 0.1 * Math.sin(frame / 4)})`,
      }}
    />
  </div>
);

export const SetupScene: FC = () => {
  const frame = useCurrentFrame();
  const {duration} = sceneOf('setup');
  const beats = setupBeats;

  const boxDrop = pop(frame, 2);
  const flaps = tween(frame, beats.unbox, beats.unbox + 10, 0, 1);
  const rise = tween(frame, beats.unbox + 4, beats.unbox + 18, 0, 1);
  const boxLeaves = tween(frame, beats.unbox + 14, beats.unbox + 26, 0, 1, easeInOut);
  const settle = tween(frame, beats.power - 12, beats.power - 2, 0, 1, easeInOut);
  const open = tween(frame, beats.power, beats.power + 12, 0, 1);
  const opened = frame >= beats.power;
  const slabY = 600 - 250 * rise + 290 * settle;

  const zoom = tween(frame, beats.zoom, beats.zoom + 28, 0, 1, easeInOut);
  const push = 1 + 0.03 * (frame / duration);
  const scale = push * ZOOM ** zoom;
  const autopilot = tween(frame, beats.login + 20, beats.login + 28, 0, 1);

  const cheer = glide(frame, beats.power + 4, 14) - glide(frame, beats.login - 6, 14);
  const point = glide(frame, beats.unbox - 6, 14) - glide(frame, beats.power, 14);
  const armRight: ArmPose = [8 + 62 * point + 142 * cheer, 4 + 96 * point + 160 * cheer];
  const armLeft: ArmPose = [8 + 142 * cheer, 4 + 160 * cheer];

  return (
    <AbsoluteFill style={{backgroundColor: '#f4eee5', fontFamily: FONT, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${(960 - SCREEN.centerX) * zoom}px, ${(540 - SCREEN.centerY) * zoom}px) scale(${scale})`,
          transformOrigin: `${SCREEN.centerX}px ${SCREEN.centerY}px`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: -400,
            right: -400,
            top: 872,
            bottom: -400,
            backgroundColor: '#e2d5c1',
            borderTop: '10px solid #d3c4ad',
          }}
        />
        <WallWindow x={96} y={120} width={400} height={330} drift={frame * 0.35} />
        <div
          style={{
            position: 'absolute',
            left: 1580,
            top: 150,
            width: 210,
            height: 250,
            borderRadius: 14,
            border: `12px solid ${C.white}`,
            boxSizing: 'border-box',
            backgroundColor: C.lilac,
            boxShadow: '0 10px 30px rgba(14,16,33,0.08)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 34,
              top: 40,
              width: 96,
              height: 96,
              borderRadius: '50%',
              backgroundColor: C.pink,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 70,
              top: 110,
              width: 120,
              height: 120,
              borderRadius: 20,
              backgroundColor: C.ink,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 300,
            top: 866,
            width: 1500,
            height: 60,
            borderRadius: '50%',
            backgroundColor: 'rgba(14,16,33,0.07)',
          }}
        />
        <Plant x={1790} ground={884} scale={1.25} sway={Math.sin(frame / 20) * 2.5} />

        <Person
          look={LEA}
          height={580}
          armLeft={armLeft}
          armRight={armRight}
          blink={blinking(frame)}
          mouth={cheer > 0.4 ? 'open' : 'smile'}
          headTilt={4 * point}
          style={{left: 420, top: 320 - cheer * 14}}
        />

        <Desk x={820} y={640} width={840} height={240} />
        <DeskLamp x={1500} ground={640} on={opened ? 1 : 0.5} />

        {!opened ? (
          <LaptopClosed
            width={330}
            style={{left: LAPTOP.x, top: slabY, opacity: rise > 0 ? 1 : 0}}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            left: LAPTOP.x - 170 - 320 * boxLeaves,
            top: 430 - (1 - boxDrop) * 520,
            width: 340,
            height: 210,
            opacity: 1 - boxLeaves,
            transform: `scale(${1 - boxLeaves * 0.35}) rotate(${-10 * boxLeaves}deg)`,
            transformOrigin: '50% 100%',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 12,
              backgroundColor: '#d9a877',
              boxShadow: 'inset 0 -16px 0 rgba(14,16,33,0.08)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 150,
              top: 0,
              width: 40,
              height: 210,
              backgroundColor: C.pink,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 26,
              top: 110,
              width: 92,
              height: 70,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              backgroundColor: '#f6ead9',
            }}
          >
            <UniqCube size={44} />
          </div>
          {[-1, 1].map((side) => (
            <div
              key={side}
              style={{
                position: 'absolute',
                [side < 0 ? 'left' : 'right']: 0,
                top: -16,
                width: 172,
                height: 18,
                borderRadius: 6,
                backgroundColor: '#c4915f',
                transform: `rotate(${side * -125 * flaps}deg)`,
                transformOrigin: side < 0 ? '0 100%' : '100% 100%',
              }}
            />
          ))}
        </div>

        {opened ? (
          <Laptop width={LAPTOP.width} open={open} style={{left: LAPTOP.x, top: LAPTOP.y}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: VIRTUAL.width,
                height: VIRTUAL.height,
                transform: `scale(${SCREEN_SCALE})`,
                transformOrigin: '0 0',
              }}
            >
              {frame < beats.login - 4 ? <BootScreen frame={frame} /> : null}
              {frame >= beats.login - 4 && autopilot < 1 ? <LoginScreen frame={frame} /> : null}
              {autopilot > 0 ? (
                <div style={{position: 'absolute', inset: 0, opacity: autopilot}}>
                  <AutopilotScreen frame={frame} />
                </div>
              ) : null}
            </div>
          </Laptop>
        ) : null}
        {opened && zoom < 0.2 ? (
          <div
            style={{
              position: 'absolute',
              left: SCREEN.centerX - 330,
              top: SCREEN.centerY - 240,
              width: 660,
              height: 480,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(223,36,84,0.16), rgba(223,36,84,0) 68%)',
              opacity: tween(frame, beats.power + 4, beats.power + 16, 0, 1),
            }}
          />
        ) : null}
      </AbsoluteFill>

      <div style={{opacity: 1 - zoom}}>
        <BrandBar frame={frame} />
      </div>
      <StepTitle frame={frame} step="3" title="Automatisch eingerichtet" />
    </AbsoluteFill>
  );
};
