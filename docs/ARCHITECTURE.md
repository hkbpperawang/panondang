# Arsitektur Panondang

## Arah teknologi

- **Tauri 2** sebagai shell aplikasi desktop.
- **Rust** untuk inti aplikasi: database, berkas, monitor, shortcut,
  impor/ekspor, backup, dan pembaruan paket.
- **Antarmuka web** di dalam Tauri untuk editor, drag-and-drop, tema,
  transisi, dan media.
- **SQLite** untuk data lokal gereja.
- Target pertama **Windows**, karena PC proyektor gereja umumnya Windows.
  Linux dan macOS menyusul setelah inti aplikasi stabil.

## Dua jendela

1. **Operator** — urutan ibadah, daftar slide/bait, preview, live, tombol
   tampilkan, layar hitam, dan logo.
2. **Output** — tampilan fullscreen pada proyektor atau monitor kedua.

## Local-first: katalog default, edit lokal

Proyek tidak menyewa penyimpanan online untuk data setiap gereja dan tidak
mewajibkan akun.

### 1. Paket katalog default (read-only)

Sumber lirik, Alkitab, template, dan tema resmi dibagikan sebagai paket
berversi yang diunduh sekali lalu disimpan di PC gereja. Paket hanya berisi
isi yang izin distribusinya jelas. Pembaruan katalog tidak menimpa suntingan
gereja.

### 2. Database lokal gereja (read-write)

Lagu baru, koreksi lirik, ayat pilihan, schedule, pengumuman, media, logo,
dan pengaturan disimpan lokal dalam SQLite dan folder media gereja.

Bila gereja menyunting lagu dari katalog, aplikasi menyimpan salinan
suntingan sebagai *override* lokal. Katalog aslinya tetap utuh, dan gereja
dapat kembali ke versi default.

### 3. Backup milik gereja

Gereja mengekspor data lokal menjadi satu berkas backup, lalu menyimpannya di
flashdisk, Drive, atau server mereka sendiri. Sinkronisasi cloud, bila kelak
dibuat, memakai penyimpanan pilihan gereja, bukan server pusat proyek.

```text
Katalog resmi berversi ──unduh sekali──> PC gereja (read-only)
                                             +
                                      edit & schedule lokal
                                             │
                                      backup milik gereja
```

## Distribusi paket

Installer dan katalog dibagikan sebagai berkas statis berversi dengan checksum,
misalnya melalui GitHub Releases. Gereja tanpa internet dapat menerima paket
yang sama lewat flashdisk.

## Model data awal

- `Song` — sumber koleksi, nomor, judul, bahasa, bait, refrain, nada, hak isi.
- `Scripture` — kitab, pasal, ayat, terjemahan, teks, hak isi.
- `Media` — gambar, video, PDF, lokasi berkas, checksum.
- `Schedule` — nama acara, tanggal, daftar item, tema bawaan.
- `ScheduleItem` — jenis item, isi, urutan slide, tema khusus, catatan operator.
- `Theme` — font, ukuran, warna, bayangan, posisi, background.
- `ChurchProfile` — nama gereja, logo, bahasa utama, pengaturan monitor.
  Denominasi tidak wajib diisi.
