# Keamanan Panondang

Dokumen ini mencatat model ancaman, template/standar keamanan yang diadopsi,
dan statusnya. Ditulis untuk proyek kecil sukarelawan: ambil yang berdampak
nyata, tunda yang mahal sampai ada kebutuhan dan dana yang jelas.

Terakhir ditinjau: Alpha 0.2.5 (20 Desember 2026).

## Model ancaman singkat

Panondang berjalan offline di PC gereja. Yang dijaga:

1. **Data gereja lokal** — schedule, database lagu, media, backup. Tidak ada
   akun wajib dan tidak ada pengumpulan data ke server proyek.
2. **Berkas impor tidak tepercaya** — backup JSON, paket katalog lagu, dan
   media bisa berasal dari flashdisk/internet. Berkas jahat tidak boleh
   menjalankan kode, membuat aplikasi macet, atau menimpa data diam-diam.
3. **Jalur update** — installer/update palsu adalah risiko terbesar bagi
   gereja lain. Update wajib bertanda tangan dan terverifikasi sebelum
   dipasang; unduhan resmi hanya dari Releases repository utama.
4. **Repository publik** — kode terbuka berarti rahasia tidak boleh pernah
   masuk repo, dan rantai build (CI) tidak boleh disusupi.
5. **Jendela output** — hanya menampilkan; tidak perlu izin updater/restart.

Di luar cakupan: PC gereja yang sudah dikuasai malware lain, operator yang
sengaja menjalankan program asing, dan hak cipta isi yang diimpor gereja.

## Template/standar yang diadopsi

| Sumber | Yang diambil | Status |
| --- | --- | --- |
| Panduan keamanan Tauri 2 (CSP ketat, capability per jendela, freezePrototype, isolation pattern) | CSP tanpa script inline/eval dan tanpa host web bebas; capability operator ≠ output; freezePrototype aktif | Selesai 0.2.5; isolation pattern ditunda (lihat bawah) |
| GitHub: praktik repo publik (SECURITY.md, Dependabot, secret scanning + push protection, code scanning) | `SECURITY.md`, `.github/dependabot.yml` (cargo/npm/actions mingguan) | Berkas selesai; toggle di Settings perlu tangan pemilik repo |
| GitHub Actions hardening (permissions minimal, pin action ke SHA, jangan interpolasi input) | `permissions: contents: read` di semua workflow; input rilis lewat env + validasi format versi; checkout tanpa kredensial persisten; `npm ci` dari lockfile | Sebagian: pin SHA action belum (workflow tidak bisa dipush lewat connector, perlu unggah via browser) |
| OpenSSF Best Practices / Scorecard (dasar) | Lisensi bebas, repo publik, versi unik, tes otomatis, jalur laporan kerentanan privat, dependensi terpantau | Dasar terpenuhi; badge/Scorecard resmi belum diajukan |
| OWASP (prinsip aplikasi lokal) | Validasi semua impor (ukuran, struktur, jenis media), render teks tanpa HTML, batas sumber daya | Selesai 0.2.5 |

Referensi:

- Tauri CSP: https://v2.tauri.app/security/csp/
- GitHub praktik terbaik repository:
  https://docs.github.com/en/repositories/creating-and-managing-repositories/best-practices-for-repositories
- GitHub quickstart keamanan repository:
  https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository
- OpenSSF Best Practices Badge: https://www.bestpractices.dev/

## Yang sudah diterapkan (Alpha 0.2.5)

- **Anti-XSS:** tidak ada `innerHTML`/`eval` di frontend; semua teks dari
  impor dirender lewat `textContent`. Tema dan ukuran huruf divalidasi dari
  daftar izin; media hanya diterima sebagai data URL base64 dengan jenis
  aman (PNG/JPG/GIF/WebP, MP4/WebM, MP3/OGG/WAV/M4A) — SVG/HTML ditolak.
- **Batas impor:** backup dan paket katalog maks 64 MB; media maks 25 MB;
  batas jumlah item/slide/grup/lagu/bait dan panjang teks di frontend dan
  inti Rust. State lokal yang rusak tidak lagi dimuat membabi buta.
- **Rust:** perintah simpan/muat membatasi ukuran berkas, menulis atomik
  (sementara + fsync + rename), memvalidasi schedule/katalog/live-state;
  tidak ada path dari pengguna (semua berkas di folder data aplikasi);
  tidak ada `unwrap` pada masukan tidak tepercaya.
- **Tauri:** CSP ketat (`script-src 'self'`, tanpa host web di
  `connect-src` selain IPC lokal, `object-src 'none'`, `frame-src 'none'`),
  `freezePrototype` aktif, capability terpisah: output hanya dengar event +
  fullscreen; updater/restart hanya di jendela operator. Devtools tidak
  diaktifkan pada build rilis.
- **Updater:** endpoint hanya Releases repository utama, kunci publik
  tertanam, tanda tangan diverifikasi plugin sebelum pasang, mode pasif,
  dan operator harus menyetujui dulu.
- **Repo:** `.gitignore` menutup kunci (`*.key`, `*.pem`, `*.p12`, `*.pfx`,
  `.tauri/`), env, database lokal, dan paket katalog lirik. Lockfile
  `Cargo.lock` dan `package-lock.json` disertakan agar build dapat diulang.
- **CI (lokal, menunggu unggah workflow):** permissions baca-saja, checkout
  `persist-credentials: false`, `npm ci`, validasi format versi rilis.

## Masih terbuka (butuh keputusan pemilik)

1. **Backup kunci privat updater + secret CI.** Kunci privat saat ini hanya
   ada di mesin pengembang. Tanpa backup aman dan secret
   `TAURI_SIGNING_PRIVATE_KEY` di repo build, rilis bertanda tangan dan
   tombol Cek Update belum bisa bekerja ujung-ke-ujung. Bila kunci hilang,
   instalasi lama harus pasang manual.
2. **Token rilis hak minimal.** `RELEASES_TOKEN` sebaiknya fine-grained,
   hanya repository utama, hanya izin membuat release (Contents: write),
   dengan masa berlaku pendek dan rotasi berkala.
3. **Sertifikat code-signing Windows.** Menghilangkan peringatan
   SmartScreen dan menaikkan kepercayaan gereja lain, tetapi berbayar dan
   butuh identitas penerbit yang jelas.
4. **Toggle keamanan GitHub** (Settings repository utama): Dependabot
   alerts + security updates, secret scanning + push protection, private
   vulnerability reporting, code scanning/CodeQL, dan branch protection
   ringan untuk `main` (mis. larang force-push) yang tidak menghalangi alur
   snapshot saat ini.
5. **Pin action CI ke SHA penuh** dan unggah ulang ketiga workflow via
   browser; Dependabot kemudian menjaga pin tetap mutakhir.
6. **Isolation pattern Tauri.** Lapisan iframe penjaga IPC; berguna bila
   kelak ada konten web pihak ketiga di dalam aplikasi. Saat ini frontend
   sepenuhnya milik sendiri dan tanpa dependensi runtime, jadi ditunda agar
   tidak menambah kerumitan sebelum redesign UI.
7. **Checksum/signature installer di halaman rilis** dan, kelak, OpenSSF
   Scorecard/Best Practices badge setelah rilis publik pertama.

## Aturan tetap

- Kunci privat updater tidak pernah masuk repo, chat, atau dokumen.
- Installer resmi hanya dari Releases repository utama; jangan pasang dari
  tautan acak.
- Berkas impor dari pihak lain diperlakukan tidak tepercaya, seakrab apa
  pun pengirimnya.
- Setiap fitur online baru harus menyebut host yang dihubungi dan data yang
  dikirim, sebelum dibuat.
