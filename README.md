# OCS Updater / One Click School Desktop

Aplikasi desktop pembelajaran offline-first untuk Windows x64. Repository ini adalah monorepo desktop: React sebagai client, Rust/Tauri v2 sebagai native host dan updater, serta Bun/Elysia sebagai backend lokal (sidecar) dengan SQLite. **OCS Admin Portal berada di repository terpisah** dan bertugas mengelola serta memublikasikan konten dan rilis aplikasi.

## 1. Struktur Repository

| Folder | Peran |
| --- | --- |
| `frontend/` | React Router, TypeScript, Tailwind CSS; UI siswa dan pembaruan |
| `backend/` | Backend lokal Elysia/Bun, SQLite, migration, pembelajaran offline |
| `src-tauri/` | Rust/Tauri: lifecycle sidecar, installer/updater, sinkronisasi dan player konten |
| `shared/` | Kontrak manifest dan snapshot konten |
| `scripts/` | Build, test, typecheck, packaging, penandatanganan/verifikasi artifact |
| `tests/` | Integration tests dan fixture |
| `installer/`, `launcher/`, `updater/` | Pipeline Go/NSIS lama; dipertahankan untuk kompatibilitas, bukan jalur Tauri utama |
| `docs/` | Panduan arsitektur, rilis, pemulihan, dan pengujian |

## 2. Requirements

| Tool / service | Kebutuhan |
| --- | --- |
| Git | Clone dan version control |
| Bun 1.4.4 | Versi CI desktop; dependency root, backend, dan skrip |
| Node.js 24 + npm | Versi CI; frontend React Router/Vite |
| Rust stable + Cargo/rustup | Native Tauri, Rust tests; tidak dibutuhkan untuk perubahan UI via browser saja |
| Windows x64 | Wajib untuk build installer Windows, signing dan E2E WebView2 |
| Visual Studio 2022 Build Tools | Windows: workload Desktop development with C++, MSVC x64/x86 toolset dan Windows SDK |
| Microsoft Edge WebView2 Runtime | Windows desktop development/runtime; Full Installer membawanya secara offline |
| Linux x64/arm64 | Opsional untuk frontend, backend, dan pengembangan Tauri dengan dependency sistem WebKitGTK; bukan pengganti pengujian Windows |
| OCS Admin Portal + MySQL + private S3 | Diperlukan saat E2E download/publish melalui portal; bukan dependency langsung SQLite desktop |
| Tauri signing key pair | Wajib hanya untuk build rilis aplikasi yang akan di-update |
| Go 1.22+ dan toolchain legacy | Hanya bila masih mengerjakan launcher/updater Go lama |

Komputer sekolah **tidak perlu memasang Bun, Node.js, Rust, Go, MySQL, Docker atau Git**. Gunakan installer Windows. SQLite dan sidecar dipaketkan bersama aplikasi.

## 3. Install Dependencies

Clone repository ini melalui URL Git tim, masuk ke folder `ocs-updater`, kemudian jalankan dari root (PowerShell, Bash):

```sh
bun --version
node --version
npm --version
bun install --frozen-lockfile
npm --prefix frontend ci
bun install --cwd backend --frozen-lockfile
```

Gunakan `npm.cmd` jika PowerShell memblokir eksekusi `npm.ps1`. Root, frontend, dan backend memiliki lockfile tersendiri. Jangan mengganti package manager frontend atau memperbarui lockfile tanpa kebutuhan.

## 4. Development

### A. Frontend dan backend tanpa Tauri (Linux/Windows)

Cocok untuk mengubah UI, routing, layout, dan logika frontend. Jalankan dua terminal dari root:

```sh
# Terminal 1: SQLite/backend lokal pada 127.0.0.1:8080
bun run dev:backend

# Terminal 2: React Router dev server; proxy /api ke port 8080
bun run dev:frontend
```

Buka `http://localhost:5173/` (otomatis menuju dashboard Learning) atau `http://localhost:5173/learning/materials`. Jika belum ada konten, pilih **Gunakan data demo**. Mode browser tidak memiliki bridge native Tauri; pengunduhan konten, player native, dan instalasi update perlu diuji di desktop. Server backend standalone menggunakan `backend/.local/` secara default dan bukan server publik. Tidak perlu membuat database MySQL atau menjalankan migrasi Admin Portal di repo desktop.

### B. Native Tauri di Windows (jalur utama)

Pasang Rust dengan rustup, C++ Build Tools dan WebView2 terlebih dahulu, lalu:

```powershell
rustc --version
cargo --version
rustup target add x86_64-pc-windows-msvc
# Opsional: isolasi data pengujian agar tidak menyentuh data sekolah
$env:OCS_DATA_DIR = "$env:LOCALAPPDATA\OCS-Dev\local-test"
# Untuk sinkronisasi konten, ganti dengan origin API staging yang tepercaya
$env:OCS_CONTENT_PORTAL_ORIGIN = 'https://api-staging.example.com'
bun run dev
```

`bun run dev` membangun frontend lalu menjalankan Tauri; Tauri membangun dan mengelola sidecar sendiri. Tidak perlu menjalankan server frontend/backend terpisah. Setelah perubahan frontend, restart/rebuild desktop untuk melihat bundle terbaru.

### C. Native Tauri di Linux (opsional)

Untuk Ubuntu/Debian yang menyediakan WebKitGTK 4.1, siapkan toolchain compiler dan library GTK/WebKitGTK berikut (sesuaikan nama paket dengan distro):

```sh
sudo apt install build-essential pkg-config libwebkit2gtk-4.1-dev libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
rustc --version
cargo --version
export OCS_DATA_DIR="$HOME/.local/share/ocs-dev-test"
bun run dev
```

Pasang Rust stable terlebih dahulu jika belum tersedia. Toolchain Linux tidak dapat menjalankan `build:release` untuk Windows; skrip tersebut secara eksplisit mensyaratkan Windows x64.

## 5. Environment dan data

Saat Tauri dibuka, layanan lokal disiapkan dahulu lalu aplikasi langsung menampilkan dashboard Learning (`/learning`). Dashboard demo lama tidak lagi memiliki halaman atau menu; opsi data demo Learning tetap tersedia untuk pengujian. Tidak ada `.env` wajib desktop untuk pengembangan UI lokal. Variabel berikut dibaca dari environment proses/build sesuai fungsinya.

| Variable | Kapan digunakan |
| --- | --- |
| `OCS_DATA_DIR` | Runtime: override direktori data node; gunakan direktori terpisah saat testing. Default native mengikuti app-data Tauri `school.oneclick.ocs`. |
| `OCS_CONTENT_PORTAL_ORIGIN` | Runtime (prioritas) atau sebelum build native: origin API Admin Portal HTTPS, tanpa path/query/fragment. Default: https://ocs-admin-api.smartlogy.fun; override hanya diperlukan untuk lingkungan lain. |
| `OCS_TAURI_ENDPOINT` | Build rilis: override URL katalog update aplikasi dengan placeholder `{{current_version}}`. Default lihat bagian rilis. |
| `OCS_TAURI_PUBLIC_KEY` | Build rilis: isi base64 dari public key Tauri `.pub`; sama dengan `OCS_APPLICATION_UPDATE_PUBLIC_KEY` di Portal. |
| `TAURI_SIGNING_PRIVATE_KEY` | Build rilis: path ke private key Tauri yang aman di luar Git. |
| `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Build rilis: password key jika terenkripsi. |
| `OCS_OFFLINE_PUBLIC_KEY` | Opsional: public key Ed25519 hex untuk inspeksi paket `.ocs` legacy (bukan key Tauri). |

Database SQLite dan konten dikelola secara lokal. Native sidecar membuat dan menjalankan migrasi SQLite otomatis.

```text
<OCS_DATA_DIR>/
  database/ocs.sqlite
  content/
    active.json
    releases/                  # generasi konten terverifikasi
    staging/                   # unduhan parsial/candidate
```

Jangan menghapus folder data, database, backup, atau key ketika melakukan update aplikasi. Sediakan ruang kosong untuk setidaknya satu salinan rilis konten tambahan, staging, backup, dan installer. Gunakan volume lokal yang mendukung atomic replace (NTFS pada Windows).

## 6. Integrasi Admin Portal

### Content Release (materi dan jadwal)

1. Setup **OCS Admin Portal** beserta database, private S3 dan akun Admin/Super Admin aktif sesuai README-nya.
2. Unggah lesson/quiz HTML dan asset relatif ke storage; buat jadwal di Portal. Publikasikan dari **Bank Materi Belajar → Rilis Konten Offline**.
3. Jalankan desktop (default API Smartlogy); atur `OCS_CONTENT_PORTAL_ORIGIN` jika lingkungan berbeda. Portal API dan signed object URL harus memakai HTTPS yang dapat dijangkau tanpa redirect; HTTP lokal tidak didukung jalur konten native.
4. Buka **Pembaruan sistem** dan masuk dengan administrator Portal. Pilih update konten jika tersedia. Updater memvalidasi manifest dan SHA-256, mengunduh file baru/berubah, lalu mengaktifkan konten secara atomik.
5. Buka materi, quiz, dan jadwal tanpa internet. Uji perubahan jadwal saja, perubahan HTML saja, dan perubahan media saja.

Konten dan aplikasi memiliki versi yang independen. Konten tidak mengubah file executable maupun data siswa. Jika Super Admin mereset riwayat konten di lingkungan demo, publikasi kembali dimulai dari versi 1. Gunakan `OCS_DATA_DIR` baru khusus demo agar versi lama tidak berbenturan; jangan menghapus data siswa.

### Application Release (installer Tauri)

Update aplikasi menggunakan installer Lightweight yang ditandatangani, bukan incremental file seperti Content Release. Katalog default saat build:

```text
https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}
```

Untuk deployment lain, tetapkan `OCS_TAURI_ENDPOINT` sebelum build. Installer lama yang dibangun untuk Eskalaber tidak otomatis berpindah ke Smartlogy; gunakan installer signed baru yang menanamkan endpoint baru. Contoh untuk staging di Windows PowerShell (ganti URL dan path key):

```powershell
$env:OCS_CONTENT_PORTAL_ORIGIN = 'https://api-staging.example.com'
$env:OCS_TAURI_ENDPOINT = 'https://api-staging.example.com/api/v1/desktop/windows/x86_64/{{current_version}}'
$env:TAURI_SIGNING_PRIVATE_KEY = 'C:\OCS-Keys\staging-update.key'
$env:OCS_TAURI_PUBLIC_KEY = (Get-Content -Raw 'C:\OCS-Keys\staging-update.key.pub').Trim()
# Set TAURI_SIGNING_PRIVATE_KEY_PASSWORD securely if the key is encrypted.
bun run build:release --version 1.10.0
```

Untuk identitas signing baru pada lingkungan baru, buat key satu kali di luar repository. Jangan jalankan perintah ini untuk mengganti key yang sudah digunakan client.

```powershell
New-Item -ItemType Directory -Force 'C:\OCS-Keys'
bun run tauri signer generate -w 'C:\OCS-Keys\staging-update.key'
```

Jangan gunakan opsi `--force`; simpan backup key secara aman. Jangan mengganti signing identity untuk client yang sudah terpasang tanpa rencana migrasi. Private key/password hanya di mesin atau secret store build, bukan di Portal atau client. Portal menerima public key yang sama.

Versi `x.y.z` harus lebih tinggi dari yang sudah terpasang dan belum pernah dibuild di output tersebut. Pilih `build:release:full` atau `build:release:light` jika sengaja hanya membutuhkan satu varian; default membangun keduanya.

```text
dist/releases/1.10.0/
  full/setup.exe
  full/setup.exe.sig
  full/setup.exe.sha256
  full/release.json
  light/setup.exe
  light/setup.exe.sig
  light/setup.exe.sha256
  light/release.json
  release-set.json
```

- **Full:** instalasi pertama/pemulihan, membawa offline WebView2.
- **Light:** pembaruan rutin pada OCS yang sudah memiliki WebView2.
- Di menu **Pembaruan Aplikasi** Admin Portal, buat draft versi yang sama dan unggah **`light/setup.exe`, `light/setup.exe.sig`, dan `release-set.json`** dari satu build. Verifikasi lalu publikasikan. Tidak ada upload otomatis dari skrip build.
- Jangan menukar signature antar artifact, menimpa artifact versi lama, atau upload private key. Signatures Tauri bukan Authenticode Windows.
- Uji dari versi aplikasi yang lebih rendah; endpoint mengembalikan 204 bila tidak tersedia versi yang lebih baru. Reset riwayat demo tidak membuat aplikasi downgrade.

## 7. Build dan Test

Jalankan dari root:

```sh
bun run build                # frontend + compiled sidecar
bun run typecheck            # frontend + Cargo check
bun run test                 # Bun integration/frontend tests + Rust tests
bun test ./frontend/tests    # tes frontend saja
```

Untuk UI saja, `npm --prefix frontend run typecheck` dan `npm --prefix frontend run build` tidak membutuhkan Rust. `bun run build:desktop` menghasilkan installer development Windows native; jangan gunakan artifact development tanpa signing sebagai rilis update. Workflow Windows CI tersedia di `.github/workflows/desktop-windows.yml`; workflow ini tidak melakukan publikasi rilis.

### Acceptance setelah deploy staging/demo

- Pasang Full Installer pada Windows x64 disposable; pastikan WebView2, SQLite, sidecar, startup dan navigasi berhasil.
- Publikasikan Content Release awal, unduh, matikan jaringan, buka materi/jadwal/player; buat data siswa uji.
- Uji perubahan incremental, transfer terputus/retry, repair dan rollback serta preservasi data siswa.
- Uji Application Release signed yang lebih baru dari build terpasang. Periksa update/restart, versi, konten offline, dan data siswa.
- Uji native WebView2 serta offline installation pada hardware target. Hasil Linux/Chromium tidak menggantikan E2E Windows.

## 8. Troubleshooting

| Kendala | Pemeriksaan |
| --- | --- |
| Import/dependency tidak ditemukan | Jalankan instalasi dengan lockfile pada root, frontend, dan backend. |
| Browser tidak bisa akses data | Pastikan backend standalone port 8080 hidup dan proxy Vite benar. |
| Content Update gagal terhubung | Periksa `OCS_CONTENT_PORTAL_ORIGIN`, HTTPS sertifikat, akun aktif, rilis telah dipublikasikan, dan signed URL S3 dapat diakses. |
| Tidak ada Application Update | Cek endpoint native yang tertanam, status Published, platform Windows x86_64 dan versi lebih baru. |
| Signature/validasi upload gagal | Cocokkan public key Portal dengan desktop dan gunakan installer, signature, release-set dari build yang sama. |
| Native build gagal | Periksa Cargo, MSVC/Windows SDK/WebView2 atau dependency Linux yang sesuai. |
| Versi content demo tidak muncul setelah reset Portal | Gunakan direktori data demo baru; jangan reset database sekolah. |

## 9. Dokumentasi Lanjutan

- [Offline content distribution](docs/content-distribution.md) — kontrak manifest, storage, security dan E2E.
- [Build and release](docs/build-and-release.md) — pipeline Tauri, signing, artifact, pemulihan. Bagian Laravel Central/demo lama bersifat historis; untuk portal saat ini gunakan langkah upload di README ini, termasuk `release-set.json`.
- [Desktop architecture](docs/desktop-architecture.md) dan [validation](docs/desktop-validation.md) — desain serta catatan acceptance (bukan bukti seluruh tes terbaru telah lulus).
- [Backup and recovery](docs/backup-and-recovery.md).
- [README-WINDOWS.md](README-WINDOWS.md) — pipeline Go/Laravel lama, bukan panduan utama development Tauri saat ini.
