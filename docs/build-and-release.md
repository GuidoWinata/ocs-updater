# Build lokal dan rilis desktop OCS

OCS dibangun di Windows developer. Hasil build diunggah ke OCS Admin Portal (`https://ocs-admin.smartlogy.fun`); API update berada di `https://ocs-admin-api.smartlogy.fun`. GitHub Actions boleh digunakan, tetapi tidak diperlukan. Simpan source di Git; direktori `dist/`, compiler output, installer dan private key tetap di luar Git.

## Prasyarat

Gunakan Windows x64 dengan Rust/MSVC C++ build tools, Node/npm dan Bun. Go hanya diperlukan oleh pipeline lama. PC sekolah cukup memasang installer; Bun, Rust, Node dan browser eksternal tidak diperlukan.

```powershell
Set-Location D:\ocs-updater
bun install --frozen-lockfile
npm.cmd --prefix frontend ci
bun install --cwd backend
bun run dev
```

Jaga versi Bun konsisten antar-build dan uji pada hardware sekolah yang menjadi target. Full Installer NSIS menyertakan WebView2 offline; Lightweight Installer tidak menyertakan runtime, sehingga hanya dipakai untuk memperbarui instalasi OCS yang lengkap.

## Build rilis untuk upload

Tentukan satu nomor versi stabil `x.y.z`, lebih tinggi daripada versi yang sudah terpasang. Gunakan opsi `--version` agar Tauri, frontend React, dan sidecar Elysia menggunakan nomor yang sama. Setiap komponen versi dibatasi 0–65535 untuk format versi Windows. Nomor rilis yang telah dibuat tidak boleh dipakai ulang.

Siapkan environment PowerShell untuk proses build. Path berikut contoh; gunakan key yang memang dipercaya oleh aplikasi yang sudah terpasang.

```powershell
$env:TAURI_SIGNING_PRIVATE_KEY = 'C:\OCS-Keys\desktop-update.key'
$env:TAURI_SIGNING_PRIVATE_KEY_PASSWORD = '<password jika key dienkripsi>'
$env:OCS_TAURI_PUBLIC_KEY = (Get-Content -Raw 'C:\OCS-Keys\desktop-update.key.pub').Trim()
# Optional: override the default Central endpoint for a different HTTPS environment.
# $env:OCS_TAURI_ENDPOINT = 'https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}'
bun run build:release --version 1.0.3
```

`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` boleh tidak diisi jika key tidak memakai password. Private key Tauri hanya dipakai oleh proses build; jangan unggah key ke Central atau memasukkannya ke Git. `OCS_TAURI_PUBLIC_KEY` berisi isi file public key Tauri.

Endpoint default untuk `build:release` adalah `https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}`. Tidak perlu mengatur `OCS_TAURI_ENDPOINT` lagi untuk Central ini; environment variable tersebut tetap dapat dipakai untuk override HTTPS (misalnya staging). Hapus override lama jika ingin memakai default baru. `build:update-demo` tetap khusus simulasi loopback HTTP. Endpoint native tertanam saat build; aplikasi yang sebelumnya dikompilasi untuk localhost perlu dipasang ulang dengan installer signed versi baru yang menunjuk ke Central HTTPS.

`OCS_OFFLINE_PUBLIC_KEY` bersifat opsional untuk fitur inspeksi paket `.ocs` lama. Jika fitur itu dipakai, isi dengan public key Ed25519 hex yang sesuai sebelum build; key tersebut tetap dikompilasi ke aplikasi. Build installer Tauri `.exe` + `.sig` tidak memerlukan key format lama ini.

`build:release` memvalidasi konfigurasi, membangun frontend/backend, menjalankan typecheck dan tests, mengompilasi native satu kali, lalu membuat Full dan Lightweight NSIS dari payload aplikasi yang sama dan memverifikasi masing-masing signature. Signature mencakup installer dan versi rilis. Tahap terakhir memindahkan direktori staging menjadi rilis final. HTTPS wajib pada build produksi. URL tidak boleh berisi credential, query parameter, atau fragment.

Output release baru (default kedua installer):

```text
dist/releases/1.0.6/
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

**Full** dipakai untuk instalasi pertama dan pemulihan, termasuk WebView2 Offline Runtime. **Light** adalah satu-satunya pasangan yang diunggah ke OCS Admin untuk update rutin; tidak menyertakan atau mengunduh WebView2. Masing-masing installer tetap membawa frontend, native Tauri, backend Bun dan migration SQLite; ini bukan differential update. Signature setiap installer berbeda dan tidak boleh ditukar. `release-set.json` berisi ukuran/hash setiap artifact dan digest manifest payload aplikasi yang sama. Skrip build tidak melakukan upload atau publish otomatis.

Paket light memerlukan instalasi OCS lengkap dan WebView2 yang terdaftar dengan versi valid. Tauri updater menjalankannya dalam mode /UPDATE. Untuk upgrade manual, tutup OCS secara normal, buat backup database, lalu gunakan `light/setup.exe /UPDATE /P`. Jangan melakukan uninstall lebih dulu. Jika runtime hilang, gunakan Full Installer untuk pemulihan runtime/instalasi atau installer WebView2 offline resmi sebelum melanjutkan. Guard memeriksa WebView2 sebelum menimpa executable aplikasi. Versi minimum khusus WebView2 belum ditetapkan; uji kompatibilitas runtime pada PC sekolah.

Pilih jenis build ketika memulai rilis:

```powershell
bun run build:release --version 1.0.6
bun run build:release:full --version 1.0.7
bun run build:release:light --version 1.0.8
```

Contoh pertama menghasilkan kedua installer; contoh kedua atau ketiga menghasilkan satu jenis saja pada versi baru. Gunakan mode default `both` bila membutuhkan keduanya untuk satu versi. Direktori versi final bersifat immutable; tidak dapat menambahkan varian lain atau menimpa versi yang sudah selesai. Rilis sebelum pemisahan tetap di struktur lama.

Artifact mentah Tauri di `src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/` dipakai ulang untuk setiap jenis bundle; jangan unggah dari direktori scratch tersebut. Gunakan hasil immutable di `dist/releases/<version>/`. Konfigurasi umum ada di `dist/release-build/<version>/tauri.release.json`; konfigurasi bundle masing-masing ada di `tauri.full.json` dan `tauri.light.json`. Private key tidak ditulis ke konfigurasi tersebut.

Build rilis memakai lock `dist/releases/.build-lock` untuk mencegah dua proses build saling menimpa file kerja. Jika komputer mati saat build, pastikan tidak ada build aktif sebelum menghapus lock yang tertinggal. Rilis final yang sudah ada tetap tidak ditimpa.


### Build demo HTTPS tanpa konfigurasi key manual

Pada komputer developer Windows yang sudah memiliki pasangan key demo, cukup jalankan:

```powershell
Set-Location D:\ocs-updater
bun run build:release:demo --version 1.0.4
```

Command tersebut memeriksa pasangan key yang sudah ada di `%LOCALAPPDATA%\OCS-Development\tauri-demo-keys\update.key` dan `update.key.pub`, lalu mengatur environment hanya untuk proses build turunannya. Private key diteruskan sebagai path file, public key dibaca dari file .pub. Tidak ada pembuatan key baru, perubahan environment Windows permanen, atau penulisan key ke repository. Untuk key demo yang terenkripsi, sediakan `OCS_DEMO_SIGNING_KEY_PASSWORD` secara aman pada sesi terminal; default password demo kosong.

Command demo ini selalu memakai endpoint Central HTTPS default (`https://ocs-admin-api.smartlogy.fun/api/v1/desktop/windows/x86_64/{{current_version}}`) dan menimpa konfigurasi key/endpoint lama dari sesi terminal untuk proses build tersebut. Ini bukan `build:update-demo` yang memakai localhost. Gunakan katalog dan public key demo yang sama pada Central; jangan gunakan key demo untuk rilis sekolah resmi.

Untuk memeriksa konfigurasi sebelum compile:

```powershell
bun run build:release:demo --version 1.0.4 --check
```

Mode check hanya memeriksa file key tersedia, format public key, versi dan tujuan output yang belum digunakan; bukan pengujian signing atau compile installer. Build sebenarnya tetap memakai pipeline `build:release` lengkap, termasuk signing dan verifikasi artifact. Hasil rilis baru ada pada `dist/releases/<version>/full/` dan `light/`. Upload `light/setup.exe`, `light/setup.exe.sig`, dan `release-set.json` secara manual. Untuk hanya satu jenis gunakan `bun run build:release:demo:full --version <versi-baru>` atau `bun run build:release:demo:light --version <versi-baru>`. Opsi `--check` juga berlaku pada kedua command tersebut. Gunakan versi baru pada setiap rilis.

Untuk production, tetap gunakan `build:release` dengan pasangan key production yang dikonfigurasi secara terpisah.


## Upload dan publish melalui OCS Admin Portal

1. Buka pengelolaan rilis di OCS Admin dan masuk sebagai pengelola.
2. Isi versi yang persis sama dengan hasil build dan catatan perubahan.
3. Upload `light/setup.exe`, `light/setup.exe.sig`, dan `release-set.json` dari direktori versi yang sama. Jangan upload pasangan full untuk pembaruan rutin.
4. Periksa rilis draft dan URL download yang ditampilkan.
5. Publish saat pasangan artifact dan versi sudah benar. Hanya rilis yang dipublikasikan diberikan oleh API update.

URL download menunjuk artifact versi tertentu. Jangan mengganti isi installer di bawah nomor versi yang sama. Jika ada perbaikan setelah rilis, buat nomor versi baru.

Endpoint metadata yang dipakai desktop:

```text
GET /api/v1/desktop/windows/x86_64/{current_version}
```

Central mengembalikan HTTP 204 jika tidak ada rilis lebih baru. Jika ada, HTTP 200 berisi `version`, `notes`, `pub_date`, `url`, dan `signature`. `signature` adalah isi file `.sig`, bukan URL signature. `url` harus mengembalikan installer secara langsung karena native updater menolak redirect.

Tauri mengakses API secara native. React hanya menampilkan hasil pengecekan, tombol persetujuan, dan progress. Tidak diperlukan request Elysia ke Central untuk jalur update ini.

## Perilaku desktop

Setelah layanan lokal siap, React memeriksa pembaruan di latar belakang. Pengecekan diulang berkala dan ketika jaringan kembali tersedia dengan jeda agar tidak membanjiri API. Pengguna tetap dapat memeriksa manual pada halaman pembaruan. Kegagalan pemeriksaan otomatis saat offline tidak menghalangi aplikasi lokal.

Ketika versi baru ditemukan, pop-up menampilkan versi dan catatan. Memilih update memanggil native Tauri. Unduhan dan verifikasi signature dilakukan sebelum backend dihentikan; sesudah itu updater melakukan shutdown graceful, backup database, pencatatan journal, dan menjalankan installer. Installer menjaga proses/file yang masih aktif atau terkunci dan menandai instalasi yang belum lengkap.

Keberhasilan update dicatat setelah versi baru berhasil membuka backend dan memeriksa versi/schema. Instalasi yang terputus tidak boleh dilaporkan sebagai berhasil. Penanda dan backup membantu pemulihan; ini bukan jaminan rollback otomatis pada semua kegagalan listrik atau disk.

## Pengujian lokal

Produksi menggunakan HTTPS. Simulasi lokal memakai build dengan `OCS_DEMO_UPDATER=1` dan hanya mengizinkan HTTP pada host `127.0.0.1`. Endpoint simulasi dipertahankan:

```text
http://127.0.0.1:8091/api/v1/desktop/windows/x86_64/{{current_version}}
```

Jalankan Central dari `D:\ocs-admin` mengikuti panduan project tersebut. Jangan menjalankan server lama dari subfolder `ocs-updater/admin` yang telah dipindah. Pastikan port 8091 dipakai oleh project yang benar. Setiap PC sekolah harus menggunakan URL Central yang bisa dijangkau PC tersebut; alamat loopback hanya untuk uji pada satu PC.

Perintah pemeriksaan terfokus:

```powershell
bun test tests/build-release.test.ts
bun run typecheck
bun run test
bun run scripts/verify-release.ts '<setup.exe>' '<setup.exe.sig>' '<update.key.pub>' '1.0.3'
```

Verifier terakhir membaca artifact sebagai stream, memverifikasi BLAKE2b/Ed25519 Minisign beserta trusted comment versi, dan mencetak SHA-256 serta ukuran tanpa memasang aplikasi. Tauri tetap memverifikasi signature lagi sebelum instalasi.

Untuk uji lengkap gunakan dua versi berbeda: pasang versi dasar, upload/publish versi lebih tinggi, buka versi dasar, periksa pop-up, lakukan update, lalu periksa versi aplikasi dan riwayat pembaruan. Perubahan source atau upload file saja tidak mengubah aplikasi yang sudah terpasang. Aplikasi perlu menerima satu build baru agar perubahan UI/logika terbaru dapat digunakan.

## Jalur lama dan batas verifikasi

`package:offline` tetap menghasilkan format `.ocs` untuk pipeline lama. Ini berbeda dari installer NSIS + `.sig` resmi Tauri. Pemeriksaan paket `.ocs` di desktop belum merupakan implementasi instalasi offline lengkap. Route katalog Go lama harus dipertahankan secara terpisah selama masih ada client yang memakainya.

Signature updater Tauri bukan signature Authenticode Windows. Authenticode dan uji instalasi pada lingkungan produksi perlu diputuskan serta diuji tersendiri. Tidak ada push Git, deploy Central, atau publikasi rilis produksi yang dijalankan oleh skrip build.

Dokumentasi format resmi: https://v2.tauri.app/plugin/updater/ dan https://docs.rs/minisign-verify/latest/src/minisign_verify/lib.rs.html.


## Catatan build demo lokal 1.0.3

Pada PC ini, bundler Tauri 2.13.0 gagal mengakses discovery Microsoft WebView2 walaupun runtime resmi sudah tersimpan. Build demo memakai bantuan lokal berikut dari direktori `D:\ocs-updater`:

```powershell
bun run dist/tauri-demo/rebuild-native-1.0.3.ts
bun run dist/tauri-demo/bundle-single-1.0.3.ts
```

Perintah pertama membangun frontend, backend, dan native pada versi yang sama. Perintah kedua hanya melakukan packaging NSIS LZMA, signing Tauri, verifikasi, dan staging. Template ada di `dist/tauri-demo/offline-bundle-1.0.3/installer.nsi`, lengkap dengan sumber upstream dan provenance. Overlay `dist/tauri-demo/bundle-1.0.3-offline.json` melewati discovery jaringan saja; template tetap menyertakan installer WebView2 resmi yang hash dan tanda tangan Microsoft-nya sudah diverifikasi. Pengaturan TLS dan konfigurasi Tauri root tidak dilonggarkan.

Helper ini khusus demo 1.0.3, key demo yang sudah ada, dan Central `http://127.0.0.1:8091`. Output `dist/tauri-demo/releases/1.0.3` bersifat immutable; perintah menolak folder versi yang sudah ada. Jangan menghapus atau mengganti installer yang sudah dirilis untuk menjalankan ulang. Versi berikutnya harus memakai versi, konfigurasi, dan direktori output baru.

Guard runtime berada sebelum penyalinan payload baru dan hook preinstall pada alur pembaruan NSIS `/UPDATE`. Reinstall interaktif yang menghapus instalasi lama, serta migrasi WiX, memerlukan pengujian terpisah. Build ini tidak membuktikan rollback atau instalasi atomik untuk semua skenario. Installer belum dijalankan maupun dipublikasikan oleh proses build.

Pipeline produksi tetap `bun run build:release --version <versi-baru>` dengan endpoint Central HTTPS dan signing key produksi. Bantuan offline di atas bukan pengganti permanen konfigurasi produksi. Lihat `README_LOCAL.md` di folder hasil build untuk perintah packaging dan batas pengujiannya.
