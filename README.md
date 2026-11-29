# Template Repo GitHub Render Video Kampus UBSI (Remotion + Edge-TTS)

Template repository ini dibuat untuk dipasang **1 repository per space n8n Kepala Kampus** agar proses render video Reels/TikTok berjalan **gratis 100% di GitHub Actions** tanpa membebani CPU/RAM VPS.

## Isi Repository
- `src/Root.tsx` & `src/UbsiReels.tsx` — Template video vertikal 9:16 (`1080x1920`) bertema UBSI.
- `scripts/generate-audio.py` — Membuat voiceover Bahasa Indonesia gratis via `edge-tts` (`id-ID-GadisNeural` / `id-ID-ArdiNeural`) dan membaca durasi presisi dengan `ffprobe`.
- `.github/workflows/render-video.yml` — Workflow GitHub Actions yang merender `out/video.mp4` lalu mengirimkannya langsung ke Telegram Kepala Kampus.

---

## Cara Setup untuk 1 Kampus (±3 Menit)

### 1. Buat Repository Baru di Akun GitHub Kampus
1. Buat repository baru (boleh **Private**, gratis 2.000 menit/bulan per akun GitHub), misal nama repo: `ubsi-video-renderer`.
2. Upload/push seluruh isi folder `github-repo-template/` ini ke branch `main`.
   > Pastikan folder `.github/workflows/render-video.yml` ikut ter-upload!

### 2. Isi Secrets di Repository GitHub
Buka **Settings → Secrets and variables → Actions → New repository secret**:
- `TELEGRAM_BOT_TOKEN` *(wajib)*: Token bot Telegram kampus dari `@BotFather`.
- `TELEGRAM_CHAT_ID` *(opsional)*: Chat ID fallback jika dites manual lewat tab Actions.

### 3. Buat Token GitHub untuk Dipasang di n8n Kampus
Buka akun GitHub kampus → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**:
- **Repository access**: pilih *Only select repositories* → pilih `ubsi-video-renderer`.
- **Permissions → Repository permissions**: set **Contents** ke **Read and write** (diperlukan oleh endpoint `repository_dispatch`).
- Salin token yang dihasilkan.

### 4. Hubungkan ke Node `Config Kampus` di Workflow 3B n8n
Masukkan nilai berikut pada node `Config Kampus` di [workflow-3b-repurpose-edaran-ke-carousel-reels.json](../workflow-3b-repurpose-edaran-ke-carousel-reels.json):
- `github_owner`: username/org GitHub kampus (contoh: `ubsi-margonda`)
- `github_repo`: `ubsi-video-renderer`
- `github_token`: token yang dibuat pada langkah 3
- `voice_gender`: `wanita` atau `pria`

### 5. Tes Manual (Opsional)
Buka tab **Actions** di repository GitHub → pilih **Render Video Reels UBSI (Remotion + Edge-TTS)** → klik **Run workflow**. Dalam ±2 menit, file `video.mp4` akan muncul di Artifact dan terkirim ke Telegram.
