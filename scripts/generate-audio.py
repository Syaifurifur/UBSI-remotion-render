import asyncio
import json
import math
import re
import struct
import subprocess
import urllib.parse
import urllib.request
import wave
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

import edge_tts

try:
    from mutagen.mp3 import MP3
except ImportError:
    MP3 = None

FPS = 30
PAYLOAD_PATH = Path("payload.json")
PUBLIC_DIR = Path("public")
ICONS_DIR = PUBLIC_DIR / "icons"
TMP_AUDIO_DIR = Path("tmp_audio")
AUDIO_PATH = PUBLIC_DIR / "voiceover.mp3"
PROPS_PATH = Path("input-props.json")

ARCHETYPE_CYCLE = ["hook", "pipeline", "step_flow", "code_terminal", "waveform", "checklist_cta", "follow_outro"]
POSE_BY_ARCHETYPE = {
    "hook": "wave",
    "pipeline": "point",
    "step_flow": "point",
    "code_terminal": "think",
    "waveform": "point",
    "checklist_cta": "thumbsup",
    "follow_outro": "happy",
}

MONOCHROME_PREFIXES = {
    "lucide",
    "mdi",
    "tabler",
    "ph",
    "ri",
    "heroicons",
    "feather",
    "bi",
    "solar",
    "mingcute",
}

KEYWORD_ICON_RULES: List[Tuple[Tuple[str, ...], str]] = [
    (("whatsapp", "wa ", "wa:", "chat", "hubungi"), "logos:whatsapp-icon"),
    (("instagram", "ig ", "@", "follow", "ikuti"), "skill-icons:instagram"),
    (("youtube", "video", "reels", "tiktok"), "logos:youtube-icon"),
    (("jadwal", "hari", "jumat", "sabtu", "minggu", "tanggal", "waktu", "jam"), "lucide:calendar-clock"),
    (("online", "daring", "laptop", "komputer", "digital", "blended", "web", "link"), "lucide:laptop"),
    (("tatap muka", "kampus", "gedung", "lokasi", "kelas", "ruang"), "lucide:building-2"),
    (("kerja", "karier", "karir", "karyawan", "profesional", "kantor", "bisnis"), "lucide:briefcase"),
    (("kuliah", "sarjana", "wisuda", "lulusan", "sma", "smk", "d3", "s1", "s2", "prodi", "jurusan"), "lucide:graduation-cap"),
    (("biaya", "cicil", "cicilan", "bayar", "beasiswa", "gratis", "promo", "diskon"), "lucide:wallet"),
    (("unggul", "akreditasi", "prestasi", "juara", "penghargaan", "sertifikat", "resmi"), "lucide:award"),
    (("daftar", "pendaftaran", "formulir", "registrasi", "pmb"), "lucide:clipboard-check"),
    (("aman", "terpercaya", "cek", "verifikasi", "valid", "syarat"), "lucide:shield-check"),
    (("cepat", "kilat", "instan", "fleksibel", "mudah", "praktis", "efisien"), "lucide:zap"),
    (("ai", "gemini", "otomatis", "robot", "sistem", "teknologi", "kode", "it"), "lucide:cpu"),
    (("informasi", "pengumuman", "edaran", "berita", "info", "baca"), "lucide:megaphone"),
    (("konsultasi", "tanya", "faq", "bantuan", "layanan"), "lucide:message-circle-question"),
]

_ICON_CACHE: Dict[str, str] = {}


def infer_icon_from_text(text: str, default_icon: str = "lucide:sparkles") -> str:
    """Memilih Iconify ID otomatis berdasarkan kata kunci dalam kalimat Bahasa Indonesia."""
    lower = f" {str(text or '').lower()} "
    for keywords, icon_id in KEYWORD_ICON_RULES:
        if any(kw in lower for kw in keywords):
            return icon_id
    return default_icon


def download_iconify_svg(
    icon_id: str,
    color_hex: str = "22D3EE",
    fallback_text: str = "",
) -> str:
    """Mengunduh ikon SVG dari Iconify API ke public/icons/ dan mengembalikan path relatif Remotion."""
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    candidates: List[str] = []

    cleaned_id = str(icon_id or "").strip()
    if cleaned_id and (":" in cleaned_id or "/" in cleaned_id):
        candidates.append(cleaned_id.replace("/", ":"))

    inferred = infer_icon_from_text(fallback_text)
    if inferred not in candidates:
        candidates.append(inferred)

    if "lucide:sparkles" not in candidates:
        candidates.append("lucide:sparkles")

    clean_color = color_hex.lstrip("#").upper()

    for candidate in candidates:
        if ":" not in candidate:
            continue
        prefix, name = candidate.split(":", 1)
        prefix = re.sub(r"[^a-zA-Z0-9_-]", "", prefix)
        name = re.sub(r"[^a-zA-Z0-9_-]", "", name)
        if not prefix or not name:
            continue

        is_mono = prefix.lower() in MONOCHROME_PREFIXES
        cache_key = f"{prefix}:{name}:{clean_color if is_mono else 'orig'}"
        if cache_key in _ICON_CACHE:
            return _ICON_CACHE[cache_key]

        filename = f"{prefix}_{name}_{clean_color if is_mono else 'orig'}.svg"
        target_path = ICONS_DIR / filename
        rel_path = f"icons/{filename}"

        if target_path.exists() and target_path.stat().st_size > 20:
            _ICON_CACHE[cache_key] = rel_path
            return rel_path

        url = f"https://api.iconify.design/{prefix}/{name}.svg"
        if is_mono:
            url += "?" + urllib.parse.urlencode({"color": f"#{clean_color}"})

        try:
            req = urllib.request.Request(url, headers={"User-Agent": "UBSI-Remotion-Renderer/1.0"})
            with urllib.request.urlopen(req, timeout=8) as resp:
                svg_bytes = resp.read()
                svg_text = svg_bytes.decode("utf-8", errors="ignore")
                if "<svg" in svg_text.lower():
                    target_path.write_bytes(svg_bytes)
                    _ICON_CACHE[cache_key] = rel_path
                    return rel_path
        except Exception as exc:
            print(f"Peringatan gagal unduh ikon {candidate}: {exc}")

    return ""


def measure_audio_seconds(audio_file: Path) -> float:
    """Mengukur durasi audio MP3 secara presisi menggunakan mutagen lalu ffprobe sebagai fallback."""
    if MP3 is not None:
        try:
            audio = MP3(str(audio_file))
            if audio.info and audio.info.length > 0:
                return float(audio.info.length)
        except Exception as exc:
            print(f"Peringatan mutagen gagal: {exc}")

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
        print(f"Peringatan ffprobe gagal: {exc}")
        return 0.0


def normalize_tts_text(text: str) -> str:
    """Merapikan pelafalan singkatan agar dibaca jelas oleh Edge-TTS Indonesia."""
    cleaned = re.sub(r"\bUBSI\b", "U B S I", text, flags=re.IGNORECASE)
    cleaned = re.sub(r"\bPMB\b", "P M B", cleaned, flags=re.IGNORECASE)
    return re.sub(r"\s+", " ", cleaned).strip()


def split_two_line_headline(title: str) -> Tuple[str, str]:
    words = str(title or "INFO KAMPUS UBSI").strip().split()
    if len(words) <= 1:
        return (words[0] if words else "INFO", "KAMPUS UBSI")
    mid = max(1, len(words) // 2)
    return (" ".join(words[:mid]), " ".join(words[mid:]))


def build_scenes_from_payload(payload: Dict[str, Any]) -> List[Dict[str, Any]]:
    """Memakai scenes[] jika ada, atau mengonversi slides[] format lama menjadi scenes[] terstruktur."""
    raw_scenes = payload.get("scenes")
    if isinstance(raw_scenes, list) and len(raw_scenes) > 0:
        normalized: List[Dict[str, Any]] = []
        step_scenes_count = sum(
            1 for s in raw_scenes if str(s.get("archetype", "")) not in ("hook", "follow_outro")
        )
        step_counter = 0
        for idx, sc in enumerate(raw_scenes):
            arch = str(sc.get("archetype") or ARCHETYPE_CYCLE[min(idx, len(ARCHETYPE_CYCLE) - 1)])
            if arch not in POSE_BY_ARCHETYPE:
                arch = "pipeline"
            pose = str(sc.get("mascot_pose") or POSE_BY_ARCHETYPE.get(arch, "point"))
            if pose not in ("idle", "wave", "point", "happy", "think", "thumbsup"):
                pose = "point"

            is_step = arch not in ("hook", "follow_outro") and step_scenes_count > 1
            if is_step:
                step_counter += 1

            items = sc.get("items") or []
            if not isinstance(items, list):
                items = [str(items)]
            clean_items = [str(x) for x in items if str(x).strip()]

            raw_item_icons = sc.get("item_icons") or []
            if not isinstance(raw_item_icons, list):
                raw_item_icons = []

            headline_combo = f"{sc.get('headline_white', '')} {sc.get('headline_accent', '')} {sc.get('spoken_text', '')}"
            main_icon_id = str(sc.get("icon") or "").strip() or infer_icon_from_text(headline_combo)

            main_color = "FFFFFF" if arch == "follow_outro" else "22D3EE"
            main_icon_path = download_iconify_svg(main_icon_id, color_hex=main_color, fallback_text=headline_combo)

            item_icon_paths: List[str] = []
            for i_idx, item_txt in enumerate(clean_items):
                req_icon = str(raw_item_icons[i_idx]).strip() if i_idx < len(raw_item_icons) else ""
                item_color = "22C55E" if arch == "checklist_cta" else ("FACC15" if arch == "waveform" else "22D3EE")
                item_icon_paths.append(
                    download_iconify_svg(req_icon, color_hex=item_color, fallback_text=item_txt)
                )

            if arch == "follow_outro" and len(item_icon_paths) == 0:
                item_icon_paths.append(
                    download_iconify_svg("logos:whatsapp-icon", color_hex="22D3EE", fallback_text="whatsapp")
                )

            normalized.append(
                {
                    "id": f"scene-{idx + 1}",
                    "category": str(sc.get("category") or f"LANGKAH {idx + 1}"),
                    "headline_white": str(sc.get("headline_white") or "INFORMASI").upper(),
                    "headline_accent": str(sc.get("headline_accent") or "KAMPUS UBSI").upper(),
                    "archetype": arch,
                    "mascot_pose": pose,
                    "spoken_text": str(sc.get("spoken_text") or "").strip(),
                    "items": clean_items,
                    "icon": main_icon_path,
                    "item_icons": item_icon_paths,
                    "badge_text": str(sc.get("badge_text") or "").strip(),
                    "cta_button": str(sc.get("cta_button") or "").strip(),
                    "step_number": step_counter if is_step else None,
                    "total_steps": step_scenes_count if is_step else None,
                }
            )
        return normalized

    slides = payload.get("slides") or []
    if not isinstance(slides, list) or len(slides) == 0:
        slides = [
            {
                "slide": 1,
                "judul_slide": payload.get("judul_topik") or "Info Kampus UBSI",
                "isi_slide": "Simak informasi terbaru untuk mahasiswa dan calon mahasiswa UBSI.",
            }
        ]

    judul_topik = str(payload.get("judul_topik") or "Info Kampus UBSI")
    voiceover = str(payload.get("voiceover") or "").strip()
    cta_penutup = str(payload.get("cta_penutup") or "").strip()
    if cta_penutup and cta_penutup.lower() not in voiceover.lower():
        voiceover = f"{voiceover.rstrip('.')} . {cta_penutup}".strip()

    fallback_chunks = [s.strip() for s in re.split(r"(?<=[.!?])\s+", voiceover) if s.strip()] if voiceover else []

    h_white, h_accent = split_two_line_headline(slides[0].get("judul_slide") or judul_topik)
    hook_item = str(slides[0].get("isi_slide") or judul_topik)
    scenes: List[Dict[str, Any]] = [
        {
            "id": "scene-1",
            "category": "HIGHLIGHT UTAMA",
            "headline_white": h_white.upper(),
            "headline_accent": h_accent.upper(),
            "archetype": "hook",
            "mascot_pose": "wave",
            "spoken_text": fallback_chunks[0] if fallback_chunks else f"{slides[0].get('judul_slide', '')}. {slides[0].get('isi_slide', '')}",
            "items": [hook_item],
            "icon": download_iconify_svg("", "22D3EE", f"{judul_topik} {hook_item}"),
            "item_icons": [download_iconify_svg("", "22D3EE", hook_item)],
            "badge_text": "INFO PENTING KAMPUS",
            "cta_button": "",
            "step_number": None,
            "total_steps": None,
        }
    ]

    mid_slides = slides[1:-1] if len(slides) > 2 else slides[1:]
    if mid_slides:
        mid_items = [str(s.get("judul_slide") or s.get("isi_slide") or "") for s in mid_slides[:5]]
        scenes.append(
            {
                "id": "scene-2",
                "category": "POIN PENTING",
                "headline_white": "YANG PERLU",
                "headline_accent": "KAMU TAHU",
                "archetype": "pipeline",
                "mascot_pose": "point",
                "spoken_text": " ".join(fallback_chunks[1:-1]) if len(fallback_chunks) > 2 else ". ".join(
                    f"{s.get('judul_slide', '')}. {s.get('isi_slide', '')}" for s in mid_slides
                ),
                "items": mid_items,
                "icon": download_iconify_svg("lucide:layers", "22D3EE", judul_topik),
                "item_icons": [download_iconify_svg("", "22D3EE", it) for it in mid_items],
                "badge_text": "",
                "cta_button": "",
                "step_number": 1,
                "total_steps": 2,
            }
        )

    last_slide = slides[-1]
    scenes.append(
        {
            "id": f"scene-{len(scenes) + 1}",
            "category": "PENUTUP & CTA",
            "headline_white": "DAFTAR &",
            "headline_accent": "HUBUNGI KAMI",
            "archetype": "follow_outro",
            "mascot_pose": "happy",
            "spoken_text": fallback_chunks[-1] if len(fallback_chunks) > 1 else f"{last_slide.get('judul_slide', '')}. {last_slide.get('isi_slide', '')}",
            "items": [str(last_slide.get("isi_slide") or "Hubungi PMB Kampus")],
            "icon": download_iconify_svg("lucide:graduation-cap", "FFFFFF", "UBSI"),
            "item_icons": [download_iconify_svg("logos:whatsapp-icon", "22D3EE", "whatsapp")],
            "badge_text": "",
            "cta_button": "Daftar Sekarang",
            "step_number": None,
            "total_steps": None,
        }
    )
    return scenes


async def synthesize_scene_audio(
    text: str, voice: str, out_mp3: Path
) -> List[Dict[str, Any]]:
    """Menghasilkan audio MP3 per scene sekaligus merekam timestamp per kata (WordBoundary)."""
    word_events: List[Dict[str, Any]] = []
    communicate = edge_tts.Communicate(text=text, voice=voice, boundary="WordBoundary")
    with open(out_mp3, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                start_s = float(chunk["offset"]) / 10_000_000.0
                dur_s = float(chunk["duration"]) / 10_000_000.0
                word_text = str(chunk["text"]).strip()
                if word_text:
                    word_events.append(
                        {
                            "text": word_text,
                            "start_s": start_s,
                            "end_s": start_s + max(0.08, dur_s),
                        }
                    )
    return word_events


def distribute_words_evenly(text: str, duration_s: float) -> List[Dict[str, Any]]:
    """Fallback jika WordBoundary tidak diterima dari Edge-TTS."""
    tokens = [t for t in text.split() if t.strip()]
    if not tokens:
        return []
    total_chars = sum(max(1, len(t)) for t in tokens)
    cursor = 0.05
    usable_dur = max(0.5, duration_s - 0.15)
    result: List[Dict[str, Any]] = []
    for tok in tokens:
        share = (max(1, len(tok)) / total_chars) * usable_dur
        result.append({"text": tok, "start_s": cursor, "end_s": cursor + share})
        cursor += share
    return result


def concatenate_mp3_files(mp3_files: List[Path], out_mp3: Path) -> bool:
    """Menggabungkan MP3 tiap scene menjadi satu file voiceover.mp3."""
    if not mp3_files:
        return False
    if len(mp3_files) == 1:
        out_mp3.write_bytes(mp3_files[0].read_bytes())
        return True

    concat_list = TMP_AUDIO_DIR / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.resolve().as_posix()}'" for p in mp3_files),
        encoding="utf-8",
    )
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(out_mp3)],
            capture_output=True,
            check=True,
        )
        return out_mp3.exists() and out_mp3.stat().st_size > 0
    except Exception:
        with open(out_mp3, "wb") as out_f:
            for p in mp3_files:
                out_f.write(p.read_bytes())
        return out_mp3.exists() and out_mp3.stat().st_size > 0


def write_wav_samples(path: Path, samples: List[float], sample_rate: int = 22050) -> None:
    with wave.open(str(path), "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))


def generate_procedural_audio_assets() -> Tuple[bool, bool]:
    """Membuat BGM lo-fi ambient dan micro-SFX bebas lisensi secara prosedural jika belum ada."""
    sr = 22050
    bgm_path = PUBLIC_DIR / "bgm.wav"
    if not bgm_path.exists():
        dur_s = 8.0
        n_samples = int(sr * dur_s)
        chords = [
            (220.0, 261.63, 329.63),
            (174.61, 220.0, 261.63),
            (130.81, 196.0, 261.63),
            (196.0, 246.94, 293.66),
        ]
        bgm_samples: List[float] = []
        for i in range(n_samples):
            t = i / sr
            chord = chords[int(t / 2.0) % len(chords)]
            local_t = t % 2.0
            env = min(1.0, local_t / 0.12) * min(1.0, (2.0 - local_t) / 0.12)
            val = sum(math.sin(2 * math.pi * freq * t) for freq in chord) * 0.14 * env
            sub = math.sin(2 * math.pi * (chord[0] / 2.0) * t) * 0.10 * env
            bgm_samples.append(val + sub)
        write_wav_samples(bgm_path, bgm_samples, sr)

    whoosh_path = PUBLIC_DIR / "sfx-whoosh.wav"
    if not whoosh_path.exists():
        dur_s = 0.28
        n = int(sr * dur_s)
        whoosh_samples = []
        for i in range(n):
            t = i / sr
            freq = 180.0 + 420.0 * (t / dur_s)
            env = math.sin(math.pi * (t / dur_s))
            whoosh_samples.append(math.sin(2 * math.pi * freq * t) * 0.35 * env)
        write_wav_samples(whoosh_path, whoosh_samples, sr)

    ding_path = PUBLIC_DIR / "sfx-ding.wav"
    if not ding_path.exists():
        dur_s = 0.45
        n = int(sr * dur_s)
        ding_samples = []
        for i in range(n):
            t = i / sr
            env = math.exp(-7.5 * t)
            s = (math.sin(2 * math.pi * 880.0 * t) + 0.5 * math.sin(2 * math.pi * 1318.5 * t)) * 0.25 * env
            ding_samples.append(s)
        write_wav_samples(ding_path, ding_samples, sr)

    return bgm_path.exists(), (whoosh_path.exists() and ding_path.exists())


def main() -> None:
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    TMP_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

    if not PAYLOAD_PATH.exists():
        raise FileNotFoundError("payload.json tidak ditemukan.")

    payload = json.loads(PAYLOAD_PATH.read_text(encoding="utf-8"))
    scenes = build_scenes_from_payload(payload)

    gender = str(payload.get("voice_gender") or "wanita").strip().lower()
    voice_name = "id-ID-ArdiNeural" if gender == "pria" else "id-ID-GadisNeural"

    scene_mp3s: List[Path] = []
    global_frame_cursor = 0
    has_audio = False

    for idx, sc in enumerate(scenes):
        spoken_visual = sc["spoken_text"] or f"{sc['headline_white']} {sc['headline_accent']}"
        tts_text = normalize_tts_text(spoken_visual)
        scene_mp3 = TMP_AUDIO_DIR / f"scene_{idx + 1}.mp3"

        word_events: List[Dict[str, Any]] = []
        dur_s = 0.0

        try:
            word_events = asyncio.run(synthesize_scene_audio(tts_text, voice_name, scene_mp3))
            if scene_mp3.exists() and scene_mp3.stat().st_size > 0:
                dur_s = measure_audio_seconds(scene_mp3)
                scene_mp3s.append(scene_mp3)
        except Exception as exc:
            print(f"Peringatan TTS scene {idx + 1} gagal: {exc}")

        if dur_s <= 0:
            dur_s = max(3.0, round(len(spoken_visual.split()) / 2.2 + 0.8, 2))

        if not word_events:
            word_events = distribute_words_evenly(spoken_visual, dur_s)

        tail_pad_s = 1.6 if idx == len(scenes) - 1 else 0.15
        scene_frames = max(60, round((dur_s + tail_pad_s) * FPS))

        display_tokens = [t for t in spoken_visual.split() if t.strip()]
        use_display = len(display_tokens) == len(word_events)

        words_framed: List[Dict[str, Any]] = []
        for w_idx, w in enumerate(word_events):
            label = display_tokens[w_idx] if use_display else w["text"]
            start_f = global_frame_cursor + max(0, int(round(w["start_s"] * FPS)))
            end_f = global_frame_cursor + max(1, int(round(w["end_s"] * FPS)))
            if end_f <= start_f:
                end_f = start_f + 2
            words_framed.append({"text": label, "startFrame": start_f, "endFrame": end_f})

        sc["startFrame"] = global_frame_cursor
        sc["durationFrames"] = scene_frames
        sc["words"] = words_framed
        global_frame_cursor += scene_frames

    if scene_mp3s:
        has_audio = concatenate_mp3_files(scene_mp3s, AUDIO_PATH)

    has_bgm, has_sfx = generate_procedural_audio_assets()

    mascot_dir = PUBLIC_DIR / "mascot"
    required_poses = ("idle.png", "wave.png", "point.png", "happy.png", "think.png", "thumbsup.png")
    has_custom_mascot = all((mascot_dir / f).exists() for f in required_poses)

    total_frames = max(300, min(150 * FPS, global_frame_cursor))

    props = {
        "nama_kampus": str(payload.get("nama_kampus") or "UBSI Kampus"),
        "kota": str(payload.get("kota") or ""),
        "judul_topik": str(payload.get("judul_topik") or "Informasi Kampus UBSI"),
        "wa_pmb": str(payload.get("wa_pmb") or "-"),
        "link_pmb": str(payload.get("link_pmb") or "https://pmbubsi.id"),
        "ig_handle": str(payload.get("ig_handle") or "@kuliahbsiaja"),
        "hasAudio": has_audio,
        "hasBgm": has_bgm,
        "hasSfx": has_sfx,
        "hasCustomMascot": has_custom_mascot,
        "totalDurationInFrames": total_frames,
        "scenes": scenes,
    }

    PROPS_PATH.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"Sukses menyiapkan input-props.json (scenes={len(scenes)}, icons={len(_ICON_CACHE)}, "
        f"totalFrames={total_frames}, durasi={round(total_frames / FPS, 2)}s, hasAudio={has_audio})"
    )


if __name__ == "__main__":
    main()
