# Panondang Alpha 0.1

Alpha pertama untuk menguji alur operator dan output proyektor. Belum untuk
diandalkan sendirian pada ibadah Minggu; software lama tetap menjadi cadangan
selama masa pilot.

## Yang sudah ada

- Jendela operator dan jendela output terpisah.
- Urutan ibadah, pencarian item, tambah/hapus item, dan ubah urutan.
- Slide/bait per item, tambah/hapus slide, dan editor isi.
- Preview, live, layar hitam, logo gereja, sebelumnya, dan berikutnya.
- Shortcut keyboard untuk operator dan clicker.
- Tema warna dan ukuran huruf.
- Penyimpanan lokal otomatis di PC gereja.
- Backup dan impor state dalam berkas JSON.
- Katalog lagu BN, BE, dan KJ: impor paket sekali, cari nomor/judul offline, pilih bait/refrain, lalu tambahkan ke urutan.
- Inti Rust terpisah untuk model schedule, navigasi, validasi, dan override lokal.

## Yang belum ada

- Database SQLite final dan paket katalog online.
- Lirik dan Alkitab bawaan di installer; katalog lagu saat ini diimpor sebagai paket lokal.
- Gambar/video background dan slide media.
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
- [ ] Preview tidak mengubah live sebelum tombol **TAMPILKAN** ditekan.
- [ ] Klik dua kali slide langsung menampilkannya.
- [ ] Spasi, panah, Enter, B, dan L bekerja.
- [ ] Edit lagu/slide tetap ada setelah aplikasi ditutup dan dibuka lagi.
- [ ] Backup dapat diimpor kembali.
- [ ] Huruf terbaca dari bangku paling belakang.
- [ ] Operator pemula dapat menjalankan urutan tanpa dibantu.
