// Speaks every line of src/waas/narration.json with the local neural voice,
// masters the recordings and derives the scene timing from their length.
//
// Raw takes are cached in tools/takes: a line is only spoken again when its
// text changes (or with --fresh), so editing one sentence leaves the timing
// of all other scenes untouched.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {peak, readWav, rms, writeWav} from './lib/wav.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const swiss = process.argv.includes('--swiss');
const narration = JSON.parse(
  readFileSync(join(root, 'src', 'waas', swiss ? 'narration-ch.json' : 'narration.json'), 'utf8'),
);
const piper = join(root, 'tools', 'piper', 'piper.exe');
const model = join(root, 'tools', 'voices', `${narration.voice}.onnx`);
const takesDir = join(root, 'tools', swiss ? 'takes-ch' : 'takes');
const outputDir = join(root, 'public', 'waas', swiss ? 'vo-ch' : 'vo');
const fresh = process.argv.includes('--fresh');
const FPS = 30;
const TARGET_RMS = 0.15;
const CEILING = 0.74;

if (!swiss && (!existsSync(piper) || !existsSync(model))) {
  throw new Error('Voice engine missing. Run "npm run voice:setup" first.');
}
mkdirSync(takesDir, {recursive: true});
mkdirSync(outputDir, {recursive: true});

const speak = (scene) => {
  const take = join(takesDir, `${scene.id}.wav`);
  if (swiss) {
    if (!existsSync(take)) {
      throw new Error(`Missing Swiss German take for "${scene.id}". Run the Swiss voice generator first.`);
    }
    return {...readWav(take), cached: true};
  }
  const note = join(takesDir, `${scene.id}.txt`);
  const recipe = `${narration.voice}|${narration.lengthScale}|${scene.speak}`;
  const cached =
    !fresh &&
    existsSync(take) &&
    existsSync(note) &&
    readFileSync(note, 'utf8') === recipe;
  if (!cached) {
    const result = spawnSync(
      piper,
      [
        '--model',
        model,
        '--output_file',
        take,
        '--length_scale',
        String(narration.lengthScale),
        '--sentence_silence',
        '0.28',
      ],
      {input: `${scene.speak}\n`, encoding: 'utf8'},
    );
    if (result.status !== 0) {
      throw new Error(`Voice synthesis failed for "${scene.id}":\n${result.stderr}`);
    }
    writeFileSync(note, recipe);
  }
  return {...readWav(take), cached};
};

// Broadcast-style voice chain: trim, rumble filter, compressor, level, limiter.
const master = (samples, sampleRate) => {
  const gate = 0.012;
  let start = 0;
  let end = samples.length - 1;
  while (start < end && Math.abs(samples[start]) < gate) start++;
  while (end > start && Math.abs(samples[end]) < gate) end--;
  const pad = Math.round(sampleRate * 0.04);
  const clip = samples.slice(
    Math.max(0, start - pad),
    Math.min(samples.length, end + pad * 3),
  );

  const highpass = Math.exp((-2 * Math.PI * 80) / sampleRate);
  let previousIn = 0;
  let previousOut = 0;
  for (let i = 0; i < clip.length; i++) {
    const out = highpass * (previousOut + clip[i] - previousIn);
    previousIn = clip[i];
    previousOut = out;
    clip[i] = out;
  }

  const normalize = 0.25 / peak(clip);
  const threshold = 0.09;
  const ratio = 3;
  const attack = Math.exp(-1 / (sampleRate * 0.004));
  const release = Math.exp(-1 / (sampleRate * 0.09));
  let envelope = 0;
  for (let i = 0; i < clip.length; i++) {
    const value = clip[i] * normalize;
    const level = Math.abs(value);
    envelope =
      level > envelope
        ? attack * envelope + (1 - attack) * level
        : release * envelope + (1 - release) * level;
    clip[i] =
      envelope > threshold
        ? (value * (threshold + (envelope - threshold) / ratio)) / envelope
        : value;
  }

  const gain = TARGET_RMS / rms(clip);
  const knee = CEILING - 0.14;
  const fade = Math.round(sampleRate * 0.012);
  for (let i = 0; i < clip.length; i++) {
    const value = clip[i] * gain;
    const level = Math.abs(value);
    const limited =
      level <= knee
        ? value
        : Math.sign(value) * (knee + 0.14 * Math.tanh((level - knee) / 0.14));
    clip[i] = limited * Math.min(1, i / fade, (clip.length - 1 - i) / fade);
  }
  return clip;
};

// Start time (seconds) of every spoken phrase, split at audible pauses.
const findPhraseStarts = (samples, sampleRate) => {
  const window = Math.round(sampleRate * 0.01);
  const minGap = 14;
  const starts = [];
  let quiet = minGap;
  for (let i = 0; i + window <= samples.length; i += window) {
    if (rms(samples, i, i + window) < 0.016) {
      quiet++;
    } else {
      if (quiet >= minGap) starts.push(i / sampleRate);
      quiet = 0;
    }
  }
  return starts;
};

const scenes = [];
let cursor = 0;

for (const scene of narration.scenes) {
  const {sampleRate, channels, cached} = speak(scene);
  const clip = master(channels[0], sampleRate);
  writeWav(join(outputDir, `${scene.id}.wav`), sampleRate, [clip]);

  const voFrames = Math.ceil((clip.length / sampleRate) * FPS);
  const duration = Math.max(scene.minFrames, scene.lead + voFrames + scene.tail);
  // Frames (relative to the scene start) at which each phrase begins.
  const cues = findPhraseStarts(clip, sampleRate).map(
    (seconds) => scene.lead + Math.round(seconds * FPS),
  );
  scenes.push({
    id: scene.id,
    from: cursor,
    duration,
    voFrom: cursor + scene.lead,
    voDuration: voFrames,
    cues,
  });
  cursor += duration;
  console.log(
    `${scene.id.padEnd(9)} ${cached ? 'cached' : 'spoken'}  voice ${(clip.length / sampleRate).toFixed(2)}s  scene ${(duration / FPS).toFixed(2)}s  peak ${peak(clip).toFixed(2)}  cues ${cues.join(',')}`,
  );
}

writeFileSync(
  join(root, 'src', 'waas', swiss ? 'timing-ch.json' : 'timing.json'),
  `${JSON.stringify({fps: FPS, durationInFrames: cursor, scenes}, null, 2)}\n`,
);
console.log(`Film length: ${(cursor / FPS).toFixed(1)}s`);
