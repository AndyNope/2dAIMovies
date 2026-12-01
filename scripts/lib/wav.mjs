// Minimal 16-bit PCM WAV reader/writer shared by the audio scripts.
import {readFileSync, writeFileSync} from 'node:fs';

export const readWav = (path) => {
  const buffer = readFileSync(path);
  let offset = 12;
  let format = null;
  while (offset + 8 <= buffer.length) {
    const id = buffer.toString('ascii', offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const body = offset + 8;
    if (id === 'fmt ') {
      format = {
        channels: buffer.readUInt16LE(body + 2),
        sampleRate: buffer.readUInt32LE(body + 4),
        bits: buffer.readUInt16LE(body + 14),
      };
    } else if (id === 'data') {
      if (!format || format.bits !== 16) {
        throw new Error(`Unsupported WAV format: ${path}`);
      }
      // Streaming encoders may leave the size field unset or oversized.
      const end = Math.min(buffer.length, size > 0 ? body + size : buffer.length);
      const count = Math.floor((end - body) / 2 / format.channels);
      const channels = Array.from(
        {length: format.channels},
        () => new Float32Array(count),
      );
      for (let i = 0; i < count; i++) {
        for (let c = 0; c < format.channels; c++) {
          channels[c][i] =
            buffer.readInt16LE(body + (i * format.channels + c) * 2) / 32768;
        }
      }
      return {sampleRate: format.sampleRate, channels};
    }
    offset = body + size + (size % 2);
  }
  throw new Error(`No audio data found: ${path}`);
};

export const writeWav = (path, sampleRate, channels) => {
  const count = channels[0].length;
  const dataSize = count * channels.length * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0, 'ascii');
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVEfmt ', 8, 'ascii');
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(channels.length, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * channels.length * 2, 28);
  buffer.writeUInt16LE(channels.length * 2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36, 'ascii');
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < channels.length; c++) {
      const value = Math.max(-1, Math.min(1, channels[c][i]));
      buffer.writeInt16LE(
        Math.round(value * 32767),
        44 + (i * channels.length + c) * 2,
      );
    }
  }
  writeFileSync(path, buffer);
};

export const rms = (samples, from = 0, to = samples.length) => {
  let sum = 0;
  for (let i = from; i < to; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / Math.max(1, to - from));
};

export const peak = (samples) => {
  let max = 0;
  for (let i = 0; i < samples.length; i++) {
    max = Math.max(max, Math.abs(samples[i]));
  }
  return max;
};
