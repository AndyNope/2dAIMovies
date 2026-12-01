import type {FC, ReactNode} from 'react';
import {Glow, H, R, Tile, W, rnd} from './engine';
import {Ground, Moon, Sky, Stars, cloudBand, mesas, peaks, scrapHeaps, skyline, type SkyName} from './world';

type SetProps = {
  f: number;
  /** World scroll in pixels; grows as the camera travels right. */
  scroll?: number;
};

/** The city AndyNope lives in, at night. */
export const CitySet: FC<SetProps & {ground?: boolean}> = ({f, scroll = 0, ground = true}) => (
  <>
    <Sky sky="night" />
    <Stars f={f} scroll={scroll * 0.02} />
    <Moon x={380 - scroll * 0.03} y={52} />
    <circle cx={318 - scroll * 0.03} cy={84} r={7} fill="#f0b6d0" />
    <Tile s={skyline(1, 96, '#262a68', '#5a76dc')} y={106} scroll={scroll * 0.25} />
    <Tile s={skyline(2, 76, '#15153c', '#7fe9ff', 0.3)} y={128} scroll={scroll * 0.5} />
    {ground ? <Ground c="#101030" c2="#23235a" scroll={scroll} edge="#3a3a86" /> : null}
  </>
);

/** Open desert between the city and the scrapyard. */
export const DesertSet: FC<SetProps & {moonX?: number; moonZ?: number}> = ({f, scroll = 0, moonX = 370, moonZ = 1}) => (
  <>
    <Sky sky="desert" />
    <Stars f={f} scroll={scroll * 0.02} seed={4} />
    <Moon x={moonX} y={58} z={moonZ} />
    <Tile s={mesas(3, 84, '#3b2b6a', '#5d4896')} y={118} scroll={scroll * 0.18} />
    <Tile s={mesas(5, 64, '#281c4e', '#49387e')} y={140} scroll={scroll * 0.42} />
    <Ground c="#1d1539" c2="#372a62" scroll={scroll} edge="#5d4896" />
  </>
);

const SCRAP_PAL = {
  scrap: {far: '#18343c', farHi: '#2e5a64', near: '#0e2129', nearHi: '#26484f', g: '#0a181e', g2: '#1b343b', edge: '#32606a'},
  battle: {far: '#4c1b4a', farHi: '#7a2f6a', near: '#2b0f32', nearHi: '#5a2456', g: '#190821', g2: '#3b1742', edge: '#8a2f55'},
  ash: {far: '#2c2c44', farHi: '#4a4a66', near: '#1b1b2e', nearHi: '#38384e', g: '#121220', g2: '#2a2a40', edge: '#4a4a66'},
} as const;

/** The scrapyard; `eyes` red drone eyes glow in the far heaps. `mid` is drawn between the two heap layers. */
export const ScrapSet: FC<SetProps & {tone?: keyof typeof SCRAP_PAL; eyes?: number; ground?: boolean; mid?: ReactNode}> = ({
  f,
  scroll = 0,
  tone = 'scrap',
  eyes = 0,
  ground = true,
  mid,
}) => {
  const c = SCRAP_PAL[tone];
  return (
    <>
      <Sky sky={tone as SkyName} />
      <Stars f={f} scroll={scroll * 0.02} n={50} seed={9} o={0.7} />
      <Tile s={scrapHeaps(1, 100, c.far, c.farHi)} y={104} scroll={scroll * 0.25} />
      {Array.from({length: eyes}, (_, i) => {
        const x = ((((40 + rnd(i, 21) * 420 - scroll * 0.25) % W) + W) % W);
        const y = 150 + rnd(i, 22) * 34;
        const on = (f + i * 5) % 50 > 4;
        return on ? (
          <g key={i}>
            <Glow x={x + 3} y={y} r={8} c="R" o={0.7} />
            <R x={Math.round(x)} y={Math.round(y)} w={2} h={2} c="#ff3b4e" />
            <R x={Math.round(x) + 5} y={Math.round(y)} w={2} h={2} c="#ff3b4e" />
          </g>
        ) : null;
      })}
      {mid}
      <Tile s={scrapHeaps(2, 78, c.near, c.nearHi)} y={130} scroll={scroll * 0.55} />
      {ground ? <Ground c={c.g} c2={c.g2} scroll={scroll} edge={c.edge} /> : null}
    </>
  );
};

const CLOUD_PAL = {
  clouds: {a: '#2c377c', aH: '#4d5aae', b: '#3f4d9a', bH: '#7381d4', c: '#5868b8', cH: '#a9b2ef', peak: '#1c2360', snow: '#5b68b4'},
  boss: {a: '#3c1126', aH: '#6c1e36', b: '#5c1a32', bH: '#912c46', c: '#7c2439', cH: '#c44d5f', peak: '#24091a', snow: '#5c1a32'},
  ash: {a: '#2a2a40', aH: '#48485f', b: '#3a3a52', bH: '#5c5c76', c: '#4c4c66', cH: '#7e7e98', peak: '#1a1a2c', snow: '#3a3a52'},
  predawn: {a: '#5b4690', aH: '#8f6ab0', b: '#8a5ea4', bH: '#c58cc0', c: '#c07fae', cH: '#f2b6c6', peak: '#2c2562', snow: '#7a66a8'},
  dawn: {a: '#b47eba', aH: '#e3acd2', b: '#d89dc2', bH: '#ffd3da', c: '#f3bccb', cH: '#fff2e2', peak: '#6a5a9c', snow: '#d8c4e6'},
  day: {a: '#c9cdf2', aH: '#ffffff', b: '#dfe2fa', bH: '#ffffff', c: '#f1f2ff', cH: '#ffffff', peak: '#7f8fd0', snow: '#eef0ff'},
} as const;

export type CloudTone = keyof typeof CLOUD_PAL;

/** Above the clouds. `low` shifts the cloud sea down to open up the sky. */
export const CloudSet: FC<SetProps & {tone?: CloudTone; moon?: boolean; low?: number; stars?: number; peaksOn?: boolean}> = ({
  f,
  scroll = 0,
  tone = 'clouds',
  moon = true,
  low = 0,
  stars = 1,
  peaksOn = true,
}) => {
  const c = CLOUD_PAL[tone];
  return (
    <>
      <Sky sky={tone as SkyName} />
      {stars > 0 ? <Stars f={f} scroll={scroll * 0.01} seed={12} o={stars} /> : null}
      {moon ? <Moon x={110 - scroll * 0.01} y={56} /> : null}
      {peaksOn ? <Tile s={peaks(4, 90, c.peak, c.snow)} y={112 + low} scroll={scroll * 0.08} /> : null}
      <Tile s={cloudBand(1, 60, c.a, c.aH)} y={150 + low} scroll={scroll * 0.2} />
      <Tile s={cloudBand(2, 66, c.b, c.bH)} y={182 + low} scroll={scroll * 0.45} />
      <Tile s={cloudBand(3, 70, c.c, c.cH)} y={214 + low} scroll={scroll * 0.9} />
      <rect x={0} y={270 + low} width={W} height={Math.max(0, -low) + 2} fill={c.c} />
    </>
  );
};

/** Foreground clouds drifting past the lens. */
export const CloudFront: FC<{scroll?: number; tone?: CloudTone; y?: number; o?: number}> = ({scroll = 0, tone = 'clouds', y = 236, o = 1}) => (
  <Tile s={cloudBand(7, 70, CLOUD_PAL[tone].c, CLOUD_PAL[tone].cH, 14)} y={y} scroll={scroll * 1.6} o={o} />
);

/** Darkness everywhere except around a light source. */
export const Dark: FC<{o?: number; c?: string}> = ({o = 0.45, c = '#04030c'}) => <rect x={-20} y={-20} width={W + 40} height={H + 40} fill={c} opacity={o} />;
