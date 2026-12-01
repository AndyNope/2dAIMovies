import {Composition} from 'remotion';
import {DURATION} from './waas/beats';
import {ContactSheet, SHEET_COUNT} from './waas/ContactSheet';
import {FPS} from './waas/theme';
import {WaasFilm} from './waas/WaasFilm';
import {AndyJourney, JOURNEY_DURATION, JOURNEY_FPS} from './andynope/AndyJourney';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="WaasFilm"
      component={WaasFilm}
      durationInFrames={DURATION}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="WaasContactSheet"
      component={ContactSheet}
      durationInFrames={SHEET_COUNT}
      fps={FPS}
      width={1920}
      height={1080}
    />
    <Composition
      id="AndyJourney"
      component={AndyJourney}
      durationInFrames={JOURNEY_DURATION}
      fps={JOURNEY_FPS}
      width={1280}
      height={720}
    />
  </>
);
