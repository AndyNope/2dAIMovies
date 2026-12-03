import type {FC} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {DURATION, IS_SWISS, SCENES, SOUND_EVENTS, type SceneId} from './beats';
import {Wipes} from './parts/Stage';
import {CareScene} from './scenes/CareScene';
import {DeliveryScene} from './scenes/DeliveryScene';
import {EndcardScene} from './scenes/EndcardScene';
import {HookScene} from './scenes/HookScene';
import {RecapScene} from './scenes/RecapScene';
import {SetupScene} from './scenes/SetupScene';
import {ShopScene} from './scenes/ShopScene';
import {C, clamp} from './theme';

const SCENE_COMPONENTS: Record<SceneId, FC> = {
  hook: HookScene,
  shop: ShopScene,
  delivery: DeliveryScene,
  setup: SetupScene,
  care: CareScene,
  recap: RecapScene,
  endcard: EndcardScene,
};

const MUSIC_LEVEL = 0.8;
const MUSIC_UNDER_VOICE = 0.3;

// 1 while the narrator speaks, 0 in the gaps, with soft ramps in between.
const voicePresence = (frame: number) =>
  Math.max(
    ...SCENES.map((scene) =>
      clamp(
        Math.min(
          (frame - (scene.voFrom - 10)) / 10,
          (scene.voFrom + scene.voDuration + 14 - frame) / 14,
        ),
        0,
        1,
      ),
    ),
  );

export const WaasFilm: FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: C.paper}}>
      {SCENES.map((scene) => {
        const Scene = SCENE_COMPONENTS[scene.id];
        return (
          <Sequence
            key={scene.id}
            name={scene.id}
            from={scene.from}
            durationInFrames={scene.duration}
          >
            <Scene />
          </Sequence>
        );
      })}
      <Wipes frame={frame} />

      <Audio
        src={staticFile(IS_SWISS ? 'waas/music-ch.wav' : 'waas/music.wav')}
        volume={(f) =>
          MUSIC_LEVEL - (MUSIC_LEVEL - MUSIC_UNDER_VOICE) * voicePresence(f)
        }
      />
      {SCENES.map((scene) => (
        <Sequence
          key={scene.id}
          name={`voice-${scene.id}`}
          from={scene.voFrom}
          durationInFrames={Math.min(scene.voDuration + 15, DURATION - scene.voFrom)}
        >
          <Audio src={staticFile(`waas/${IS_SWISS ? 'vo-ch' : 'vo'}/${scene.id}.wav`)} />
        </Sequence>
      ))}
      {SOUND_EVENTS.map((event, index) => (
        <Sequence
          key={`${event.sound}-${index}`}
          name={`sfx-${event.sound}`}
          from={event.frame}
          durationInFrames={Math.min(60, DURATION - event.frame)}
        >
          <Audio src={staticFile(`waas/${IS_SWISS ? 'sfx-ch' : 'sfx'}/${event.sound}.wav`)} volume={event.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
