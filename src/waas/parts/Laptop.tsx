import type {CSSProperties, FC, ReactNode} from 'react';
import {C} from '../theme';
import {UniqCube} from './Logo';

/**
 * A laptop seen from the front. `open` (0–1) folds the lid up; children are
 * rendered on the screen. The origin is the bottom centre of the base.
 */
export const Laptop: FC<{
  width: number;
  open?: number;
  children?: ReactNode;
  style?: CSSProperties;
}> = ({width, open = 1, children, style}) => {
  const lidHeight = width * 0.64;
  const bezel = width * 0.026;
  const base = width * 0.045;
  return (
    <div
      style={{
        position: 'absolute',
        width,
        height: lidHeight + base,
        marginLeft: -width / 2,
        marginTop: -(lidHeight + base),
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width,
          height: lidHeight,
          padding: bezel,
          boxSizing: 'border-box',
          borderRadius: `${width * 0.04}px ${width * 0.04}px ${width * 0.012}px ${width * 0.012}px`,
          backgroundColor: '#1b1d33',
          transform: `scaleY(${Math.max(0.02, open)})`,
          transformOrigin: '50% 100%',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            overflow: 'hidden',
            borderRadius: width * 0.016,
            backgroundColor: '#0b0c18',
          }}
        >
          {children}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: -width * 0.07,
          top: lidHeight,
          width: width * 1.14,
          height: base,
          borderRadius: `${base * 0.25}px ${base * 0.25}px ${base}px ${base}px`,
          background: 'linear-gradient(#d9dbe6, #b9bccb)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            width: width * 0.16,
            height: base * 0.34,
            marginLeft: -width * 0.08,
            borderRadius: `0 0 ${base}px ${base}px`,
            backgroundColor: '#a4a8ba',
          }}
        />
      </div>
    </div>
  );
};

/** A laptop seen from behind (lid with the UNIQ cube). */
export const LaptopBack: FC<{width: number; style?: CSSProperties}> = ({
  width,
  style,
}) => {
  const lidHeight = width * 0.64;
  const base = width * 0.04;
  return (
    <div
      style={{
        position: 'absolute',
        width,
        height: lidHeight + base,
        marginLeft: -width / 2,
        marginTop: -(lidHeight + base),
        ...style,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: `0 0 ${base}px 0`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: `${width * 0.045}px ${width * 0.045}px ${width * 0.012}px ${width * 0.012}px`,
          background: 'linear-gradient(160deg, #f4f4f9, #d5d7e3)',
          boxShadow: 'inset 0 -6px 0 rgba(14,16,33,0.06)',
        }}
      >
        <UniqCube size={width * 0.2} />
      </div>
      <div
        style={{
          position: 'absolute',
          left: -width * 0.05,
          bottom: 0,
          width: width * 1.1,
          height: base,
          borderRadius: `${base * 0.25}px ${base * 0.25}px ${base}px ${base}px`,
          backgroundColor: '#aeb1c2',
        }}
      />
    </div>
  );
};

/** A closed laptop lying flat, seen from the front edge. */
export const LaptopClosed: FC<{width: number; style?: CSSProperties}> = ({
  width,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      width,
      height: width * 0.06,
      marginLeft: -width / 2,
      marginTop: -width * 0.06,
      borderRadius: width * 0.03,
      background: `linear-gradient(${C.white}, #c3c6d4)`,
      boxShadow: '0 2px 0 rgba(14,16,33,0.2)',
      ...style,
    }}
  />
);
