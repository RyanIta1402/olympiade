# Ruang Belajar Olimpiade

Portal Next.js untuk mengumpulkan materi HTML interaktif persiapan olimpiade dan ujian
sekolah dalam satu daftar yang rapi: pilih **kelas**, **kelompok materi**, lalu **mata
pelajaran**, dan saring lagi lewat pencarian, jenis materi, dan bulan.

Produksi: **https://www.rafa-olimpiade.my.id**
(alamat lama `rafa-olimpiade.vercel.app` tetap hidup, dan `rafa-olimpiade.my.id` tanpa www
otomatis dialihkan ke alamat utama)

## Struktur

```
app/
  page.tsx                   halaman depan: logo + daftar materi
  materi/[slug]/page.tsx     pembuka materi (iframe + jalur kelas/kelompok/mapel)
  not-found.tsx              halaman 404
  layout.tsx                 metadata, font, preview share, tema tersimpan
  globals.css                seluruh styling (tema terang & gelap)
  icon.png                   favicon
  opengraph-image.png        gambar preview saat link dibagikan
components/
  MateriBrowser.tsx          pemilih kelas, kelompok, mapel, pencarian, jenis, bulan
  ThemeToggle.tsx            tombol tampilan terang / gelap / ikut perangkat
lib/
  types.ts                   tipe data materi
  format.ts                  format tanggal, warna & ikon kelas, kelompok, mapel, jenis
  materi-data.ts             DIBUAT OTOMATIS, jangan diedit, tidak masuk git
public/
  konten/<kelas>/<kelompok>/<mata-pelajaran>/*.html   file materi aslinya
  mark-olimpiade.png                                  simbol logo (lingkaran)
design/
  logo-mark.svg              sumber logo, diedit di sini lalu `npm run logo`
konten.meta.json             nama kelas/kelompok/mapel + judul/deskripsi/tanggal custom
scripts/
  build-manifest.mjs         pemindai folder konten
  build-logo.mjs             render logo jadi favicon, mark, dan gambar preview
vercel.json                  memaksa Vercel membangun sebagai Next.js
```

## Folder = kelas, kelompok, dan mata pelajaran

Susunan folder di dalam `public/konten/` langsung jadi susunan tombol di halaman depan:

```
public/konten/
  kelas-5/
    olimpiade/
      matematika/        → Kelas 5 · 🏅 Olimpiade · 🔢 Matematika
      bahasa-inggris/    → Kelas 5 · 🏅 Olimpiade · 🔤 Bahasa Inggris
    semester-ganjil/
      ipa/               → Kelas 5 · 📗 Semester Ganjil · 🔬 IPA
      fiqih/             → Kelas 5 · 📗 Semester Ganjil · ⚖️ Fiqih
```

- **Tingkat 1 — kelas.** Folder yang namanya `kelas-5`, `kelas-6`, dan seterusnya dibaca
  sebagai tingkat kelas. Kalau cuma ada satu kelas, tombolnya langsung terpilih.
- **Tingkat 2 — kelompok materi.** Bebas dinamai, misalnya `olimpiade`, `semester-ganjil`,
  `semester-genap`.
- **Tingkat 3 — mata pelajaran.** Jadi kartu pemilih mapel. Selama mapel belum dipilih,
  daftar materinya otomatis dipisah per mata pelajaran.

Tingkatnya boleh lebih pendek: `kelas-5/matematika/soal.html` (tanpa kelompok) atau
`matematika/soal.html` (tanpa kelas) tetap terbaca.

Nama folder ditulis huruf kecil dengan tanda hubung, lalu ditampilkan dengan huruf kapital
otomatis (`bahasa-inggris` → "Bahasa Inggris"). Mau nama tampilan yang lain, atur di
`konten.meta.json`:

```json
"_kelas":   { "kelas-5": { "name": "Kelas 5" } },
"_program": { "semester-ganjil": { "name": "Semester Ganjil" } },
"_mapel":   { "ipa": { "name": "IPA" } }
```

Mapel yang sudah punya ikon dan warna sendiri: `matematika` 🔢, `bahasa-inggris` 🔤,
`bahasa-indonesia` 📖, `ipa` 🔬, `ips` 🌏, `pkn` 🇮🇩, `ski` 🏛️, `fiqih` ⚖️,
`akidah-akhlak` 🤲, `alquran-hadits` 🕌, `bahasa-arab` 🕋, `coding` 💻 (`informatika`
juga). Folder lain memakai ikon 📚. Untuk menambah ikon baru, edit `MAPEL` di
`lib/format.ts` — kelompok materi diatur di `PROGRAM` pada file yang sama.

File yang ditaruh langsung di `public/konten/` tanpa subfolder tetap tampil, dikelompokkan
sebagai "Umum".

## Menambah materi baru

1. Simpan file `.html` ke folder kelas → kelompok → mata pelajarannya, misalnya
   `public/konten/kelas-5/semester-ganjil/matematika/latihan-pecahan.html`.

   Nama file jadi alamat halamannya — contoh di atas terbuka di `/materi/latihan-pecahan`.
   Pakai huruf kecil dan tanda hubung; garis bawah dan spasi otomatis diubah jadi tanda
   hubung di alamatnya. Kalau ada dua file bernama sama di mapel berbeda, nama mapel
   otomatis ditambahkan di depan alamatnya.

   Kalau nama file memuat tanggal berformat `dd-mm-yyyy` (misalnya
   `simulasi-iob-kelas-5-14-11-2026.html`), tanggal itu dipakai untuk urutan dan saringan
   bulan. Kalau tidak ada, sementara dipakai tanggal file — dan tanggal file ikut berubah
   setiap kali repo di-clone Vercel, jadi **set `date` sendiri di `konten.meta.json`**.
   `npm run manifest` akan menyebut file mana saja yang tanggalnya belum pasti.

2. Judul diambil otomatis dari tag `<title>`, deskripsi dari meta description atau paragraf
   pertama, kategori ditebak dari nama file dan judul. Keterangan kelas dan kelompok dibuang
   dari judul (karena sudah tampil sebagai label sendiri), jadi "Persiapan Ujian Semester
   Ganjil — IPA Kelas 5" tampil sebagai "Persiapan Ujian — IPA". Untuk mengaturnya sendiri,
   tambahkan entri di `konten.meta.json` dengan kunci berupa nama file tanpa `.html`:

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
   | `Persiapan Ujian` | 🎯   | biru   |
   | `Simulasi Ujian`  | ⏱️   | merah  |
   | `Pembahasan Soal` | 🧩   | amber  |

3. Commit dan push. Daftar, tombol kelas, kelompok, mapel, dan angka statistik diperbarui
   otomatis saat build.

Menghapus materi caranya sama: hapus filenya, lalu hapus juga entrinya di
`konten.meta.json` kalau ada.

## Tampilan terang & gelap

Secara bawaan situs ikut setelan HP atau laptop. Di pojok kanan atas ada tombol untuk
mengunci ke mode terang atau gelap; pilihan itu disimpan di browser masing-masing dan
dipasang sebelum halaman digambar, jadi tidak berkedip putih saat dibuka.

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
