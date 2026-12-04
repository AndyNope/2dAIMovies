import {Composition} from 'remotion';
import {DURATION} from './waas/beats';
import {ContactSheet, SHEET_COUNT} from './waas/ContactSheet';
import {FPS} from './waas/theme';
import {WaasFilm} from './waas/WaasFilm';
import {AndyJourney, JOURNEY_DURATION, JOURNEY_FPS, JourneySheet, SHEET_COUNT as JOURNEY_SHEETS} from './andynope/AndyJourney';
import {SpriteSheet} from './andynope/SpriteSheet';
import {RaceLab} from './race/Lab';
import {RACE_DURATION, RACE_FPS, RaceFilm, RaceSheet, sheetCount} from './race/RaceFilm';
import {GIRLS_DURATION, GIRLS_FPS, GirlsFilm, GirlsSheet, girlsSheetCount} from './girls/GirlsFilm';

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
      width={1920}
      height={1080}
    />
    <Composition
      id="AndyJourneySheet"
      component={JourneySheet}
      durationInFrames={JOURNEY_SHEETS}
      fps={JOURNEY_FPS}
      width={1920}
      height={1080}
    />
    <Composition id="RaceFilm" component={RaceFilm} durationInFrames={RACE_DURATION} fps={RACE_FPS} width={1920} height={1080} />
    <Composition
      id="RaceSheet"
      component={RaceSheet}
      durationInFrames={sheetCount(1)}
      fps={RACE_FPS}
      width={1920}
      height={1080}
      defaultProps={{step: 1, from: 0}}
      calculateMetadata={({props}) => ({durationInFrames: sheetCount(props.step, props.from)})}
    />
    <Composition id="RaceLab" component={RaceLab} durationInFrames={7} fps={30} width={1920} height={1080} />
    <Composition id="GirlsFilm" component={GirlsFilm} durationInFrames={GIRLS_DURATION} fps={GIRLS_FPS} width={1920} height={1080} />
    <Composition
      id="GirlsSheet"
      component={GirlsSheet}
      durationInFrames={girlsSheetCount(8)}
      fps={GIRLS_FPS}
      width={1920}
      height={1080}
      defaultProps={{step: 8, from: 0}}
      calculateMetadata={({props}) => ({durationInFrames: girlsSheetCount(props.step, props.from)})}
    />
    <Composition
      id="AndySpriteSheet"
      component={SpriteSheet}
      durationInFrames={3}
      fps={30}
      width={1920}
      height={1080}
    />
  </>
);
