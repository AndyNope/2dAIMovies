import type {CSSProperties, FC} from 'react';
import {C} from '../theme';
import {UniqLogo} from './Logo';

export const Cloud: FC<{x: number; y: number; scale?: number; opacity?: number}> = ({
  x,
  y,
  scale = 1,
  opacity = 1,
}) => (
  <svg
    viewBox="0 0 220 90"
    width={220 * scale}
    height={90 * scale}
    style={{position: 'absolute', left: x, top: y, opacity}}
  >
    <path
      d="M30 86 C8 86 4 58 28 54 C26 30 62 20 76 40 C88 10 138 12 144 46 C170 36 198 52 190 72 C204 76 200 86 188 86 Z"
      fill={C.white}
    />
  </svg>
);

export const Tree: FC<{x: number; ground: number; scale?: number; tone?: string}> = ({
  x,
  ground,
  scale = 1,
  tone = '#8fcaa5',
}) => (
  <svg
    viewBox="0 0 160 260"
    width={160 * scale}
    height={260 * scale}
    style={{position: 'absolute', left: x - 80 * scale, top: ground - 260 * scale}}
  >
    <rect x={72} y={150} width={16} height={110} rx={6} fill="#8a6248" />
    <ellipse cx={80} cy={100} rx={70} ry={92} fill={tone} />
    <ellipse cx={58} cy={80} rx={30} ry={42} fill={C.white} opacity={0.16} />
  </svg>
);

export const StreetLamp: FC<{x: number; ground: number}> = ({x, ground}) => (
  <svg
    viewBox="0 0 80 300"
    width={80}
    height={300}
    style={{position: 'absolute', left: x - 12, top: ground - 300}}
  >
    <path
      d="M12 300 V40 Q12 16 36 16 H58"
      fill="none"
      stroke="#5b5f7a"
      strokeWidth={8}
      strokeLinecap="round"
    />
    <rect x={46} y={10} width={30} height={14} rx={7} fill={C.sun} />
  </svg>
);

export const Plant: FC<{x: number; ground: number; scale?: number; sway?: number}> = ({
  x,
  ground,
  scale = 1,
  sway = 0,
}) => (
  <svg
    viewBox="0 0 160 240"
    width={160 * scale}
    height={240 * scale}
    style={{
      position: 'absolute',
      left: x - 80 * scale,
      top: ground - 240 * scale,
      overflow: 'visible',
    }}
  >
    <g transform={`rotate(${sway} 80 170)`}>
      <path d="M80 172 C70 110 40 96 26 60 C62 70 82 104 80 172 Z" fill="#5fae86" />
      <path d="M80 172 C84 100 108 70 132 44 C128 96 108 130 80 172 Z" fill="#7cc49b" />
      <path d="M80 172 C78 120 76 70 82 20 C98 70 96 126 80 172 Z" fill="#4c9a74" />
    </g>
    <path d="M44 168 H116 L106 236 Q104 240 98 240 H62 Q56 240 54 236 Z" fill="#f0e3d2" />
    <rect x={40} y={162} width={80} height={16} rx={8} fill="#e2d1bb" />
  </svg>
);

export const DeskLamp: FC<{x: number; ground: number; on?: number}> = ({
  x,
  ground,
  on = 1,
}) => (
  <svg
    viewBox="0 0 200 240"
    width={200}
    height={240}
    style={{position: 'absolute', left: x - 60, top: ground - 240, overflow: 'visible'}}
  >
    <path d="M150 96 L210 230 L60 230 Z" fill={C.sun} opacity={0.18 * on} />
    <path
      d="M60 232 V120 L120 60"
      fill="none"
      stroke={C.inkSoft}
      strokeWidth={9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M104 40 L164 70 L140 108 L88 80 Z" fill={C.pink} />
    <rect x={28} y={224} width={64} height={12} rx={6} fill={C.inkSoft} />
  </svg>
);

/** Window with a view of the sky; `drift` moves the clouds. */
export const WallWindow: FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  drift?: number;
}> = ({x, y, width, height, drift = 0}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width,
      height,
      overflow: 'hidden',
      borderRadius: 18,
      border: `14px solid ${C.white}`,
      boxSizing: 'border-box',
      background: `linear-gradient(${C.skyDeep}, ${C.sky})`,
      boxShadow: '0 10px 30px rgba(14,16,33,0.08)',
    }}
  >
    <Cloud x={-40 + drift} y={height * 0.14} scale={0.8} opacity={0.95} />
    <Cloud x={width * 0.45 + drift * 0.6} y={height * 0.46} scale={0.6} opacity={0.8} />
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: 0,
        bottom: 0,
        width: 10,
        marginLeft: -5,
        backgroundColor: C.white,
      }}
    />
  </div>
);

export const Desk: FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  top?: string;
  legs?: string;
}> = ({x, y, width, height, top = C.wood, legs = C.woodDark}) => (
  <div style={{position: 'absolute', left: x, top: y, width, height}}>
    <div
      style={{
        position: 'absolute',
        left: 40,
        top: 20,
        width: 22,
        bottom: 0,
        backgroundColor: legs,
      }}
    />
    <div
      style={{
        position: 'absolute',
        right: 40,
        top: 20,
        width: 22,
        bottom: 0,
        backgroundColor: legs,
      }}
    />
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width,
        height: 30,
        borderRadius: 10,
        backgroundColor: top,
        boxShadow: 'inset 0 -8px 0 rgba(14,16,33,0.12)',
      }}
    />
  </div>
);

export const House: FC<{x: number; ground: number; style?: CSSProperties}> = ({
  x,
  ground,
  style,
}) => (
  <svg
    viewBox="0 0 520 460"
    width={520}
    height={460}
    style={{position: 'absolute', left: x, top: ground - 460, ...style}}
  >
    <rect x={376} y={70} width={44} height={110} fill="#b9566c" />
    <path d="M20 200 L260 30 L500 200 Z" fill={C.pinkDark} />
    <path d="M20 200 L260 30 L276 42 L52 200 Z" fill="#000" opacity={0.12} />
    <rect x={56} y={196} width={408} height={264} fill="#fdf8f0" />
    <rect x={56} y={196} width={408} height={18} fill="#000" opacity={0.07} />
    <rect x={104} y={282} width={96} height={178} rx={10} fill={C.pink} />
    <circle cx={182} cy={376} r={7} fill={C.sun} />
    <rect x={92} y={452} width={120} height={10} rx={3} fill="#d9cdbd" />
    <rect x={272} y={262} width={150} height={118} rx={10} fill={C.white} />
    <rect x={284} y={274} width={126} height={94} rx={4} fill={C.skyDeep} />
    <rect x={343} y={274} width={8} height={94} fill={C.white} />
    <rect x={284} y={317} width={126} height={8} fill={C.white} />
    <rect x={262} y={380} width={170} height={18} rx={6} fill="#e8dccb" />
    <circle cx={292} cy={376} r={15} fill="#e58aa0" />
    <circle cx={322} cy={372} r={17} fill="#8fcaa5" />
    <circle cx={356} cy={376} r={15} fill={C.sun} />
    <circle cx={390} cy={372} r={17} fill="#8fcaa5" />
  </svg>
);

export const Office: FC<{x: number; ground: number}> = ({x, ground}) => (
  <svg
    viewBox="0 0 420 620"
    width={420}
    height={620}
    style={{position: 'absolute', left: x, top: ground - 620}}
  >
    <rect x={20} y={20} width={380} height={600} rx={14} fill="#5b6298" />
    <rect x={20} y={20} width={380} height={26} rx={12} fill="#474d80" />
    {Array.from({length: 5}, (_, row) =>
      Array.from({length: 4}, (__, column) => (
        <rect
          key={`${row}-${column}`}
          x={52 + column * 84}
          y={76 + row * 88}
          width={62}
          height={60}
          rx={8}
          fill={(row * 3 + column) % 4 === 1 ? C.sun : '#cfe3f5'}
          opacity={(row * 3 + column) % 4 === 1 ? 0.95 : 0.9}
        />
      )),
    )}
    <rect x={150} y={520} width={120} height={100} rx={8} fill="#2f335a" />
    <rect x={207} y={520} width={6} height={100} fill="#5b6298" />
  </svg>
);

/** Delivery van seen from the side, driving to the right. */
export const Van: FC<{
  x: number;
  ground: number;
  wheelAngle: number;
  bounce?: number;
  pitch?: number;
}> = ({x, ground, wheelAngle, bounce = 0, pitch = 0}) => {
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 268)`}>
      <circle r={50} fill="#191b30" />
      <circle r={28} fill="#d4d6e2" />
      <g transform={`rotate(${wheelAngle})`}>
        {[0, 60, 120].map((angle) => (
          <rect
            key={angle}
            x={-27}
            y={-4}
            width={54}
            height={8}
            rx={4}
            fill="#8f93a8"
            transform={`rotate(${angle})`}
          />
        ))}
      </g>
      <circle r={9} fill="#191b30" />
    </g>
  );
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: ground - 318,
        width: 700,
        height: 320,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 60,
          bottom: -8,
          width: 600,
          height: 26,
          borderRadius: '50%',
          backgroundColor: 'rgba(14,16,33,0.22)',
        }}
      />
      <svg
        viewBox="0 0 700 320"
        width={700}
        height={320}
        style={{position: 'absolute', overflow: 'visible'}}
      >
        <g transform={`translate(0 ${bounce}) rotate(${pitch} 350 268)`}>
          <rect x={30} y={236} width={640} height={26} rx={8} fill="#23253d" />
          <rect x={22} y={30} width={430} height={214} rx={20} fill={C.white} />
          <rect x={22} y={200} width={430} height={44} fill={C.pink} />
          <path d="M22 224 H452 V226 Q452 244 434 244 H40 Q22 244 22 226 Z" fill={C.pinkDark} />
          <path
            d="M462 84 H560 Q584 84 598 104 L650 176 Q664 194 664 214 V244 H462 Z"
            fill="#f1f0f7"
          />
          <path d="M482 104 H556 Q572 104 582 118 L622 176 H482 Z" fill="#3b4270" />
          <path d="M500 104 L536 176 H562 L526 104 Z" fill={C.white} opacity={0.14} />
          <rect x={462} y={196} width={202} height={14} fill={C.pink} />
          <rect x={640} y={206} width={26} height={18} rx={6} fill={C.sun} />
          <rect x={486} y={186} width={30} height={7} rx={3.5} fill="#b9bccb" />
          <rect x={452} y={84} width={12} height={160} fill="#d5d7e3" />
        </g>
        {wheel(170)}
        {wheel(552)}
      </svg>
      <UniqLogo
        width={250}
        style={{
          position: 'absolute',
          left: 112,
          top: 72 + bounce,
        }}
      />
    </div>
  );
};

export const Parcel: FC<{
  x: number;
  y: number;
  size: number;
  rotate?: number;
  style?: CSSProperties;
}> = ({x, y, size, rotate = 0, style}) => (
  <svg
    viewBox="0 0 120 100"
    width={size}
    height={(size * 100) / 120}
    style={{
      position: 'absolute',
      left: x - size / 2,
      top: y - (size * 100) / 240,
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    <rect x={4} y={10} width={112} height={86} rx={8} fill="#d9a877" />
    <rect x={4} y={10} width={112} height={20} rx={8} fill="#c4915f" />
    <rect x={50} y={10} width={20} height={86} fill={C.pink} />
    <rect x={14} y={62} width={26} height={22} rx={3} fill="#f6ead9" />
  </svg>
);
