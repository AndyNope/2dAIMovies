import hashlib
import json
import os
import time
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TRANSFORMERS_OFFLINE"] = "1"

import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "tools" / "qwen-models" / "voice-design-1.7b"
TAKES = ROOT / "tools" / "takes-ch"
INSTRUCTION = (
    "An adult male Swiss German narrator speaking Zurich dialect naturally. "
    "Warm, professional and conversational, with clear articulation, "
    "moderate pace and subtle variation in intonation."
)
SEED = 42

if not MODEL.is_dir():
    raise FileNotFoundError(f"Local speech model not found: {MODEL}")

with (ROOT / "src" / "waas" / "narration-ch.json").open(encoding="utf-8") as file:
    narration = json.load(file)

TAKES.mkdir(parents=True, exist_ok=True)
torch.set_num_threads(8)
model = None

for scene in narration["scenes"]:
    take = TAKES / f'{scene["id"]}.wav'
    note = TAKES / f'{scene["id"]}.sha256'
    recipe = json.dumps(
        [str(MODEL.name), INSTRUCTION, SEED, scene["speak"]],
        ensure_ascii=False,
    )
    digest = hashlib.sha256(recipe.encode("utf-8")).hexdigest()
    if take.exists() and note.exists() and note.read_text(encoding="utf-8") == digest:
        print(f'{scene["id"]}: cached', flush=True)
        continue

    if model is None:
        model = Qwen3TTSModel.from_pretrained(
            str(MODEL),
            device_map="cpu",
            dtype=torch.float32,
            attn_implementation="eager",
            local_files_only=True,
        )

    started = time.monotonic()
    torch.manual_seed(SEED)
    with torch.inference_mode():
        waves, sample_rate = model.generate_voice_design(
            text=scene["speak"],
            language="German",
            instruct=INSTRUCTION,
        )
    if len(waves) != 1 or len(waves[0]) == 0:
        raise RuntimeError(f'No speech generated for {scene["id"]}')
    sf.write(take, waves[0], sample_rate, subtype="PCM_16")
    note.write_text(digest, encoding="utf-8")
    print(
        f'{scene["id"]}: {len(waves[0]) / sample_rate:.2f}s '
        f'in {time.monotonic() - started:.1f}s',
        flush=True,
    )
