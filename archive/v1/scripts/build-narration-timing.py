import json
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "public" / "audio"
TIMING_PATH = ROOT / "src" / "video" / "narration-timing.json"
FPS = 30
GAP_SECONDS = 0.45
VOICE_DELAY_SECONDS = 0.35
OPENING_SECONDS = 2.8
ENDING_SECONDS = 3.2

clip_names = [
    "shop-order.wav",
    "delivery.wav",
    "autopilot.wav",
    "managed-service.wav",
    "closing.wav",
]

scenes = [{"id": "opening", "from": 0, "duration": round(OPENING_SECONDS * FPS)}]
audio = []
cursor = scenes[0]["duration"]

for clip_name in clip_names:
    with wave.open(str(AUDIO_DIR / clip_name), "rb") as clip:
        clip_duration = clip.getnframes() / clip.getframerate()

    scene_start = cursor
    audio_start = scene_start + round(VOICE_DELAY_SECONDS * FPS)
    audio_duration = round(clip_duration * FPS)
    scene_end = audio_start + audio_duration + round(GAP_SECONDS * FPS)

    if clip_name == "delivery.wav":
        delivery_end = audio_start + round(audio_duration * 0.58)
        scenes.append(
            {
                "id": "delivery",
                "from": scene_start,
                "duration": delivery_end - scene_start,
            }
        )
        scenes.append(
            {
                "id": "unboxing",
                "from": delivery_end,
                "duration": scene_end - delivery_end,
            }
        )
    else:
        scene_id = {
            "shop-order.wav": "shop",
            "autopilot.wav": "autopilot",
            "managed-service.wav": "operations",
            "closing.wav": "closing",
        }[clip_name]
        scenes.append(
            {
                "id": scene_id,
                "from": scene_start,
                "duration": scene_end - scene_start,
            }
        )
    audio.append(
        {"file": clip_name, "from": audio_start, "duration": audio_duration}
    )
    cursor = scene_end

scenes.append(
    {
        "id": "end-card",
        "from": cursor,
        "duration": round(ENDING_SECONDS * FPS),
    }
)

TIMING_PATH.write_text(
    json.dumps({"fps": FPS, "scenes": scenes, "audio": audio}, indent=2) + "\n",
    encoding="utf-8",
)
print(f"Wrote {TIMING_PATH.relative_to(ROOT)}")
runtime_frames = scenes[-1]["from"] + scenes[-1]["duration"]
print(f"Runtime: {runtime_frames / FPS:.1f} seconds")
