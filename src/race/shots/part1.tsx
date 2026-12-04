import type {FC} from 'react';
import {AndyBust, blink} from '../andy';
import {AndyFigure, Bolt, POSES, mixPose} from '../cast';
import {Cam, G, Glow, INK, Say, Sparkle, Txt, Wash, tf} from '../kit';
import type {Cue} from '../RaceFilm';
import {Slam} from '../sets';
import {AndyShipSide, PrizeShip} from '../ships';
import {hash, io3, lerp, out3, outBack, pulse, r1, ramp, seg, type ShotProps} from '../time';
import {Burst, GumPlanet, SKY, Sky, Skyline, Stars} from '../world';

/** The holo billboard that advertises the race. About 1040 × 640. */
export const Billboard: FC<{t: number}> = ({t}) => {
  const flick = 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7.3);
  return (
    <g>
      <rect x={-540} y={-340} width={1080} height={680} rx={36} fill="#1a1040" stroke={INK} strokeWidth={10} />
      <rect x={-500} y={-300} width={1000} height={600} rx={18} fill="#101c52" />
      <Glow x={0} y={0} r={520} c="Cyan" o={0.35} />
      <g transform={tf(0, 14 + 12 * Math.sin(t * 1.8), 0.86)}>
        <g transform={`scale(${r1(0.8 + 0.2 * Math.cos(t * 1.3))} 1)`}>
          <PrizeShip t={t} holo />
        </g>
      </g>
      {Array.from({length: 7}, (_, i) => (
        <Sparkle key={i} x={-420 + hash(i, 1) * 840} y={-190 + hash(i, 2) * 360} r={10 + 16 * Math.abs(Math.sin(t * 2.4 + i * 1.7))} c="#dffcff" />
      ))}
      <Txt x={0} y={-218} size={66} fill="#fff" stroke="#ff3fa4" sw={10} spacing={5}>
        BUBBLEGUM GRAND PRIX
      </Txt>
      <Txt x={0} y={262} size={54} fill="#ffe27a" stroke="#3b1f7a" sw={9} spacing={4} o={0.6 + 0.4 * (Math.sin(t * 6) > -0.3 ? 1 : 0)}>
        1ST PRIZE: THIS STARSHIP!
      </Txt>
      <rect x={-520} y={-320} width={1040} height={640} rx={26} fill="none" stroke="#ff6fd0" strokeWidth={9} opacity={flick} />
    </g>
  );
};

/** Night over the city; a racer streaks through the sky and the camera sinks to the billboard. */
const S01Skyline: FC<ShotProps> = ({t, b}) => {
  const k = seg(b, 1.2, 3.6);
  const sx = lerp(-300, 2300, k);
  const sy = lerp(-120, -420, k);
  return (
    <Cam y={ramp(b, 0, 8, 20, 520, io3)} z={ramp(b, 0, 8, 1.16, 1.02, io3)}>
      <Sky stops={SKY.night} y0={-800} y1={1080} />
      <g transform="translate(0 -760)">
        <Stars t={t} n={150} seed={3} />
      </g>
      <Stars t={t} n={120} y1={700} />
      <GumPlanet x={1420} y={-170} s={0.8} t={t} />
      {k > 0 && k < 1 ? (
        <g>
          <path d={`M${r1(sx - 620)},${r1(sy + 34)} L${r1(sx)},${r1(sy)}`} stroke="#7ff4ff" strokeWidth={10} strokeLinecap="round" opacity={0.75} />
          <path d={`M${r1(sx - 300)},${r1(sy + 16)} L${r1(sx)},${r1(sy)}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <Glow x={sx} y={sy} r={70} c="Cyan" />
        </g>
      ) : null}
      <Skyline y={900} seed={2} c="#2c1870" lit="#ff9fdc" scale={0.72} t={t} />
      <rect x={1270} y={520} width={40} height={600} fill="#140b33" />
      <G x={1290} y={420} s={0.52}>
        <Billboard t={t} />
      </G>
      <Glow x={1290} y={420} r={520} c="Cyan" o={0.3} />
      <Skyline y={1160} seed={5} t={t} />
    </Cam>
  );
};

/** The prize on the billboard; the camera pulls back to AndyNope and Bolt looking up. */
const S02Billboard: FC<ShotProps> = ({t, b}) => {
  const out = ramp(b, 1.5, 6.5, 0, 1, io3);
  const rise = (1 - out) * 760;
  return (
    <>
      <Cam y={lerp(380, 470, out)} z={lerp(1.42, 0.98, out)}>
        <Sky stops={SKY.night} y0={-700} y1={1080} />
        <Stars t={t} n={150} y1={800} />
        <Skyline y={1010} seed={2} c="#2c1870" lit="#ff9fdc" scale={0.72} t={t} />
        <rect x={930} y={640} width={60} height={600} fill="#140b33" />
        <polygon points="560,720 1360,720 1700,1300 220,1300" fill="#7ff4ff" opacity={0.1} />
        <G x={960} y={390} s={1.0}>
          <Billboard t={t} />
        </G>
        <Glow x={960} y={390} r={900} c="Cyan" o={0.22} />
      </Cam>
      <g style={{filter: 'brightness(0.5) saturate(0.85)'}}>
        <G x={620} y={1400 + rise} s={1.95}>
          <AndyFigure f={{t}} pose={{...POSES.lookUp, back: true, armR: [14 + 8 * Math.sin(t * 2), 10]}} />
        </G>
        <G x={1240} y={730 + rise * 1.15 + 14 * Math.sin(t * 3)} s={1.5}>
          <Bolt p={{t, back: true, jet: 1, armL: 30, armR: 40}} />
        </G>
      </g>
      <Glow x={620} y={640 + rise} r={420} c="Cyan" o={0.25} />
      <Glow x={1240} y={700 + rise} r={260} c="Cyan" o={0.25} />
    </>
  );
};

/** Close on her face: stars in her eyes. Then the decision. */
const S03Dream: FC<ShotProps> = ({t, b}) => {
  const turn = ramp(b, 3.7, 4.5, 0, 1, io3);
  const push = ramp(b, 0, 4, 1, 1.1, out3) + 0.05 * pulse(b - 4, 4) * (b >= 4 ? 1 : 0);
  return (
    <>
      <Sky stops={SKY.night} />
      {Array.from({length: 26}, (_, i) => (
        <Glow key={i} x={hash(i, 1) * 1920 + 20 * Math.sin(t + i)} y={hash(i, 2) * 1080} r={50 + hash(i, 3) * 110} c={['Pink', 'Cyan', 'Gold', 'Violet'][i % 4]} o={0.22 + 0.12 * Math.sin(t * 1.5 + i)} />
      ))}
      <Cam z={push} x={960} y={540}>
        <G x={880} y={570} s={2.35}>
          <AndyBust
            f={{
              t,
              yaw: lerp(0.4, -0.12, turn),
              pitch: lerp(-0.6, 0, turn),
              look: [lerp(0.55, 0.1, turn), lerp(-0.7, 0, turn)],
              open: blink(t, 2),
              sparkle: lerp(1, 0.55, turn),
              browUp: 1 - turn,
              brow: turn * 0.75,
              mouth: turn > 0.5 ? 'grin' : 'o',
              mo: turn > 0.5 ? 0.75 : 0.25,
              blush: 0.9,
              tilt: lerp(-5, 3, turn),
              fist: ramp(b, 4.3, 5, 0, 1, outBack),
            }}
          />
        </G>
        <Glow x={1500} y={120} r={900} c="Cyan" o={0.28 * (1 - turn * 0.5)} />
      </Cam>
      <G x={1730} y={ramp(b, 4.6, 5.3, 1500, 860, outBack) + 12 * Math.sin(t * 5)} s={1.3}>
        <Bolt p={{t, eyes: b > 6 ? 'happy' : 'wide', mouth: b > 6 ? 'open' : 'o', look: [-0.7, -0.4], armR: ramp(b, 6, 6.5, 20, 165, outBack), armL: 30, jet: 1}} />
      </G>
      <Say at={[1420, 230]} to={[1130, 400]} text="WOW…" p={b - 0.8} hold={2.8} size={64} />
      <Say at={[1380, 200]} to={[1120, 400]} text={"I'M GOING TO\nWIN IT!"} p={b - 4.4} hold={3.7} size={62} shout />
      <Say at={[1700, 560]} to={[1730, 720]} text="BEEP!" p={b - 6.2} hold={1.9} size={54} />
    </>
  );
};

/** The hangar: her racer is old and patched, but it is hers. Title. */
const S04Junker: FC<ShotProps> = ({t, b}) => {
  const off = seg(b, 0.6, 1.7);
  const ta = b - 1.3;
  const title = b - 4;
  return (
    <>
      <rect x={0} y={0} width={1920} height={1080} fill="#221650" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={i * 330 - 30} y={0} width={18} height={820} fill="#1a1040" />
      ))}
      <g>
        <rect x={1180} y={130} width={560} height={420} rx={40} fill="#0f0a2e" stroke="#3d2c86" strokeWidth={14} />
        {Array.from({length: 30}, (_, i) => (
          <circle key={i} cx={1210 + hash(i, 1) * 500} cy={160 + hash(i, 2) * 360} r={1.5 + hash(i, 3) * 2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 3 + i)} />
        ))}
        <circle cx={1560} cy={300} r={84} fill="#ff9bd6" />
        <ellipse cx={1560} cy={300} rx={150} ry={26} fill="none" stroke="#fff0c8" strokeWidth={10} transform="rotate(-16 1560 300)" />
      </g>
      <polygon points="-100,820 2020,820 2300,1080 -380,1080" fill="#3a2a78" />
      <polygon points="-100,820 2020,820 2030,836 -110,836" fill="#5a47a8" />
      <polygon points="760,-20 1160,-20 1560,900 360,900" fill="#ffd76a" opacity={0.1} />
      <Glow x={960} y={40} r={420} c="Gold" o={0.8} />
      <ellipse cx={960} cy={850} rx={480} ry={46} fill="#150b33" opacity={0.5} />
      <path d="M800,740 L770,842 M1120,740 L1150,842" stroke={INK} strokeWidth={20} strokeLinecap="round" />
      <path d="M800,740 L770,842 M1120,740 L1150,842" stroke="#7f86a8" strokeWidth={11} strokeLinecap="round" />
      <G x={960} y={640 + 6 * Math.sin(t * 2.4)} s={1.15}>
        <AndyShipSide p={{t, flame: 0, face: null, bolt: null}} />
      </G>
      {off < 1 ? (
        <g transform={tf(960 + off * off * 900, 640 - out3(off) * 620, 1.15 * (1 + off * 0.3), off * 70)} opacity={1 - off * off}>
          <path d="M-350,96 C-362,-40 -230,-176 -10,-178 C210,-186 346,-70 356,96 C240,112 -230,116 -350,96Z" fill="#8f8abb" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-200,-120 C-230,-40 -250,30 -260,100 M-40,-176 C-60,-80 -70,10 -70,104 M120,-166 C150,-80 170,10 170,104" fill="none" stroke="#6d6898" strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
      <Burst x={960} y={620} k={seg(ta, 0, 1.2)} r={520} c="#ffe27a" n={18} />
      {ta > 0
        ? Array.from({length: 6}, (_, i) => (
            <Sparkle key={i} x={620 + hash(i, 4) * 700} y={430 + hash(i, 5) * 300} r={(22 + 18 * hash(i, 6)) * Math.abs(Math.sin(t * 3 + i * 1.3))} c="#fff6c8" />
          ))
        : null}
      <G x={390} y={1010 - 26 * Math.abs(Math.sin(Math.max(0, ta) * 6)) * (1 - seg(ta, 0, 2))} s={1.18}>
        <AndyFigure f={{t, mouth: 'grin', mo: 0.8, happy: ta > 0 && ta < 2, yaw: 0.25, brow: 0.3, open: blink(t)}} pose={mixPose(POSES.stand, POSES.fist, ramp(ta, 0, 0.6, 0, 1, outBack))} />
      </G>
      <G x={1560} y={600 + 18 * Math.sin(t * 5)} s={1.1}>
        <Bolt p={{t, eyes: 'happy', mouth: 'open', jet: 1, armL: 130 + 40 * Math.sin(t * 9), armR: 130 - 40 * Math.sin(t * 9), tilt: 6 * Math.sin(t * 4.5)}} />
      </G>
      <Say at={[640, 250]} to={[470, 520]} text={'OLD… BUT\nSHE FLIES!'} p={b - 1.7} hold={2.2} size={56} />
      <Wash c="#12062e" o={0.45 * seg(title, 0, 0.5)} />
      <g transform={`translate(960 540) scale(${r1(1 + 0.025 * pulse(Math.max(0, title), 5))}) translate(-960 -540)`}>
        <Slam x={960} y={400} text="RACE IN" p={title} size={120} c="#ffe27a" c2="#3b1f7a" rot={-4} />
        <Slam x={960} y={640} text="BUBBLEGUM LAND" p={title - 0.5} size={152} c="#fff" c2="#ff3fa4" rot={-4} />
      </g>
    </>
  );
};

export const ACT1: Cue[] = [
  [8, S01Skyline],
  [8, S02Billboard],
  [8, S03Dream],
  [8, S04Junker],
];
