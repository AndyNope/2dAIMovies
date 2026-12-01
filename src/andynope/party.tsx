import type {FC} from 'react';
import {Andy, Bolt, Lumi, Nimbus, type AndyPose, type BoltMood, type LumiMood} from './sprites';

type RidersProps = {
  x: number;
  y: number;
  f: number;
  z?: number;
  r?: number;
  happy?: boolean;
  andy?: AndyPose | null;
  expr?: 'n' | 'c' | 'w' | 's';
  bolt?: BoltMood | null;
  boltArms?: 'down' | 'up' | 'punch';
  lumi?: LumiMood | null;
  flip?: boolean;
};

/** Nimbus the sky whale with the whole party on its back; (x, y) is the saddle. */
export const Riders: FC<RidersProps> = ({
  x,
  y,
  f,
  z = 1,
  r = 0,
  happy,
  andy = 'ride',
  expr = 'n',
  bolt = 'on',
  boltArms = 'down',
  lumi = 'ok',
  flip,
}) => {
  const bob = Math.round(Math.sin(f / 11) * 2);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -z : z} ${z})`}>
      <Nimbus x={0} y={0} f={f} happy={happy} />
      {bolt ? <Bolt x={-25} y={bob + 2} f={f} mood={bolt} arms={boltArms} /> : null}
      {andy ? <Andy x={-1} y={bob + (andy === 'ride' ? 10 : 2)} f={f} pose={andy} expr={expr} /> : null}
      {lumi ? <Lumi x={24} y={bob - 30} f={f} mood={lumi} /> : null}
    </g>
  );
};
