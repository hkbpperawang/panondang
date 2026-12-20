# Kebijakan Keamanan Panondang

Panondang adalah software proyektor ibadah gratis dan offline untuk gereja
Kristen lintas denominasi. Keamanan operator dan data gereja adalah bagian
dari pelayanan ini: aplikasi tidak mewajibkan akun, tidak mengumpulkan data
jemaat ke server proyek, dan update hanya dipasang setelah tanda tangannya
terverifikasi.

## Melaporkan kerentanan

Jangan membuka issue publik untuk kerentanan keamanan. Laporkan secara
privat melalui **GitHub Private Vulnerability Reporting** pada repository
ini (tab **Security → Report a vulnerability**), bila fitur itu aktif. Bila
belum aktif, hubungi pengelola repository secara pribadi dan jangan sertakan
detail eksploitasi di ruang publik.

Sertakan sebisa mungkin:

- versi Panondang dan versi Windows;
- langkah reproduksi yang aman (tanpa data gereja asli);
- dampak yang mungkin terjadi;
- berkas contoh yang sudah disanitasi, bila relevan.

Kami berusaha membalas laporan awal dalam **7 hari**. Panondang dikelola
sukarelawan, jadi perbaikan dirilis secepat yang wajar setelah masalah
terkonfirmasi, dan pelapor akan disebut dalam catatan rilis bila berkenan.

## Versi yang didukung

Panondang masih **alpha/pilot**. Hanya versi alpha terbaru yang didukung
perbaikan keamanan. Versi lama tidak menerima tambalan; gereja disarankan
memperbarui lewat tombol **Cek Update** setelah rilis bertanda tangan
tersedia, atau memasang installer resmi terbaru dari halaman Releases
repository utama.

## Hal yang bukan kerentanan

- Peringatan Windows SmartScreen pada installer alpha yang belum bertanda
  tangan digital (sudah dicatat sebagai pekerjaan terbuka).
- Operator yang sengaja membuka berkas dari sumber tidak dikenal di luar
  Panondang.
- Isi lirik/ayat yang diimpor gereja sendiri; hak distribusi isi adalah
  tanggung jawab pengimpor (lihat `docs/CONTENT-RIGHTS.md`).

---

## English summary

Panondang is free, offline worship-projection software. Please report
security vulnerabilities privately via GitHub Private Vulnerability
Reporting on this repository (Security tab), not via public issues. We aim
to acknowledge reports within 7 days. Panondang is still alpha/pilot
software; only the latest alpha receives security fixes. Updates are
signature-verified before installation, and church data stays local.
