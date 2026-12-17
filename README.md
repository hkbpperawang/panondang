# Panondang

> Nama kerja sementara. *Panondang* berarti penerang atau pembawa terang.

Panondang adalah konsep software proyektor ibadah yang **gratis, aman, legal,
ringan, dan bekerja offline** untuk gereja Kristen dengan kas terbatas.

Pelayanan ini bersifat universal. Panondang tidak dikunci untuk HKBP atau
denominasi mana pun. HKBP Perawang adalah tempat pilot pertama, bukan batas
penggunanya. Setiap gereja dapat mengatur urutan ibadah, istilah, bahasa,
koleksi nyanyian, dan tampilannya sendiri.

## Mengapa dibuat?

Software presentasi ibadah komersial dapat terasa berat bagi gereja kecil,
terutama dengan model langganan dan kurs mata uang asing. Sebagian gereja
akhirnya memakai salinan bajakan, yang berisiko secara hukum dan keamanan.

Panondang ingin memberi jalan keluar yang realistis: alat yang cukup sederhana
untuk operator sukarelawan, cukup jelas untuk jemaat di bangku belakang, dan
tidak mengunci gereja pada langganan atau server pusat.

## Prinsip

- **Gratis tanpa jebakan** — tanpa watermark, iklan, akun wajib, atau fitur
  dasar yang dikunci langganan.
- **Universal** — inti aplikasi umum untuk gereja Kristen; kekayaan tradisi
  masuk lewat koleksi nyanyian, bahasa, dan template pilihan.
- **Local-first** — katalog default diunduh sekali ke PC gereja; semua editan,
  schedule, dan media tersimpan lokal.
- **Offline adalah keadaan normal** — internet tidak menjadi syarat ibadah.
- **Data milik gereja** — backup dan ekspor dalam format terbuka, disimpan di
  tempat pilihan gereja sendiri.
- **Aman dan legal** — kode, nama, logo, dan aset dibuat sendiri; isi lirik
  dan Alkitab hanya dibagikan bila izin distribusinya jelas.

## Status

Alpha 0.2.1 sedang dibangun dengan **Tauri 2 + Rust**, target pertama Windows,
dengan schedule, database offline, grid slide, media, input kamera, serta dua jendela terpisah untuk operator dan output proyektor. Alpha ini
untuk pilot dan pengujian operator; belum untuk diandalkan sendirian pada
ibadah Minggu.

## Dokumen

- [Blueprint](docs/BLUEPRINT.md) — visi, MVP, arsitektur, lisensi, dan jalan rilis.
- [Arsitektur data](docs/ARCHITECTURE.md) — katalog default read-only dan edit lokal.
- [Roadmap](docs/ROADMAP.md) — tahapan dari prototipe sampai rilis publik.
- [Hak atas isi](docs/CONTENT-RIGHTS.md) — aturan lirik, Alkitab, dan paket data.
- [Update aplikasi](docs/UPDATE.md) — cek, unduh, dan pasang versi baru dari dalam Panondang.
- [Katalog lagu](docs/KATALOG-LAGU.md) — paket BN, BE, dan KJ dari sumber lirik, diimpor sekali lalu offline.
- [Alpha 0.2.1](docs/ALPHA.md) — fitur, cara menjalankan, build Windows, dan daftar uji pilot.
- [Kontribusi](CONTRIBUTING.md) — cara ikut mengembangkan.

## Lisensi

Usulan awal lisensi kode adalah **GPLv3**, agar pengembangan turunan tetap
terbuka. Lisensi final belum dipasang pada tahap konsep ini dan perlu
diputuskan sebelum rilis publik. Nama dan logo proyek adalah identitas
terpisah dari lisensi kode.
