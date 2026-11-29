import asyncio
import json
import os
import subprocess
from pathlib import Path

import edge_tts

PAYLOAD_PATH = Path("payload.json")
PUBLIC_DIR = Path("public")
AUDIO_PATH = PUBLIC_DIR / "voiceover.mp3"
PROPS_PATH = Path("input-props.json")


def measure_audio_seconds(audio_file: Path) -> float:
    """Mengukur durasi audio MP3 menggunakan ffprobe."""
    try:
        result = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(audio_file),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
        return float(result.stdout.strip())
    except Exception as exc:
        print(f"Peringatan ffprobe gagal, pakai estimasi durasi: {exc}")
        return 0.0


async def synthesize_voiceover(text: str, voice: str, output_file: Path) -> None:
    """Membuat file audio MP3 menggunakan Edge-TTS."""
    communicate = edge_tts.Communicate(text=text, voice=voice)
    await communicate.save(str(output_file))


def main() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)

    if not PAYLOAD_PATH.exists():
        raise FileNotFoundError("payload.json tidak ditemukan.")

    payload = json.loads(PAYLOAD_PATH.read_text(encoding="utf-8"))

    slides = payload.get("slides") or []
    if not isinstance(slides, list) or len(slides) == 0:
        slides = [
            {
                "slide": 1,
                "judul_slide": payload.get("judul_topik") or "Informasi Kampus UBSI",
                "isi_slide": "Simak informasi terbaru resmi dari kampus kami.",
            }
        ]

    voiceover = str(payload.get("voiceover") or "").strip()
    if not voiceover:
        voiceover = ". ".join(
            f"{s.get('judul_slide', '')}. {s.get('isi_slide', '')}" for s in slides
        ).strip()

    gender = str(payload.get("voice_gender") or "wanita").strip().lower()
    voice_name = "id-ID-ArdiNeural" if gender == "pria" else "id-ID-GadisNeural"

    has_audio = False
    duration_seconds = max(12.0, min(90.0, len(slides) * 4.5))

    if voiceover:
        try:
            asyncio.run(synthesize_voiceover(voiceover, voice_name, AUDIO_PATH))
            if AUDIO_PATH.exists() and AUDIO_PATH.stat().st_size > 0:
                has_audio = True
                audio_dur = measure_audio_seconds(AUDIO_PATH)
                if audio_dur > 0:
                    duration_seconds = min(90.0, max(10.0, round(audio_dur + 1.5, 2)))
        except Exception as exc:
            print(f"Peringatan Edge-TTS gagal, render video tanpa audio: {exc}")

    props = {
        "nama_kampus": str(payload.get("nama_kampus") or "UBSI Kampus"),
        "kota": str(payload.get("kota") or ""),
        "judul_topik": str(payload.get("judul_topik") or "Informasi Kampus UBSI"),
        "wa_pmb": str(payload.get("wa_pmb") or "-"),
        "link_pmb": str(payload.get("link_pmb") or "https://pmbubsi.id"),
        "hasAudio": has_audio,
        "durationInSeconds": duration_seconds,
        "slides": slides,
    }

    PROPS_PATH.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Sukses menyiapkan input-props.json (hasAudio={has_audio}, durasi={duration_seconds}s)")


if __name__ == "__main__":
    main()
