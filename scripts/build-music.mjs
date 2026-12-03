// Synthesizes the soundtrack and the sound effects for the WaaS film.
// Everything is generated from scratch (no samples, no licences to clear).
// The arrangement follows src/waas/timing.json: the tempo is chosen so that
// the final chord lands exactly on the logo reveal of the end card.
import {mkdirSync, readFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {peak, rms, writeWav} from './lib/wav.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const swiss = process.argv.includes('--swiss');
const timing = JSON.parse(
  readFileSync(join(root, 'src', 'waas', swiss ? 'timing-ch.json' : 'timing.json'), 'utf8'),
);
const outputDir = join(root, 'public', 'waas');
const effectsDir = swiss ? 'sfx-ch' : 'sfx';
mkdirSync(join(outputDir, effectsDir), {recursive: true});

const SR = 44100;
const TAU = Math.PI * 2;
// Keep in sync with LOGO_HIT_FRAME in src/waas/beats.ts.
const LOGO_HIT_FRAME = 12;

const total = timing.durationInFrames / timing.fps;
const endcard = timing.scenes.find((scene) => scene.id === 'endcard');
const hitTime = (endcard.from + LOGO_HIT_FRAME) / timing.fps;
const bars = Math.round(hitTime / (240 / 106));
const bar = hitTime / bars;
const beat = bar / 4;
const eighth = beat / 2;

const midi = (note) => 440 * 2 ** ((note - 69) / 12);

let seed = 20261201;
const random = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const noise = (length) => {
  const out = new Float32Array(length);
  for (let i = 0; i < length; i++) out[i] = random() * 2 - 1;
  return out;
};

const biquad = (samples, type, frequency, q) => {
  const w = (TAU * frequency) / SR;
  const alpha = Math.sin(w) / (2 * q);
  const cos = Math.cos(w);
  let b0;
  let b1;
  let b2;
  if (type === 'lowpass') {
    b0 = (1 - cos) / 2;
    b1 = 1 - cos;
    b2 = b0;
  } else if (type === 'highpass') {
    b0 = (1 + cos) / 2;
    b1 = -(1 + cos);
    b2 = b0;
  } else {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
  }
  const a0 = 1 + alpha;
  const a1 = -2 * cos;
  const a2 = 1 - alpha;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    samples[i] = y;
  }
  return samples;
};

const createBus = (seconds) => {
  const length = Math.ceil(seconds * SR);
  return {l: new Float32Array(length), r: new Float32Array(length)};
};

// Adds a mono clip to a stereo bus with equal-power panning (-1 … 1).
const place = (bus, clip, time, pan = 0, gain = 1) => {
  const start = Math.round(time * SR);
  const angle = ((pan + 1) * Math.PI) / 4;
  const left = Math.cos(angle) * gain;
  const right = Math.sin(angle) * gain;
  const end = Math.min(clip.length, bus.l.length - start);
  for (let i = Math.max(0, -start); i < end; i++) {
    bus.l[start + i] += clip[i] * left;
    bus.r[start + i] += clip[i] * right;
  }
};

const mixInto = (target, source, gain = 1) => {
  for (let i = 0; i < target.l.length; i++) {
    target.l[i] += source.l[i] * gain;
    target.r[i] += source.r[i] * gain;
  }
};

// --- Instruments -----------------------------------------------------------

// Plucked string: higher harmonics die away faster than the fundamental.
const pluck = (note, amplitude, seconds = 0.9, brightness = 1) => {
  const frequency = midi(note);
  const out = new Float32Array(Math.round(seconds * SR));
  const harmonics = Math.max(1, Math.min(14, Math.floor(6500 / frequency)));
  for (let h = 1; h <= harmonics; h++) {
    const level = (amplitude * brightness ** (h - 1)) / h;
    const decay = 3.2 + h * 2.4;
    const step = (TAU * frequency * h) / SR;
    for (let i = 0; i < out.length; i++) {
      out[i] += level * Math.exp((-decay * i) / SR) * Math.sin(step * i);
    }
  }
  const attack = Math.round(SR * 0.003);
  const release = Math.round(SR * 0.03);
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  for (let i = 0; i < release; i++) out[out.length - 1 - i] *= i / release;
  return out;
};

const bell = (note, amplitude, seconds = 1.8) => {
  const frequency = midi(note);
  const out = new Float32Array(Math.round(seconds * SR));
  const partials = [
    [1, 1, 2.6],
    [2, 0.32, 4.2],
    [3.01, 0.16, 6],
    [4.17, 0.08, 9],
  ];
  for (const [ratio, level, decay] of partials) {
    const step = (TAU * frequency * ratio) / SR;
    for (let i = 0; i < out.length; i++) {
      out[i] +=
        amplitude * level * Math.exp((-decay * i) / SR) * Math.sin(step * i);
    }
  }
  const attack = Math.round(SR * 0.004);
  const release = Math.round(SR * 0.05);
  for (let i = 0; i < attack; i++) out[i] *= i / attack;
  for (let i = 0; i < release; i++) out[out.length - 1 - i] *= i / release;
  return out;
};

const pad = (note, amplitude, seconds, detuneCents) => {
  const frequency = midi(note) * 2 ** (detuneCents / 1200);
  const attack = 0.45;
  const release = 0.8;
  const out = new Float32Array(Math.round((seconds + release) * SR));
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const envelope =
      t < attack
        ? 0.5 - 0.5 * Math.cos((Math.PI * t) / attack)
        : t > seconds
          ? 0.5 + 0.5 * Math.cos((Math.PI * (t - seconds)) / release)
          : 1;
    const phase = TAU * frequency * t;
    out[i] =
      amplitude *
      envelope *
      (Math.sin(phase) + 0.3 * Math.sin(2 * phase) + 0.12 * Math.sin(3 * phase));
  }
  return out;
};

const bass = (note, amplitude, seconds) => {
  const frequency = midi(note);
  const out = new Float32Array(Math.round(seconds * SR));
  const release = Math.round(SR * 0.04);
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    const phase = TAU * frequency * t;
    const envelope =
      Math.min(1, t / 0.006) *
      (0.55 + 0.45 * Math.exp(-t * 9)) *
      Math.min(1, (out.length - i) / release);
    out[i] =
      amplitude *
      envelope *
      (Math.sin(phase) + 0.45 * Math.sin(2 * phase) + 0.22 * Math.sin(3 * phase));
  }
  return out;
};

const kick = (amplitude) => {
  const out = new Float32Array(Math.round(0.36 * SR));
  let phase = 0;
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    phase += (TAU * (46 + 95 * Math.exp(-t * 36))) / SR;
    out[i] =
      amplitude * Math.exp(-t * 11) * Math.sin(phase) +
      amplitude * 0.25 * Math.exp(-t * 900) * (random() * 2 - 1);
  }
  return out;
};

const clap = (amplitude) => {
  const out = noise(Math.round(0.26 * SR));
  for (let i = 0; i < out.length; i++) {
    const t = i / SR;
    let envelope = 0.45 * Math.exp(-t * 24);
    for (const burst of [0, 0.011, 0.023]) {
      if (t >= burst) envelope += Math.exp(-(t - burst) * 210);
    }
    out[i] *= amplitude * envelope;
  }
  return biquad(out, 'bandpass', 1600, 1.1);
};

const hat = (amplitude, open = false) => {
  const out = noise(Math.round((open ? 0.28 : 0.07) * SR));
  const decay = open ? 16 : 95;
  for (let i = 0; i < out.length; i++) {
    out[i] *= amplitude * Math.exp((-decay * i) / SR);
  }
  return biquad(out, 'highpass', 6800, 0.8);
};

// Filtered noise whose colour moves over time (risers and whooshes).
const sweep = (seconds, amplitude, frequencyAt, envelopeAt) => {
  const out = noise(Math.round(seconds * SR));
  let low = 0;
  let band = 0;
  for (let i = 0; i < out.length; i++) {
    const progress = i / out.length;
    const f = 2 * Math.sin((Math.PI * frequencyAt(progress)) / SR);
    low += f * band;
    const high = out[i] - low - 0.7 * band;
    band += f * high;
    out[i] = band * amplitude * envelopeAt(progress);
  }
  return out;
};

// --- Effects ---------------------------------------------------------------

const pingPong = (bus, delaySeconds, feedback) => {
  const delay = Math.round(delaySeconds * SR);
  const wet = {l: new Float32Array(bus.l.length), r: new Float32Array(bus.l.length)};
  for (let i = delay; i < bus.l.length; i++) {
    wet.l[i] = 0.5 * (bus.l[i - delay] + bus.r[i - delay]) + feedback * wet.r[i - delay];
    wet.r[i] = feedback * wet.l[i - delay];
  }
  return wet;
};

const reverbChannel = (input, offset) => {
  const out = new Float32Array(input.length);
  for (const size of [1557, 1617, 1491, 1422, 1277, 1356]) {
    const delay = size + offset;
    const line = new Float32Array(delay);
    let index = 0;
    let damp = 0;
    for (let i = 0; i < input.length; i++) {
      const delayed = line[index];
      damp = delayed * 0.72 + damp * 0.28;
      line[index] = input[i] + damp * 0.83;
      index = (index + 1) % delay;
      out[i] += delayed;
    }
  }
  for (const size of [556, 441, 341]) {
    const delay = size + offset;
    const line = new Float32Array(delay);
    let index = 0;
    for (let i = 0; i < out.length; i++) {
      const delayed = line[index];
      const value = out[i] + delayed * 0.5;
      line[index] = value;
      index = (index + 1) % delay;
      out[i] = delayed - value * 0.5;
    }
  }
  return out;
};

const reverb = (bus) => ({
  l: reverbChannel(bus.l, 0),
  r: reverbChannel(bus.r, 23),
});

const finish = (bus, fadeIn, fadeOut) => {
  const length = bus.l.length;
  const scale = 1.35 / Math.max(peak(bus.l), peak(bus.r));
  for (let i = 0; i < length; i++) {
    const t = i / SR;
    const fade = Math.min(1, t / fadeIn, (length / SR - t) / fadeOut);
    bus.l[i] = Math.tanh(bus.l[i] * scale) * fade;
    bus.r[i] = Math.tanh(bus.r[i] * scale) * fade;
  }
  return bus;
};

// --- Music -----------------------------------------------------------------

// D major, one chord per bar: D – A – Bm – G.
const chords = [
  {bass: 38, pad: [50, 57, 62, 66], arp: [62, 66, 69, 74, 69, 66, 69, 74]},
  {bass: 33, pad: [49, 57, 61, 64], arp: [61, 64, 69, 73, 69, 64, 69, 73]},
  {bass: 35, pad: [47, 54, 59, 62], arp: [59, 62, 66, 71, 66, 62, 66, 71]},
  {bass: 31, pad: [43, 55, 59, 62], arp: [59, 62, 67, 71, 67, 62, 67, 71]},
];
// [eighth position, note, length in eighths]
const melody = [
  [[0, 78, 4], [4, 81, 4]],
  [[0, 76, 6], [6, 73, 2]],
  [[0, 74, 4], [4, 78, 4]],
  [[0, 71, 4], [4, 74, 2], [6, 76, 2]],
];

const dry = createBus(total + 0.5);
const plucks = createBus(total + 0.5);
const send = createBus(total + 0.5);

const drumsFrom = 2;
const clapFrom = 4;
const melodyFrom = 6;
const buildBar = bars - 1;

for (let b = 0; b < bars; b++) {
  const start = b * bar;
  const chord = chords[b % 4];
  const building = b === buildBar;
  const intro = b < drumsFrom;

  chord.pad.forEach((note, index) => {
    const spread = (index / (chord.pad.length - 1)) * 2 - 1;
    place(dry, pad(note, 0.034, bar, -5), start, -0.7 * spread);
    place(dry, pad(note, 0.034, bar, 5), start, 0.7 * spread);
  });

  chord.arp.forEach((note, step) => {
    const accent = step % 2 === 0 ? 1 : 0.72;
    const level = (intro ? 0.19 : 0.25) * accent;
    place(
      plucks,
      pluck(note, level, 0.9, intro ? 0.8 : 0.95),
      start + step * eighth,
      step % 2 === 0 ? -0.35 : 0.35,
    );
  });

  if (b >= drumsFrom && !building) {
    for (const [step, length] of [[0, 2.6], [3, 0.9], [4, 1.8], [6, 0.9], [7, 0.9]]) {
      place(dry, bass(chord.bass + 12, 0.13, length * eighth * 0.92), start + step * eighth);
    }
    place(dry, kick(0.44), start);
    place(dry, kick(0.4), start + 2 * beat);
    if (b % 2 === 1) place(dry, kick(0.28), start + 3.5 * beat);
  }

  if (b >= drumsFrom) {
    const steps = building ? 16 : 8;
    for (let step = 0; step < steps; step++) {
      const offbeat = building ? step % 2 === 1 : step % 2 === 1;
      const swell = building ? 0.4 + 0.9 * (step / steps) : 1;
      place(
        dry,
        hat((offbeat ? 0.11 : 0.065) * swell),
        start + (step * bar) / steps,
        0.25,
      );
    }
  }

  if (b >= clapFrom && !building) {
    for (const position of [1, 3]) {
      const hit = clap(0.3);
      place(dry, hit, start + position * beat, -0.1);
      place(send, hit, start + position * beat, 0.1, 0.5);
    }
  }

  if (b >= melodyFrom && !building) {
    for (const [step, note, length] of melody[b % 4]) {
      const tone = bell(note, 0.13, Math.max(1.2, length * eighth + 0.9));
      place(dry, tone, start + step * eighth, 0.15);
      place(send, tone, start + step * eighth, -0.15, 0.7);
    }
  }

  if (building) {
    place(
      dry,
      sweep(
        bar,
        0.2,
        (p) => 300 + 6500 * p * p,
        (p) => p * p,
      ),
      start,
    );
  }
}

// Final chord on the logo reveal, with a slow echo of single notes after it.
const tail = total - hitTime;
[38, 50, 57, 62, 66, 69].forEach((note, index) => {
  const spread = index / 5 - 0.5;
  place(dry, pad(note, 0.04, Math.max(0.5, tail - 1.6), index % 2 ? 5 : -5), hitTime, spread);
});
[50, 57, 62, 66, 69, 74].forEach((note, index) => {
  place(plucks, pluck(note, 0.26, 2.4, 0.95), hitTime + index * 0.022, index % 2 ? 0.4 : -0.4);
});
for (const note of [81, 86]) {
  const tone = bell(note, 0.1, 3);
  place(dry, tone, hitTime, 0);
  place(send, tone, hitTime, 0, 0.9);
}
place(dry, kick(0.5), hitTime);
place(dry, bass(50, 0.16, 1.6), hitTime);
const crash = biquad(
  sweep(2.6, 0.12, () => 5200, (p) => Math.exp(-p * 5)),
  'highpass',
  3000,
  0.7,
);
place(dry, crash, hitTime, -0.3);
place(send, crash, hitTime, 0.3, 0.6);
[74, 69, 66, 62].forEach((note, index) => {
  const time = hitTime + (index + 2) * beat;
  if (time < total - 1.2) {
    place(plucks, pluck(note, 0.15, 1.4, 0.85), time, index % 2 ? 0.3 : -0.3);
  }
});

const echoes = pingPong(plucks, 1.5 * eighth, 0.36);
mixInto(dry, plucks, 1);
mixInto(dry, echoes, 0.34);
mixInto(send, plucks, 0.3);
mixInto(send, echoes, 0.4);
mixInto(dry, reverb(send), 0.05);

finish(dry, 0.25, 1.6);
writeWav(join(outputDir, swiss ? 'music-ch.wav' : 'music.wav'), SR, [dry.l, dry.r]);

// --- Sound effects ---------------------------------------------------------

const master = (clip, level) => {
  const scale = level / peak(clip);
  const release = Math.min(clip.length, Math.round(SR * 0.02));
  for (let i = 0; i < clip.length; i++) clip[i] *= scale;
  for (let i = 0; i < release; i++) clip[clip.length - 1 - i] *= i / release;
  return clip;
};

const overlay = (seconds, layers) => {
  const out = new Float32Array(Math.round(seconds * SR));
  for (const [clip, time] of layers) {
    const start = Math.round(time * SR);
    for (let i = 0; i < clip.length && start + i < out.length; i++) {
      out[start + i] += clip[i];
    }
  }
  return out;
};

const effects = {
  whoosh: master(
    sweep(
      0.6,
      1,
      (p) => 500 + 3200 * Math.sin(Math.PI * p) ** 2,
      (p) => Math.sin(Math.PI * p) ** 2,
    ),
    0.5,
  ),
  click: master(
    overlay(0.09, [
      [biquad(sweep(0.012, 1, () => 2600, (p) => 1 - p), 'highpass', 1500, 0.7), 0],
      [biquad(sweep(0.01, 0.7, () => 3200, (p) => 1 - p), 'highpass', 1500, 0.7), 0.055],
    ]),
    0.55,
  ),
  pop: master(
    (() => {
      const out = new Float32Array(Math.round(0.16 * SR));
      let phase = 0;
      for (let i = 0; i < out.length; i++) {
        const t = i / SR;
        phase += (TAU * (420 + 520 * Math.min(1, t / 0.05))) / SR;
        out[i] = Math.sin(phase) * Math.min(1, t / 0.004) * Math.exp(-t * 30);
      }
      return out;
    })(),
    0.5,
  ),
  ding: master(bell(86, 1, 1.1), 0.5),
  success: master(
    overlay(1.6, [
      [bell(81, 0.8, 1.2), 0],
      [bell(86, 0.9, 1.3), 0.09],
      [bell(90, 1, 1.4), 0.18],
    ]),
    0.55,
  ),
  boot: master(
    overlay(1.5, [
      [pad(69, 0.6, 0.5, 0), 0],
      [pad(74, 0.6, 0.6, 0), 0.16],
      [bell(81, 0.25, 1.2), 0.16],
    ]),
    0.45,
  ),
};

for (const [name, clip] of Object.entries(effects)) {
  writeWav(join(outputDir, effectsDir, `${name}.wav`), SR, [clip]);
}

// --- Report ----------------------------------------------------------------

const mono = new Float32Array(dry.l.length);
for (let i = 0; i < mono.length; i++) mono[i] = (dry.l[i] + dry.r[i]) / 2;
const bandLevel = (type, frequency) =>
  rms(biquad(biquad(Float32Array.from(mono), type, frequency, 0.707), type, frequency, 0.707));
const db = (value) => `${(20 * Math.log10(value)).toFixed(1)} dB`;
console.log(`Music: ${total.toFixed(1)}s, ${bars} bars at ${(240 / bar).toFixed(1)} BPM`);
console.log(`  level ${db(rms(mono))} RMS, peak ${db(Math.max(peak(dry.l), peak(dry.r)))}`);
console.log(
  `  below 200 Hz ${db(bandLevel('lowpass', 200))} | above 300 Hz ${db(bandLevel('highpass', 300))} | above 2 kHz ${db(bandLevel('highpass', 2000))}`,
);
console.log(`Effects: ${Object.keys(effects).join(', ')}`);
