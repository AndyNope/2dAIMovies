import json
import math
import random
import struct
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
TIMING_PATH = ROOT / "src" / "video" / "narration-timing.json"
OUTPUT_PATH = ROOT / "public" / "audio" / "music.wav"
SAMPLE_RATE = 44100
AMPLITUDE = 0.4

with TIMING_PATH.open(encoding="utf-8") as timing_file:
    timing = json.load(timing_file)

duration_frames = timing["scenes"][-1]["from"] + timing["scenes"][-1]["duration"]
duration_seconds = duration_frames / timing["fps"] + 0.2
sample_count = round(duration_seconds * SAMPLE_RATE)

# Original, understated synth bed: a repeating C / Am / F / G progression.
chords = [
    (130.81, 164.81, 196.00),
    (110.00, 130.81, 164.81),
    (87.31, 110.00, 130.81),
    (98.00, 123.47, 146.83),
]
beat_seconds = 0.75
random.seed(14)

with wave.open(str(OUTPUT_PATH), "wb") as audio_file:
    audio_file.setnchannels(2)
    audio_file.setsampwidth(2)
    audio_file.setframerate(SAMPLE_RATE)

    buffer = bytearray()
    for index in range(sample_count):
        time = index / SAMPLE_RATE
        chord_index = int(time // (beat_seconds * 4)) % len(chords)
        chord = chords[chord_index]
        beat_position = time % beat_seconds

        fade_in = min(1.0, time / 1.8)
        fade_out = min(1.0, (duration_seconds - time) / 2.4)
        envelope = max(0.0, min(fade_in, fade_out))
        pad = sum(
            math.sin(2 * math.pi * (frequency + detune) * time)
            for frequency in chord
            for detune in (-0.18, 0.18)
        ) / 6

        note_index = int(time / (beat_seconds / 2)) % 4
        pluck_frequency = chord[note_index % len(chord)] * 2
        pluck_envelope = math.exp(-beat_position * 4.5)
        pluck = math.sin(2 * math.pi * pluck_frequency * time) * pluck_envelope

        kick_phase = beat_position / 0.16
        kick = (
            math.sin(2 * math.pi * (58 - 18 * min(1.0, kick_phase)) * time)
            * math.exp(-kick_phase * 5)
            if kick_phase < 1
            else 0
        )
        shimmer = random.uniform(-1, 1) * 0.012 * math.exp(-beat_position * 7)
        mono = (pad * 0.42 + pluck * 0.16 + kick * 0.2 + shimmer) * AMPLITUDE * envelope
        left = max(-1.0, min(1.0, mono))
        right = max(-1.0, min(1.0, mono * 0.96))
        buffer.extend(struct.pack("<hh", int(left * 32767), int(right * 32767)))

        if len(buffer) >= 65536:
            audio_file.writeframesraw(buffer)
            buffer.clear()

    if buffer:
        audio_file.writeframesraw(buffer)

print(f"Generated {OUTPUT_PATH.relative_to(ROOT)} ({duration_seconds:.1f}s)")
