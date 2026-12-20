# Panondang Alpha 0.2.5

Alpha untuk menguji alur operator, database offline, schedule, media, input
kamera, dan output proyektor. Belum untuk diandalkan sendirian pada ibadah
Minggu; software lama tetap menjadi cadangan selama masa pilot.

Alpha 0.2.5 adalah rilis pengerasan keamanan sebelum redesign UI: impor
backup/katalog/media divalidasi dan dibatasi ukurannya, teks impor tidak
pernah dirender sebagai HTML, CSP Tauri diperketat, izin jendela output
dipisah dari operator (updater hanya di operator), penulisan data lokal
atomik dengan fsync, serta `SECURITY.md`, `docs/KEAMANAN.md`, dan Dependabot
ditambahkan. Tampilan dan alur operator tidak berubah. Detail dan pekerjaan
keamanan yang masih terbuka ada di [Keamanan](KEAMANAN.md).

Alpha 0.2.4 membuat antarmuka operator lebih padat: kotak panel, bar atas,
daftar schedule/database, kartu bait, editor, preview/live, dan strip
database/media dikecilkan agar lebih banyak isi muat di layar tanpa
tumpang tindih (diuji 1920x1080 sampai 1024x768). Ukuran huruf output
proyektor tidak berubah, tetap besar dan terbaca dari bangku belakang.

Alpha 0.2.3 memperbaiki tata letak operator: panel tidak lagi tumpang
tindih atau terpotong pada berbagai ukuran jendela dan skala tampilan
Windows (diuji 1920x1080 sampai 1024x768), dan aksi Database, Buka Output,
Cek Update, Backup, serta Impor kini berada di menu hamburger (☰) di kiri
atas agar bar atas tidak penuh tombol.

Antarmuka awal mengikuti pola kerja yang familiar bagi operator EasyWorship
dan ProPresenter: schedule di kiri, grid slide di tengah, preview/live di
kanan, database/media di bawah. Desain, aset, dan kode Panondang tetap asli
dan akan disesuaikan lagi berdasarkan kebutuhan operator.

## Yang sudah ada

- Jendela operator dan jendela output terpisah.
- Schedule/playlist di kiri, grid slide/bait di tengah, preview dan live di
  kanan, database/media di bawah.
- Database offline berkelompok: nyanyian, kitab, background, dan musik.
- Grup database baru dapat ditambah, misalnya kidung lain, terjemahan kitab
  lain, atau kelompok background lain.
- Isi database lokal dapat ditambah, diedit, dan dihapus.
- Katalog lagu BN, BE, dan KJ: impor paket sekali, cari nomor/judul offline,
  pilih bait/refrain, lalu tambahkan ke schedule.
- Item schedule yang berasal dari database tetap terhubung ke database.
- Bait/slide schedule dapat diaktifkan atau dimatikan tanpa menghapusnya.
- Edit slide di schedule menjadi override lokal dan tidak mengubah database.
- Edit database memengaruhi schedule yang terhubung, kecuali bagian yang
  sudah dioverride di schedule.
- Background gambar/video dan musik/audio dapat diimpor ke database lokal.
- Input kamera untuk HDMI capture card serta kamera USB/mobile yang tampil
  sebagai webcam, dengan preview operator dan tampil ke output.
- Preview, live, layar hitam, logo gereja, sebelumnya, dan berikutnya.
- Shortcut keyboard untuk operator dan clicker.
- Tema warna dan ukuran huruf.
- Penyimpanan lokal otomatis di PC gereja.
- Backup dan impor state dalam berkas JSON.
- Tombol **Cek Update** untuk update dari dalam aplikasi setelah jalur rilis publik aktif.
- Inti Rust terpisah untuk model schedule, navigasi, validasi, katalog, dan
  override lokal.

## Model data

Online hanya dipakai untuk mengunduh paket katalog ke offline. Setelah
diunduh/diimpor, database, schedule, media, dan editan gereja tersimpan lokal
dan dapat dipakai tanpa internet.

Schedule menyimpan rujukan ke database, pilihan bait/slide aktif, dan override
lokal bila operator mengeditnya. Karena itu:

- mengubah database memperbarui schedule yang terhubung;
- mengedit schedule tidak mengubah database;
- bait yang tidak dinyanyikan cukup dimatikan;
- tombol **Reset ke Database** menghapus override schedule.

## Yang belum ada

- Database SQLite final dan unduhan katalog online langsung dari aplikasi.
- Paket kitab bawaan dan hak distribusi lirik/terjemahan final.
- Penyimpanan media besar di folder khusus; alpha ini membatasi impor media
  sampai 25 MB per berkas.
- Impor PowerPoint/PDF.
- Stage display, NDI, OBS, remote HP, dan sinkronisasi.
- Installer bertanda tangan digital.

## Menjalankan mode browser

Mode ini hanya untuk melihat antarmuka; penyimpanan memakai browser lokal.

```bash
npm run dev
```

Buka `http://localhost:4173`.

## Menjalankan aplikasi desktop

Prasyarat: Rust stable, Node.js, dan prasyarat Tauri untuk sistem operasi yang
dipakai.

```bash
npm install
python scripts/generate-icons.py
npm run tauri dev
```

## Membangun installer Windows

Cara yang disiapkan proyek adalah GitHub Actions:

1. Buka tab **Actions** di repository.
2. Pilih **Build Windows Alpha**.
3. Klik **Run workflow**.
4. Setelah selesai, unduh artifact `panondang-windows-alpha`.

Build lokal di Windows:

```powershell
npm install
python scripts/generate-icons.py
npx tauri build --bundles nsis,msi
```

## Daftar uji pilot

- [ ] Aplikasi terbuka tanpa internet.
- [ ] Tombol **Buka Output** membuka jendela kedua.
- [ ] Jendela output dapat dipindah ke proyektor dan dibuat layar penuh.
- [ ] Klik item schedule menampilkan grid bait/slide di tengah.
- [ ] Bait yang dimatikan dilewati tombol berikutnya.
- [ ] Edit schedule tidak mengubah database.
- [ ] Edit database mengubah schedule yang terhubung.
- [ ] Background gambar/video tampil di output.
- [ ] Musik dari database dapat diputar operator.
- [ ] HDMI capture/kamera USB tampil di preview dan output.
- [ ] Preview tidak mengubah live sebelum tombol **TAMPILKAN** ditekan.
- [ ] Klik dua kali slide langsung menampilkannya.
- [ ] Spasi, panah, Enter, B, dan L bekerja.
- [ ] Edit tetap ada setelah aplikasi ditutup dan dibuka lagi.
- [ ] Backup dapat diimpor kembali.
- [ ] Huruf terbaca dari bangku paling belakang.
- [ ] Operator pemula dapat menjalankan schedule tanpa dibantu.
