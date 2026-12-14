"""Local Whisper transcription (Apple Silicon, mlx-whisper).

Returns the same shape as ElevenLabs Scribe ({"words": [{type, text, start,
end, speaker_id}], ...}) so pack_transcripts / render / timeline_view work
unchanged.

Whisper tends to normalise fillers ("euh", "hum") away. The initial prompt
below nudges it to keep them, which dérushage needs in order to cut them.
"""

from __future__ import annotations

import os
from pathlib import Path

DEFAULT_MODEL = "mlx-community/whisper-large-v3-turbo"

FILLER_PROMPT = {
    "fr": "Euh, hum, ben, bah, alors euh... voilà, du coup euh, je, je veux dire, enfin.",
    "en": "Um, uh, hmm, so uh... you know, I, I mean, like.",
}


def call_whisper(audio_path: Path, language: str | None = None) -> dict:
    try:
        import mlx_whisper
    except ImportError:
        raise SystemExit("mlx-whisper missing: run `uv pip install mlx-whisper` in video-use")

    model = os.environ.get("WHISPER_MODEL", DEFAULT_MODEL)
    result = mlx_whisper.transcribe(
        str(audio_path),
        path_or_hf_repo=model,
        language=language or "fr",
        word_timestamps=True,
        initial_prompt=FILLER_PROMPT.get(language or "fr"),
        condition_on_previous_text=False,
        verbose=None,
    )

    words = []
    for seg in result.get("segments", []):
        for w in seg.get("words", []):
            text = (w.get("word") or "").strip()
            if not text:
                continue
            words.append({
                "type": "word",
                "text": text,
                "start": round(float(w["start"]), 3),
                "end": round(float(w["end"]), 3),
                "speaker_id": "speaker_0",
            })

    return {
        "language_code": result.get("language"),
        "text": (result.get("text") or "").strip(),
        "words": words,
        "engine": f"whisper:{model}",
    }
