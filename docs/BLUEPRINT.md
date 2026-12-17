# Panondang — Blueprint Awal

> Nama kerja sementara. **Panondang** berarti penerang/pembawa terang.
> Nama final, logo, dan pemilik merek perlu diputuskan sebelum rilis publik.

## 1. Mimpi dan masalahnya

Banyak gereja Kristen dengan kas terbatas membutuhkan proyektor untuk lirik, ayat,
dan pengumuman, tetapi harga langganan software presentasi ibadah terasa berat.
Sebagian akhirnya memakai software bajakan, yang berisiko dari sisi hukum,
keamanan komputer, dan kesaksian gereja.

**Panondang** dibuat sebagai software proyektor ibadah yang:

- gratis untuk gereja;
- aman dan legal, tanpa crack atau aktivasi bajakan;
- ringan untuk PC gereja yang sederhana;
- bekerja penuh secara offline;
- mudah dipelajari operator sukarelawan;
- melayani ibadah Kristen secara universal, tanpa mengunci pengaturan pada satu denominasi;
- terbuka untuk dikembangkan bersama gereja lain.

Referensi kebutuhan boleh belajar dari EasyWorship dan software sejenis, tetapi
kode, nama, logo, ikon, tampilan, dan aset Panondang dibuat sendiri dari nol.

## 2. Prinsip produk

1. **Operator tidak boleh panik pada Minggu pagi.** Tombol besar, alur jelas,
   autosave, dan pemulihan cepat setelah listrik atau aplikasi bermasalah.
2. **Teks harus terbaca dari bangku belakang.** Huruf besar, kontras tinggi,
   jumlah baris dibatasi, ukuran huruf menyesuaikan isi.
3. **Offline adalah keadaan normal.** Internet hanya untuk update atau sinkronisasi
   pilihan, bukan syarat ibadah.
4. **Data gereja milik gereja.** Schedule, lagu, media, dan backup dapat diekspor
   dalam format terbuka.
5. **Gratis tanpa jebakan.** Tidak ada watermark, batas jumlah lagu, iklan,
   atau fitur dasar yang dikunci langganan.
6. **Aman secara bawaan.** Installer resmi, checksum, tanpa telemetri tersembunyi,
   dan tidak meminta akun untuk fungsi dasar.
7. **Terbuka untuk semua gereja Kristen.** Fitur inti tidak dikunci denominasi;
   kekayaan tradisi masuk lewat koleksi, bahasa, dan template pilihan.

## 3. Pengguna utama

- Operator multimedia gereja lokal.
- Tim ibadah yang menyiapkan urutan acara sebelum hari Minggu.
- Gereja kecil atau pagaran dengan satu PC dan satu proyektor.
- Gereja yang lebih besar dengan livestream, stage display, dan beberapa operator.

## 4. MVP — versi pertama yang layak dipakai ibadah

### Layar operator

- Daftar urutan ibadah (schedule) yang dapat diubah urutannya.
- Panel isi item: bait lagu, ayat, gambar, video, atau pengumuman.
- Preview sebelum tampil dan tampilan Live yang sedang dilihat jemaat.
- Tombol besar: tampilkan, layar hitam, logo gereja, kosongkan teks.
- Pencarian cepat lagu berdasarkan nomor dan judul.
- Shortcut keyboard dan clicker: spasi/panah untuk maju-mundur, B untuk hitam,
  L untuk logo, Esc untuk keluar dari mode khusus.
- Autosave dan pemulihan schedule terakhir.

### Layar proyektor

- Jendela output fullscreen pada monitor/proyektor kedua.
- Rasio 16:9 dan 4:3.
- Background warna, gambar, atau video.
- Tema huruf, warna, bayangan, posisi, dan ukuran teks.
- Transisi sederhana yang tidak mengganggu ibadah.
- Mode teks saja untuk kebutuhan livestream di tahap berikutnya.

### Isi ibadah

- Lagu dengan bait dan refrain terpisah.
- Koleksi nyanyian yang dapat diperkaya gereja sendiri: misalnya Buku Nyanyian
  HKBP, Buku Ende, Kidung Jemaat, NKB, PKJ, buku nyanyian denominasi lain,
  maupun lagu kontemporer yang diimpor gereja. Struktur datanya sama: sumber,
  nomor, judul, bait, refrain, dan nada dasar bila tersedia.
- Ayat Alkitab per ayat atau per kelompok ayat.
- Slide pengumuman dari teks, gambar, PDF, dan gambar hasil ekspor presentasi.
- Video pembuka, countdown sederhana, dan gambar logo gereja.
- Impor teks lagu/ayat yang dimiliki atau disiapkan gereja sendiri.
- Ekspor/impor schedule dan backup dalam satu berkas.

### Yang sengaja belum dibuat di MVP

- Editor PowerPoint lengkap.
- Library background puluhan ribu.
- Animasi slide yang kompleks.
- NDI, multi-output, dan kontrol OBS.
- Sinkronisasi cloud dan akun pengguna.
- Integrasi SongSelect/CCLI.
- Aplikasi remote HP.

Fitur-fitur itu masuk setelah versi dasar terbukti stabil pada ibadah nyata.

## 5. Universal untuk gereja Kristen, kaya lewat paket pilihan

Panondang tidak dikunci untuk HKBP atau denominasi mana pun. Pelayanan ini
bertujuan membantu jemaat memuji dan memuliakan Tuhan dengan nyaman, apa pun
latar gerejanya. HKBP Perawang adalah tempat pilot pertama, bukan batas
penggunanya.

Agar tetap kaya tanpa menjadi sempit:

1. Inti aplikasi bersifat umum: urutan ibadah, lagu, ayat, media, pengumuman,
   tema, dan output proyektor dapat diatur bebas oleh setiap gereja.
2. Nama bagian ibadah tidak dipatok. Gereja dapat memakai istilah mereka sendiri,
   misalnya Epistel, Bacaan, Khotbah, Firman, Persembahan, atau istilah lain.
3. Koleksi nyanyian berupa paket yang dapat ditambah: BN/BE/KJ, NKB, PKJ,
   buku nyanyian denominasi lain, dan lagu yang diimpor gereja sendiri.
4. Template liturgi bersifat pilihan, bukan kunci. Template HKBP boleh menjadi
   salah satu paket awal karena pilotnya di Perawang, berdampingan dengan
   template ibadah umum dan template buatan gereja sendiri.
5. Bahasa antarmuka dan isi dapat diperluas; Bahasa Indonesia menjadi awal,
   Bahasa Batak Toba dan bahasa daerah lain dapat menjadi paket bahasa.
6. Profil gereja tidak mewajibkan denominasi. Nama, logo, bahasa, dan susunan
   ibadah sepenuhnya milik gereja pengguna.
7. Impor dari Tata Acara/Warta adalah fitur bantu pilihan, bukan syarat memakai
   Panondang.
8. Kelak dapat terhubung dengan aplikasi/website gereja yang memberi izin.

## 6. Teknologi

### Pilihan utama: Tauri 2 + Rust

- **Rust** memegang inti aplikasi: database, berkas schedule, monitor, shortcut,
  impor/ekspor, backup, update, dan aturan bisnis.
- **Antarmuka web** di dalam Tauri dipakai untuk editor, drag-and-drop, tema,
  transisi, dan pemutaran media agar pengembangan lebih cepat dan tampilannya rapi.
- **SQLite** untuk data lokal.
- Format schedule terbuka berbasis JSON di dalam paket backup.
- Target pertama **Windows**, karena PC proyektor gereja umumnya Windows.
- Linux dan macOS menyusul bila inti aplikasi sudah stabil.

Rust belum terpasang di mesin kerja asisten saat blueprint ini dibuat, dan hasil
akhir Windows tetap harus diuji pada PC gereja. Prototipe antarmuka dibuat lebih
dulu agar alur operator dapat dinilai sebelum investasi ke aplikasi desktop.

## 7. Model data awal

- `Song`: sumber buku, nomor, judul, bahasa, bait, refrain, nada, catatan hak.
- `Scripture`: kitab, pasal, ayat, terjemahan, teks, catatan hak.
- `Media`: gambar, video, PDF, lokasi berkas, checksum.
- `Schedule`: nama acara, tanggal, daftar item, tema bawaan.
- `ScheduleItem`: jenis item, isi, urutan slide, tema khusus, catatan operator.
- `Theme`: font, ukuran, warna, bayangan, posisi, background.
- `ChurchProfile`: nama gereja, logo, bahasa utama, pengaturan monitor.

### 7.1 Arsitektur data: katalog default, edit lokal

Panondang memakai pola **local-first**. Proyek tidak menyewa penyimpanan online
untuk data setiap gereja dan tidak mewajibkan akun.

Ada tiga lapisan data:

1. **Paket katalog default (read-only).** Sumber lirik, Alkitab, template, dan
   tema resmi dibagikan sebagai paket berversi yang dapat diunduh sekali lalu
   disimpan di PC gereja. Paket hanya berisi isi yang izin distribusinya jelas.
   Pembaruan katalog tidak menimpa suntingan gereja.
2. **Database lokal gereja (read-write).** Lagu baru, koreksi lirik, ayat pilihan,
   schedule, pengumuman, media, logo, dan pengaturan disimpan lokal dalam SQLite
   dan folder media gereja. Bila gereja menyunting lagu dari katalog, aplikasi
   menyimpan salinan suntingan sebagai *override* lokal; katalog aslinya tetap utuh.
3. **Backup dan pindah data milik gereja.** Gereja dapat mengekspor seluruh data
   lokal menjadi satu berkas backup, menyalinnya dengan flashdisk, atau
   menyimpannya di Drive/server mereka sendiri. Sinkronisasi cloud, bila kelak
   dibuat, memakai penyimpanan pilihan gereja, bukan server pusat proyek.

Alurnya:

```text
Katalog resmi berversi ──unduh sekali──> PC gereja (read-only)
                                             +
                                      edit & schedule lokal
                                             │
                                      backup milik gereja
```

Distribusi katalog dan installer dapat memakai berkas statis berversi, misalnya
GitHub Releases, dengan checksum dan tanda tangan paket. Gereja yang tidak punya
internet dapat menerima paket yang sama lewat flashdisk. Dengan pola ini biaya
server pusat mendekati nol, ibadah tidak bergantung internet, dan data gereja
tidak terkumpul di tangan pengembang.

## 8. Lisensi, merek, dan hak atas isi

- Usulan lisensi kode: **GPLv3**, supaya pengembangan turunan tetap terbuka dan
  tidak mudah diubah menjadi produk tertutup oleh pihak lain.
- Nama dan logo dilindungi terpisah sebagai identitas proyek; lisensi kode tidak
  otomatis memberi hak memakai merek.
- Jangan menyalin kode, ikon, background, template, atau tampilan EasyWorship.
- Jangan membundel lirik BN/BE/KJ atau teks Alkitab terjemahan tertentu untuk
  distribusi publik sebelum hak dan izinnya jelas.
- Versi awal dapat dirilis tanpa database lirik/ayat bawaan. Gereja mengimpor
  data yang mereka miliki, sambil proyek mengurus izin resmi untuk paket data.
- Setiap paket data kelak mencantumkan sumber, pemilik hak, dan izin penggunaannya.

Catatan ini adalah arah produk, bukan nasihat hukum. Sebelum rilis publik,
lisensi dan izin isi perlu ditinjau orang yang berkompeten.

## 9. Jalan rilis yang aman

### Tahap 0 — Prototipe operator

- Mockup interaktif satu layar.
- Uji alur: pilih item, pilih bait, tampilkan, hitam, logo, maju-mundur.
- Minta masukan operator HKBP Perawang sebagai pilot pertama.

### Tahap 1 — Aplikasi desktop alpha

- Tauri + Rust + SQLite.
- Dua jendela: operator dan output proyektor.
- Lagu, ayat, gambar, pengumuman, tema dasar, autosave, backup.
- Uji pada PC gereja, bukan hanya komputer pengembang.

### Tahap 2 — Pilot ibadah nyata

- Dipakai bergantian dengan EasyWorship sebagai cadangan.
- Mulai dari ibadah kecil atau latihan, lalu satu Ibadah Minggu.
- Catat setiap kegagalan, kebingungan operator, dan kebutuhan yang hilang.
- Tidak ada gereja lain yang diminta bergantung pada versi alpha.

### Tahap 3 — Beta untuk beberapa gereja

- Installer Windows yang rapi, panduan Bahasa Indonesia, video latihan singkat.
- Impor schedule, paket tema, dan alat migrasi data milik gereja.
- Uji pada PC lama, proyektor 4:3, dan operator pemula.

### Tahap 4 — Rilis publik gratis

- Situs unduhan resmi, checksum, catatan rilis, dan kanal laporan masalah.
- Panduan migrasi dari software bajakan tanpa menghakimi gereja.
- Komunitas pengembang dan operator dari berbagai gereja Kristen.

## 10. Ukuran keberhasilan

- Operator baru dapat menjalankan ibadah setelah latihan singkat.
- Tidak ada crash atau kehilangan schedule selama pilot.
- Teks terbaca dari bagian belakang ruangan.
- Gereja kecil dapat memasang dan memakai tanpa akun, internet, atau biaya.
- Schedule dapat dipindahkan antar-PC tanpa terkunci format tertutup.
- Gereja yang sebelumnya memakai bajakan punya jalan legal yang realistis.

## 11. Risiko yang harus dijaga

- **Ruang lingkup membengkak.** Meniru semua fitur EasyWorship akan membuat
  proyek tidak selesai. MVP harus sempit dan stabil.
- **Hak lirik dan terjemahan Alkitab.** Software gratis tidak otomatis membuat
  isinya bebas hak cipta.
- **Dukungan Minggu pagi.** Dokumentasi, pemulihan otomatis, dan mode cadangan
  sama pentingnya dengan fitur.
- **PC gereja beragam.** Uji Windows lama, RAM kecil, proyektor 4:3, dan kabel
  HDMI/VGA yang tidak selalu ideal.
- **Ketergantungan pada satu orang.** Kode terbuka, dokumentasi, dan kontributor
  lain menjaga proyek tetap hidup.

## 12. Keputusan berikutnya

1. Setuju atau tidak dengan nama kerja **Panondang**.
2. Siapa pemilik proyek: pribadi, tim multimedia gereja pilot, atau komunitas lintas gereja.
3. Lisensi kode final, dengan usulan awal GPLv3.
4. Operator mana yang akan menguji prototipe pertama.
5. PC dan proyektor gereja mana yang menjadi target uji alpha.

---

Dibuat 17 Desember 2026 sebagai blueprint awal dari gagasan pengguna:
software proyektor ibadah gratis, aman, dan legal untuk gereja Kristen yang
kasnya terbatas, tanpa dikunci pada satu denominasi.
