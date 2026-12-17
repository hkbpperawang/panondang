# Katalog Lagu Panondang

Fokus awal katalog adalah tiga kidung:

- **BN** — Buku Nyanyian HKBP
- **BE** — Buku Ende
- **KJ** — Kidung Jemaat

Sumber awalnya adalah repo `hkbpperawang/nyanyian-source`, dengan struktur:

```text
nyanyian-source/
  bn/1.json
  be/1.json
  kj/1.json
```

Pada pemeriksaan 17 Desember 2026, folder tersebut berisi 874 berkas BN,
871 berkas BE, dan 502 berkas KJ.

## Mengapa tidak mengambil dari web setiap kali?

Web lagu yang mengambil daftar dan isi lagu melalui GitHub API pada saat
halaman dibuka harus menunggu banyak permintaan jaringan. Panondang memakai
cara local-first:

1. Sumber lirik diubah sekali menjadi satu paket katalog JSON.
2. Paket diimpor sekali ke PC gereja.
3. Panondang menyimpan katalog secara lokal.
4. Pencarian nomor/judul dan penambahan bait ke schedule bekerja offline.

## Membuat paket katalog

Dari checkout `nyanyian-source`:

```bash
python scripts/build-lyric-pack.py ../nyanyian-source \
  --output panondang-katalog-lagu.json
```

Skrip membersihkan tag HTML kecil seperti `<u>...</u>`, mempertahankan urutan
bait dan refrain, dan mengurutkan nomor lagu secara alami, termasuk nomor
seperti `95B`.

## Mengimpor ke Panondang

1. Buka Panondang.
2. Klik **Katalog Lagu**.
3. Klik **Impor Paket Katalog**.
4. Pilih `panondang-katalog-lagu.json`.
5. Cari berdasarkan kidung, nomor, atau judul.
6. Pilih bait/refrain yang dinyanyikan.
7. Klik **Tambahkan bait terpilih ke urutan ibadah**.

Lagu yang ditambahkan menjadi item schedule biasa. Gereja dapat menyunting
slide-nya secara lokal tanpa mengubah katalog aslinya.

## Hak atas isi

Paket katalog tidak dibundel ke installer publik sebelum izin distribusi
liriknya jelas. Untuk pilot, paket dibuat dari sumber milik gereja dan
diimpor ke PC gereja sendiri. Koleksi lain dapat ditambahkan sebagai paket
pilihan tanpa mengunci Panondang pada satu denominasi.
