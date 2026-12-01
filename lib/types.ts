export type Materi = {
  slug: string;
  /** Lokasi file relatif terhadap public/konten, misalnya
   *  "kelas-5/semester-ganjil/matematika/kpk.html". */
  path: string;
  /** Tingkat kelas, dari folder paling luar: "Kelas 5". */
  kelas: string;
  kelasSlug: string;
  /** Angka kelas untuk urutan tombol (99 kalau tidak ada). */
  kelasOrder: number;
  /** Kelompok materi, dari folder tengah: "Olimpiade", "Semester Ganjil". */
  program: string;
  programSlug: string;
  /** Mata pelajaran, dari folder paling dalam. */
  subject: string;
  subjectSlug: string;
  title: string;
  description: string;
  category: string;
  /** Selalu terisi: dari konten.meta.json, nama file, atau mtime. */
  date: string;
  updatedAt: string;
  sizeKb: number;
  questions: number;
};
