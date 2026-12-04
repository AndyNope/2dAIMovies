import type {FC} from 'react';
import {AndyFigure, Bolt, POSES} from '../../race/cast';
import {PrizeShip} from '../../race/ships';
import {Cam, G, Glow, Sparkle, Txt} from '../../race/kit';
import {lerp, out3, ramp} from '../../race/time';
import {BoltAt, LumiFriend} from '../cast';
import {Firefly, JungleWorld} from '../world';
import type {Cue, ShotProps} from '../types';

const S31CrashSite: FC<ShotProps> = ({t, b}) => {
  const wake = ramp(b, 1, 8, 0, 1, out3);
  return (
    <>
      <JungleWorld t={t} crash />
      <Cam x={960} y={lerp(410, 600, wake)} z={lerp(1.38, 0.94, wake)}>
        <G x={1040} y={780} s={0.96} r={-9}>
          <PrizeShip t={t} flame={0} />
        </G>
        <path d="M470,770 Q900,650 1460,760 L1600,1010 L300,1010Z" fill="#192d3d" stroke="#34715d" strokeWidth={12} />
        <Glow x={1060} y={760} r={340} c="Orange" o={0.2 * (1 - wake)} />
        <G x={610} y={990} s={0.63 + 0.08 * wake}>
          <AndyFigure f={{t, mouth: 'o', sweat: true, sparkle: 0.2}} pose={{...POSES.stand, crouch: 10 * (1 - wake), lean: -4 * wake}} />
        </G>
        <LumiFriend x={970} y={810 - 20 * wake} t={t} s={0.53} mood={wake > 0.5 ? 'soft' : 'wow'} glow={0.65} />
        <BoltAt x={1320} y={950} t={t} s={0.62} eyes={wake > 0.6 ? 'happy' : 'wide'} arms={wake > 0.6 ? 130 : 70} />
        {[0, 1, 2, 3].map((i) => <Firefly key={i} x={330 + i * 390} y={370 + 90 * Math.sin(i)} t={t} seed={i + 2} />)}
        <Sparkle x={1460} y={280} r={22} c="#bcffcb" rot={t * 35} />
        <Txt x={960} y={147} size={44} fill="#ddffe5" spacing={7} o={wake}>
          EVERYONE OK?
        </Txt>
      </Cam>
    </>
  );
};

const S32EyesInTheDark: FC<ShotProps> = ({t, b}) => {
  const eyes = ramp(b, 2, 7, 0, 1, out3);
  return (
    <>
      <JungleWorld t={t} />
      <Cam x={960 + 22 * Math.sin(t * 0.4)} y={540 + 14 * Math.sin(t * 0.5)} z={1.04 + 0.08 * eyes}>
        <path d="M0,750 Q960,610 1920,760 L1920,1080 L0,1080Z" fill="#0c1a2e" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x = 170 + i * 310;
          const y = 390 + (i % 3) * 90;
          return (
            <g key={i} opacity={eyes}>
              <ellipse cx={x} cy={y} rx={56 + 8 * Math.sin(t * 2 + i)} ry={20} fill="#d4ff9d" />
              <ellipse cx={x} cy={y} rx={14} ry={23} fill="#183d30" />
              <Glow x={x} y={y} r={145} c="Mint" o={0.46} />
              <path d={`M${x - 100},${y + 60} Q${x},${y + 145} ${x + 110},${y + 50}`} fill="none" stroke="#27514b" strokeWidth={23} strokeLinecap="round" />
            </g>
          );
        })}
        <G x={720} y={900} s={0.65}>
          <AndyFigure f={{t, mouth: 'o', sweat: true, browUp: 0.8}} pose={{...POSES.lookUp, back: true}} />
        </G>
        <LumiFriend x={1020} y={710} t={t} s={0.51} mood={eyes > 0.7 ? 'wow' : 'soft'} glow={0.75} />
        <g transform="translate(1250 890) scale(0.54)">
          <Bolt p={{t, back: true, eyes: 'wide', armL: 95, armR: 95}} />
        </g>
        <Glow x={960} y={550} r={600} c="Mint" o={0.1 + 0.16 * eyes} />
        <Txt x={960} y={168} size={43} fill="#c6ffcf" spacing={8} o={eyes}>
          ...WHO'S OUT THERE?
        </Txt>
      </Cam>
    </>
  );
};

const S33ToBeContinued: FC<ShotProps> = ({t, b}) => {
  const title = ramp(b, 2, 4.5, 0, 1, out3);
  return (
    <>
      <JungleWorld t={t} />
      <Cam x={960} y={570 + 22 * Math.sin(t * 0.3)} z={1 + 0.04 * Math.sin(t * 0.4)}>
        <path d="M0,775 Q960,650 1920,775 L1920,1080 L0,1080Z" fill="#0d1b30" />
        <G x={960} y={595} s={0.62} r={-3}>
          <PrizeShip t={t} flame={0} />
        </G>
        <G x={680} y={1010} s={0.55}>
          <AndyFigure f={{t, mouth: 'o', browUp: 0.55, sparkle: 0.2}} pose={{...POSES.lookUp, back: true}} />
        </G>
        <LumiFriend x={960} y={815} t={t} s={0.36} mood="soft" glow={0.75} />
        <g transform="translate(1240 980) scale(0.5)">
          <Bolt p={{t, back: true, eyes: 'wide', armL: 76, armR: 76}} />
        </g>
        <ellipse cx={1360} cy={415} rx={250} ry={184} fill="#06101d" stroke="#204c4c" strokeWidth={12} />
        <ellipse cx={1270} cy={400} rx={64} ry={32} fill="#d9ff9e" />
        <ellipse cx={1460} cy={400} rx={64} ry={32} fill="#d9ff9e" />
        <ellipse cx={1270} cy={400} rx={17} ry={35} fill="#173329" />
        <ellipse cx={1460} cy={400} rx={17} ry={35} fill="#173329" />
        <Glow x={1360} y={410} r={400} c="Mint" o={0.45 + 0.12 * Math.sin(t * 2)} />
        <g opacity={title}>
          <rect x={300} y={250} width={1320} height={180} rx={28} fill="rgba(5,12,24,0.68)" stroke="#94ffc0" strokeWidth={5} />
          <Txt x={960} y={372} size={108} fill="#e1ffe8" stroke="#164946" sw={13} spacing={8}>
            TO BE CONTINUED
          </Txt>
        </g>
        {[0, 1, 2, 3, 4].map((i) => <Sparkle key={i} x={360 + i * 300} y={180 + 16 * Math.sin(t * 2 + i)} r={10 + 7 * Math.sin(t * 3 + i)} c="#c8ffd2" rot={t * 35 + i * 20} />)}
      </Cam>
    </>
  );
};

export const ACT6: Cue[] = [
  [12, S31CrashSite],
  [12, S32EyesInTheDark],
  [13, S33ToBeContinued],
];
