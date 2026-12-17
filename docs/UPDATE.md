# Update Panondang dari Dalam Aplikasi

Sejak Alpha 0.2.1, Panondang mempunyai tombol **Cek Update** di operator.

Alurnya untuk gereja:

1. Klik **Cek Update**.
2. Bila versi baru tersedia, Panondang meminta persetujuan.
3. Aplikasi mengunduh update, memverifikasi tanda tangannya, memasangnya,
   lalu restart.
4. Data schedule, database, katalog, dan media lokal tetap di PC gereja.

Operator tidak perlu mengunduh installer manual untuk versi berikutnya,
setelah versi pertama yang mempunyai updater terpasang.

## Jalur rilis

Updater membaca manifest publik:

```text
https://github.com/hkbpperawang/panondang-releases/releases/latest/download/latest.json
```

Repository rilis itu khusus berisi installer dan `latest.json`; source code
dapat tetap private selama masa alpha. Setiap rilis update wajib ditandatangani
dengan kunci privat updater Panondang. Kunci publiknya tertanam di aplikasi,
sehingga update yang tidak ditandatangani kunci yang benar akan ditolak.

Kunci privat tidak boleh masuk repository. Kunci itu harus dibackup aman oleh
pemilik proyek; bila hilang, instalasi lama tidak dapat menerima update lagi
dan gereja harus memasang installer baru secara manual.

## Isi latest.json

```json
{
  "version": "0.2.2",
  "notes": "Catatan rilis",
  "pub_date": "2026-12-17T00:00:00Z",
  "platforms": {
    "windows-x86_64": {
      "signature": "isi berkas .sig installer",
      "url": "https://github.com/hkbpperawang/panondang-releases/releases/download/v0.2.2/Panondang_0.2.2_x64-setup.exe"
    }
  }
}
```

Build rilis harus mengaktifkan artefak updater dan menyediakan
`TAURI_SIGNING_PRIVATE_KEY` melalui secret CI, bukan berkas di repository.
