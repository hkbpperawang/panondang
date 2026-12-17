# Website Panondang — Catatan Deployment

Halaman landing Panondang adalah satu berkas statis mandiri:
[`docs/index.html`](../docs/index.html) (CSS/JS inline, tanpa gambar, font,
atau skrip eksternal). Karena halaman ini jarang berubah, rencananya
dihosting di **GitHub Pages** dari repository utama.

> Status: berkasnya sudah dibuat, tetapi **belum live**. GitHub Pages belum
> diaktifkan dan belum ada pemetaan domain yang dipasang.

## 1. Aktifkan GitHub Pages (sekali saja)

1. Buka repository `hkbpperawang/panondang` di GitHub.
2. Masuk ke **Settings > Pages**.
3. Pada **Build and deployment**, pilih **Deploy from a branch**.
4. Pilih branch **`main`** dan folder **`/docs`**, lalu **Save**.
5. Tunggu beberapa menit sampai GitHub selesai menerbitkan.

Hasilnya halaman dapat dibuka di:

```text
https://hkbpperawang.github.io/panondang/
```

Setiap perubahan `docs/index.html` yang masuk ke branch `main` akan
otomatis diterbitkan ulang oleh GitHub Pages.

Catatan: folder `/docs` juga berisi dokumen proyek (`.md`). Berkas-berkas
itu ikut terbit sebagai halaman statis, tetapi tidak ditautkan dari landing
page. Bila kelak ingin bersih, halaman bisa dipindah ke repository khusus
atau memakai GitHub Actions untuk menerbitkan hanya berkas website.

## 2. Memetakan ke domain utama gereja

Ada dua pilihan untuk alamat resmi. Pilih salah satu.

### Pilihan A — `hkbpperawang.org/panondang` via Cloudflare Redirect Rule

Cocok bila alamat yang diumumkan ingin berada di bawah domain utama.

1. Di dashboard Cloudflare zona `hkbpperawang.org`, buka
   **Rules > Redirect Rules > Create rule**.
2. Kondisi: **URI Path equals** `/panondang`
   (tambahkan juga `/panondang/` bila ingin keduanya bekerja).
3. Aksi: **Static redirect** ke
   `https://hkbpperawang.github.io/panondang/`
   dengan status **301** (permanen) atau **302** (sementara, lebih aman
   selama masa percobaan).
4. Simpan dan uji dari browser.

Kelebihan: tidak perlu DNS baru, langsung memakai hosting Pages.
Kekurangan: pengunjung akhirnya melihat alamat `github.io` di bilah
alamat setelah dialihkan.

Alternatif yang menyembunyikan alamat tujuan adalah rewrite/proxy di
Cloudflare (misalnya lewat Worker), tetapi itu menambah komponen yang
harus dirawat; redirect sederhana lebih disarankan untuk halaman yang
jarang berubah.

### Pilihan B — subdomain `panondang.hkbpperawang.org` sebagai custom domain Pages

Cocok bila Panondang ingin punya alamat sendiri yang tetap.

1. Di Cloudflare DNS zona `hkbpperawang.org`, tambahkan record:
   - **Type:** `CNAME`
   - **Name:** `panondang`
   - **Target:** `hkbpperawang.github.io`
   - **Proxy status:** DNS only (awan abu-abu) saat pertama kali, agar
     GitHub dapat menerbitkan sertifikat HTTPS-nya.
2. Di GitHub, buka **Settings > Pages > Custom domain**, isi
   `panondang.hkbpperawang.org`, lalu **Save**. GitHub akan menambahkan
   berkas `CNAME` ke folder `/docs` di branch `main`.
3. Tunggu pemeriksaan DNS selesai, lalu aktifkan **Enforce HTTPS**.
4. Bila diinginkan, tambahkan juga Redirect Rule dari
   `hkbpperawang.org/panondang` ke `https://panondang.hkbpperawang.org/`
   agar kedua alamat bekerja.

Kelebihan: alamat tetap di domain gereja dan HTTPS ditangani GitHub.
Kekurangan: perlu satu record DNS dan berkas `CNAME` di repository.

## 3. Memperbarui halaman

1. Edit `docs/index.html` (satu berkas, semua inline).
2. Periksa tidak ada lirik lagu atau teks Alkitab asli — gunakan teks
   penampung saja sampai izin distribusi isi jelas.
3. Commit dan push ke `main`; GitHub Pages menerbitkan ulang otomatis.

Tombol unduh pada halaman menunjuk ke
`https://github.com/hkbpperawang/panondang/releases/latest`, jadi halaman
tidak perlu diubah setiap ada rilis baru.
