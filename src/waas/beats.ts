import standardTiming from './timing.json';
import swissTiming from './timing-ch.json';
import {clamp} from './theme';

export const IS_SWISS = process.env.REMOTION_LANGUAGE === 'gsw';
const timing = IS_SWISS ? swissTiming : standardTiming;

export type SceneId =
  | 'hook'
  | 'shop'
  | 'delivery'
  | 'setup'
  | 'care'
  | 'recap'
  | 'endcard';

export type SceneTiming = {
  id: SceneId;
  from: number;
  duration: number;
  voFrom: number;
  voDuration: number;
  cues: number[];
};

export const DURATION = timing.durationInFrames;
export const SCENES = timing.scenes as SceneTiming[];

export const sceneOf = (id: SceneId): SceneTiming => {
  const found = SCENES.find((scene) => scene.id === id);
  if (!found) {
    throw new Error(`Scene "${id}" is missing in timing.json`);
  }
  return found;
};

// Scene-relative frame at which the narrator starts phrase `index`. Falls back
// to a fraction of the scene when a re-recorded voice has fewer pauses.
const cue = (id: SceneId, index: number, fallback: number) => {
  const scene = sceneOf(id);
  return scene.cues[index] ?? Math.round(scene.duration * fallback);
};

// Keep in sync with LOGO_HIT_FRAME in scripts/build-music.mjs: the music's
// final chord lands on this frame of the end card.
export const LOGO_HIT_FRAME = 12;

const hookLine2 = cue('hook', 1, 0.42);
export const hookBeats = {
  line1: cue('hook', 0, 0.12),
  line2: hookLine2,
  cursor: hookLine2 + 14,
  click: hookLine2 + 40,
};

const shopScene = sceneOf('shop');
const shopClick = clamp(
  shopScene.cues.find((frame) => frame >= 80) ?? Math.round(shopScene.duration * 0.5),
  80,
  shopScene.duration - 70,
);
const shopShipped = shopScene.cues.find((frame) => frame > shopClick);
export const shopBeats = {
  cards: 12,
  select: shopClick - 40,
  click: shopClick + 2,
  shipped: Math.max(shopClick + 18, (shopShipped ?? shopClick + 18) + 2),
};

const deliveryDuration = sceneOf('delivery').duration;
const deliveryOffice = clamp(cue('delivery', 1, 0.57), 80, deliveryDuration - 76);
const deliveryHome = clamp(
  cue('delivery', 2, 0.72),
  deliveryOffice + 16,
  deliveryDuration - 46,
);
export const deliveryBeats = {
  arrive: deliveryOffice - 8,
  office: deliveryOffice,
  home: deliveryHome,
  handover: deliveryHome + 8,
  delivered: deliveryHome + 28,
};

const setupZoom = clamp(cue('setup', 3, 0.36), 90, 130);
// "Apps, Einstellungen und Sicherheit": the first phrase after the camera
// has arrived inside the laptop screen.
const setupApps =
  sceneOf('setup').cues.find((frame) => frame >= setupZoom + 36) ??
  setupZoom + 56;
const setupStep = clamp(
  Math.floor((sceneOf('setup').duration - 30 - setupApps) / 3),
  18,
  32,
);
export const setupBeats = {
  unbox: cue('setup', 0, 0.07),
  power: cue('setup', 1, 0.16),
  login: cue('setup', 2, 0.25),
  zoom: setupZoom,
  apps: setupApps,
  settings: setupApps + setupStep,
  security: setupApps + setupStep * 2,
  ready: setupApps + setupStep * 3,
};

const careHelp = clamp(cue('care', 3, 0.67), 130, sceneOf('care').duration - 70);
export const careBeats = {
  question: cue('care', 0, 0.07),
  reveal: cue('care', 1, 0.2),
  update: cue('care', 2, 0.39) + 8,
  secure: cue('care', 2, 0.39) + 40,
  help: careHelp + 6,
  answer: careHelp + 34,
};

export const recapBeats = [0, 1, 2, 3].map((index) =>
  cue('recap', index, 0.12 + index * 0.2),
);

export const endcardBeats = {
  hit: LOGO_HIT_FRAME,
  product: 34,
  tagline1: Math.max(46, cue('endcard', 1, 0.3)),
  tagline2: Math.max(64, cue('endcard', 2, 0.45)),
};

export type SoundEffect =
  | 'whoosh'
  | 'click'
  | 'pop'
  | 'ding'
  | 'success'
  | 'boot';

export type SoundEvent = {frame: number; sound: SoundEffect; volume: number};

const at = (
  id: SceneId,
  frame: number,
  sound: SoundEffect,
  volume: number,
): SoundEvent => ({frame: sceneOf(id).from + Math.round(frame), sound, volume});

/** Every sound effect of the film as an absolute frame. */
export const SOUND_EVENTS: SoundEvent[] = [
  ...SCENES.slice(1).map((scene) => ({
    frame: scene.from - 9,
    sound: 'whoosh' as const,
    volume: 0.5,
  })),
  at('hook', hookBeats.click, 'click', 0.7),
  at('hook', hookBeats.click + 3, 'pop', 0.55),
  at('shop', shopBeats.cards + 10, 'pop', 0.3),
  at('shop', shopBeats.cards + 16, 'pop', 0.3),
  at('shop', shopBeats.cards + 22, 'pop', 0.3),
  at('shop', shopBeats.cards + 28, 'pop', 0.3),
  at('shop', shopBeats.select, 'click', 0.6),
  at('shop', shopBeats.click, 'click', 0.8),
  at('shop', shopBeats.click + 4, 'ding', 0.4),
  at('shop', shopBeats.shipped, 'whoosh', 0.35),
  at('delivery', deliveryBeats.office, 'pop', 0.45),
  at('delivery', deliveryBeats.home, 'pop', 0.45),
  at('delivery', deliveryBeats.handover + 12, 'pop', 0.4),
  at('delivery', deliveryBeats.delivered, 'success', 0.45),
  at('setup', setupBeats.unbox, 'whoosh', 0.35),
  at('setup', setupBeats.power, 'boot', 0.5),
  at('setup', setupBeats.login + 16, 'click', 0.6),
  at('setup', setupBeats.zoom, 'whoosh', 0.4),
  at('setup', setupBeats.apps, 'ding', 0.4),
  at('setup', setupBeats.settings, 'ding', 0.4),
  at('setup', setupBeats.security, 'ding', 0.4),
  at('setup', setupBeats.ready, 'success', 0.5),
  at('care', careBeats.reveal, 'whoosh', 0.35),
  at('care', careBeats.update + 22, 'ding', 0.35),
  at('care', careBeats.secure + 22, 'ding', 0.35),
  at('care', careBeats.help, 'pop', 0.5),
  at('care', careBeats.answer, 'pop', 0.5),
  at('care', careBeats.answer + 22, 'success', 0.4),
  ...recapBeats.map((frame) => at('recap', frame, 'pop', 0.55)),
].filter((event) => event.frame >= 0 && event.frame < DURATION);
