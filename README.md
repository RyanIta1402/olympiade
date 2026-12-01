# Ruang Belajar Olimpiade

Portal Next.js untuk mengumpulkan materi HTML interaktif persiapan olimpiade dan ujian
sekolah dalam satu daftar yang rapi: pilih **mata pelajaran**, lalu saring lagi lewat tab
bulan, pencarian, dan kategori.

Produksi: **https://www.rafa-olimpiade.my.id**
(alamat lama `rafa-olimpiade.vercel.app` tetap hidup, dan `rafa-olimpiade.my.id` tanpa www
otomatis dialihkan ke alamat utama)

## Struktur

```
app/
  page.tsx                   halaman depan: logo + daftar materi
  materi/[slug]/page.tsx     pembuka materi (iframe + tombol kembali)
  not-found.tsx              halaman 404
  layout.tsx                 metadata, font, preview share
  globals.css                seluruh styling (tema terang & gelap)
  icon.png                   favicon
  opengraph-image.png        gambar preview saat link dibagikan
components/
  MateriBrowser.tsx          pemilih mapel, tab bulan, pencarian, filter kategori
lib/
  types.ts                   tipe data materi
  format.ts                  format tanggal, label bulan, warna kategori & mapel
  materi-data.ts             DIBUAT OTOMATIS, jangan diedit, tidak masuk git
public/
  konten/<mata-pelajaran>/*.html   file materi aslinya
  mark-olimpiade.png               simbol logo (lingkaran)
design/
  logo-mark.svg              sumber logo, diedit di sini lalu `npm run logo`
konten.meta.json             nama mapel + judul/deskripsi/kategori/tanggal custom
scripts/
  build-manifest.mjs         pemindai folder konten
  build-logo.mjs             render logo jadi favicon, mark, dan gambar preview
vercel.json                  memaksa Vercel membangun sebagai Next.js
```

## Mata pelajaran = nama folder

Setiap subfolder di dalam `public/konten/` menjadi satu mata pelajaran di tombol pemilih
halaman depan:

```
public/konten/
  matematika/        → tombol "Matematika"  🔢
  bahasa-inggris/    → tombol "Bahasa Inggris"  🔤
```

Nama folder ditulis huruf kecil dengan tanda hubung, lalu ditampilkan dengan huruf kapital
otomatis (`bahasa-inggris` → "Bahasa Inggris"). Mau nama tampilan yang lain, atur di bagian
`_mapel` pada `konten.meta.json`:

```json
"_mapel": {
  "ipa": { "name": "IPA" }
}
```

Mapel yang sudah punya ikon dan warna sendiri: `matematika` 🔢, `bahasa-inggris` 🔤,
`bahasa-indonesia` 📖, `ipa` 🔬, `ips` 🌏, `coding` 💻 (`informatika` juga). Folder lain
memakai ikon 📚. Untuk menambah ikon baru, edit `MAPEL` di `lib/format.ts`.

File yang ditaruh langsung di `public/konten/` tanpa subfolder tetap tampil, dikelompokkan
sebagai "Umum".

## Menambah materi baru

1. Simpan file `.html` ke folder mata pelajarannya, misalnya
   `public/konten/matematika/latihan-pecahan.html`.

   Nama file jadi alamat halamannya — contoh di atas terbuka di `/materi/latihan-pecahan`.
   Pakai huruf kecil dan tanda hubung, hindari spasi dan garis bawah. Kalau ada dua file
   bernama sama di mapel berbeda, nama mapel otomatis ditambahkan di depan alamatnya.

   Kalau nama file memuat tanggal berformat `dd-mm-yyyy` (misalnya
   `simulasi-iob-kelas-5-14-11-2026.html`), tanggal itu dipakai untuk menentukan tab bulan.
   Kalau tidak ada, dipakai waktu file terakhir diubah — bisa bergeser sendiri, jadi lebih
   aman diset manual.

2. Judul diambil otomatis dari tag `<title>`, deskripsi dari meta description atau paragraf
   pertama, kategori ditebak dari nama file dan judul. Untuk mengaturnya sendiri, tambahkan
   entri di `konten.meta.json` dengan kunci berupa nama file tanpa `.html`:

   ```json
   "latihan-pecahan": {
     "title": "Latihan Pecahan Senilai",
     "description": "20 soal untuk melatih penyederhanaan dan perbandingan pecahan.",
     "category": "Latihan Soal",
     "date": "2026-12-01",
     "questions": 20
   }
   ```

   Isi `"questions": 0` kalau penghitung soal otomatis salah membaca dan kamu ingin
   badge jumlah soal disembunyikan.

   Kategori yang punya ikon dan warna sendiri:

   | Kategori          | Ikon | Warna  |
   | ----------------- | ---- | ------ |
   | `Materi Belajar`  | 📘   | indigo |
   | `Latihan Soal`    | ✏️   | hijau  |
   | `Simulasi Ujian`  | ⏱️   | merah  |
   | `Pembahasan Soal` | 🧩   | amber  |

3. Commit dan push. Daftar, tombol mapel, tab bulan, dan angka statistik diperbarui
   otomatis saat build.

Menghapus materi caranya sama: hapus filenya, lalu hapus juga entrinya di
`konten.meta.json` kalau ada.

## Menjalankan di komputer

```
npm install
npm run dev
```

Buka http://localhost:3000. Perintah `npm run manifest` memindai ulang folder konten tanpa
menjalankan server — berguna setelah menambah file baru.

## Deploy ke Vercel

Project ini tersambung ke repo GitHub `RyanIta1402/olympiade`, jadi setiap push ke `main`
otomatis memicu deployment.

`vercel.json` sudah mengunci `framework: nextjs`, jadi setelan Framework Preset di dashboard
tidak perlu diubah lagi. Manifest materi dibangkitkan ulang tiap build lewat script
`prebuild`.

Catatan: commit harus dibuat dengan email yang terhubung ke akun GitHub pemilik project
Vercel. Commit dari email lain akan ditolak Vercel dengan status **Blocked**.

## Domain

Domain `rafa-olimpiade.my.id` dibeli di Hostinger, DNS-nya tetap dikelola di sana (bukan
dipindah ke nameserver Vercel), dan diarahkan ke Vercel lewat dua record:

| Type  | Name  | Points to                        |
| ----- | ----- | -------------------------------- |
| A     | `@`   | `76.76.21.21` (IP Vercel)        |
| CNAME | `www` | `rafa-olimpiade.my.id`           |

Alamat utama di Vercel diset ke `www.rafa-olimpiade.my.id`, jadi versi tanpa www otomatis
dialihkan ke sana dengan redirect permanen (308). Sertifikat SSL diterbitkan dan
diperpanjang sendiri oleh Vercel.

Mengganti atau menambah domain: Vercel → project → menu **Domains** di sidebar kiri
(bukan di dalam Settings), lalu **Add**. Nilai DNS yang harus diisi di Hostinger selalu
ditampilkan Vercel di halaman itu. Pengaturan DNS di Hostinger ada di hPanel → Domains →
DNS / Nameservers → tab DNS Records.

Cara cepat memastikan domainnya sudah benar:

```
nslookup -type=A rafa-olimpiade.my.id 8.8.8.8
```

Hasilnya harus `76.76.21.21`. Kalau masih menunjuk IP lain (misalnya `2.57.91.91`, halaman
parkir Hostinger), berarti record lamanya belum dihapus.

## Logo

Sumber logo ada di `design/logo-mark.svg` — lingkaran gelap berisi kilau di tengah, dua
orbit, dan empat simbol mata pelajaran (π matematika, A bahasa, atom IPA, `<>` coding).
Dibuat netral supaya cocok untuk semua pelajaran, bukan matematika saja.

Setelah mengedit SVG-nya, render ulang semua turunannya:

```
npm run logo
```

Perintah itu menulis tiga file sekaligus:

| File                       | Ukuran   | Dipakai untuk                      |
| -------------------------- | -------- | ---------------------------------- |
| `public/mark-olimpiade.png` | 400×400  | logo di halaman depan & bar materi |
| `app/icon.png`              | 256×256  | favicon                            |
| `app/opengraph-image.png`   | 1200×630 | preview saat link dibagikan        |

Teks pada gambar preview (judul dan daftar mata pelajaran) diatur di bagian atas
`scripts/build-logo.mjs`.
