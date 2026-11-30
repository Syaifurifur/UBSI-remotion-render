# Template Repo GitHub Render Video Kampus UBSI (Dark Tech Mascot + Remotion)

Template repository ini dibuat untuk dipasang **1 repository per space n8n Kepala Kampus** agar proses render video Reels/TikTok berjalan **gratis 100% di GitHub Actions** tanpa membebani CPU/RAM VPS.

## Fitur Visual & Audio (Gaya Dark Tech Mascot Explainer)
- **Layout 4-Zona 9:16 (`1080×1920`, 30fps):** Canvas grid gelap `#0B0F17`, headline uppercase 2-tone putih + cyan/kuning, left step rail, dan stage diagram interaktif.
- **7 Archetype Diagram Otomatis:** `hook` (gear + pita alert), `pipeline` (list bernomor), `step_flow` (diagram SVG putus-putus), `code_terminal` (ketikan + progress bar), `waveform` (equalizer), `checklist_cta` (kursor klik tombol hijau), dan `follow_outro` (kartu follow + info PMB).
- **Mascot Host + Karaoke Caption Sinkron:** Maskot animasi di kiri bawah (bawaan SVG Chibi UBSI, atau ganti ke PNG 3D kustom) + kotak caption kata-demi-kata tersinkron dengan `WordBoundary` Edge-TTS.
- **Audio Berlapis:** Voiceover Bahasa Indonesia (`edge-tts` + `mutagen`), BGM lo-fi prosedural (volume turun saat narasi), dan micro-SFX (`whoosh` + `ding`).

---

## Cara Setup untuk 1 Kampus (±3 Menit)

### 1. Buat Repository Baru di Akun GitHub Kampus
1. Buat repository baru (boleh **Private**, gratis 2.000 menit/bulan per akun GitHub), misal nama repo: `UBSI-remotion-render`.
2. Upload/push seluruh isi folder `github-repo-template/` ini ke branch `main`.
   > Pastikan folder `.github/workflows/render-video.yml` serta seluruh subfolder `src/components/` dan `scripts/` ikut ter-upload!

### 2. Isi Secrets di Repository GitHub
Buka **Settings → Secrets and variables → Actions → New repository secret**:
- `TELEGRAM_BOT_TOKEN` *(wajib)*: Token bot Telegram kampus dari `@BotFather`.
- `TELEGRAM_CHAT_ID` *(opsional)*: Angka Chat ID Telegram (dari `@userinfobot` / `getUpdates`) untuk tes manual lewat tab Actions.

### 3. Buat Classic Personal Access Token untuk Dipasang di n8n Kampus
Buka `https://github.com/settings/tokens/new`:
- **Note**: `n8n-render-video`
- **Select scopes**: centang **`repo`**
- Klik **Generate token** dan salin token (`ghp_...`).

### 4. Kustomisasi Opsional (Maskot 3D & BGM Sendiri)
- **Ganti Maskot ke Karakter 3D PNG Anda:** taruh 5 gambar PNG transparan dengan nama persis berikut di `public/mascot/`:
  - `idle.png`, `wave.png`, `point.png`, `happy.png`, `think.png`
  *(Jika folder `public/mascot/` kosong, otomatis memakai Maskot Chibi UBSI bawaan).*
- **Ganti Backsound (BGM):** taruh file `public/bgm.wav` milik Anda sendiri agar dipakai menggantikan BGM bawaan.

### 5. Tes Manual di GitHub
Buka tab **Actions** → pilih **Render Video Reels UBSI (Remotion + Edge-TTS)** → klik **Run workflow**. Dalam ±2 menit, `video.mp4` akan muncul di Artifact dan terkirim ke Telegram.
