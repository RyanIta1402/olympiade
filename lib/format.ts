const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const BULAN_PENDEK = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function pecah(iso: string) {
  return iso.slice(0, 10).match(/^(\d{4})-(\d{2})-(\d{2})$/);
}

/** "2026-11-14" -> "14 November 2026" (tanpa Intl, supaya server & client selalu sama). */
export function tanggalPanjang(iso: string): string {
  const m = pecah(iso);
  if (!m) return "";
  return `${Number(m[3])} ${BULAN[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}

/** "2026-11-14" -> "14 Nov 2026". Dipakai di kartu materi. */
export function tanggalPendek(iso: string): string {
  const m = pecah(iso);
  if (!m) return "";
  return `${Number(m[3])} ${BULAN_PENDEK[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}

/** "2026-11-14" -> "November 2026". Dipakai sebagai label tab. */
export function bulanTahun(iso: string): string {
  const m = iso.slice(0, 7).match(/^(\d{4})-(\d{2})$/);
  if (!m) return "Tanpa tanggal";
  return `${BULAN[Number(m[2]) - 1] ?? ""} ${m[1]}`;
}

/** Kunci pengelompokan tab: "2026-11". */
export function kunciBulan(item: { date: string; updatedAt: string }): string {
  return (item.date || item.updatedAt).slice(0, 7);
}

export type Tone = {
  icon: string;
  tone: string;
  toneBg: string;
};

function warna(nama: string): Omit<Tone, "icon"> {
  return { tone: `var(--tone-${nama})`, toneBg: `var(--tone-${nama}-bg)` };
}

/* ---------- Kategori materi ---------- */

const KATEGORI: Record<string, Tone> = {
  "Materi Belajar": { icon: "📘", ...warna("indigo") },
  "Latihan Soal": { icon: "✏️", ...warna("emerald") },
  "Persiapan Ujian": { icon: "🎯", ...warna("sky") },
  "Simulasi Ujian": { icon: "⏱️", ...warna("rose") },
  "Pembahasan Soal": { icon: "🧩", ...warna("amber") },
};

const KATEGORI_DEFAULT: Tone = { icon: "📄", ...warna("indigo") };

export function gayaKategori(category: string): Tone {
  return KATEGORI[category] ?? KATEGORI_DEFAULT;
}

/* ---------- Mata pelajaran (nama folder paling dalam) ---------- */

const MAPEL: Record<string, Tone> = {
  matematika: { icon: "🔢", ...warna("indigo") },
  "bahasa-inggris": { icon: "🔤", ...warna("rose") },
  "bahasa-indonesia": { icon: "📖", ...warna("amber") },
  ipa: { icon: "🔬", ...warna("emerald") },
  ips: { icon: "🌏", ...warna("teal") },
  pkn: { icon: "🇮🇩", ...warna("sky") },
  ppkn: { icon: "🇮🇩", ...warna("sky") },
  ski: { icon: "🏛️", ...warna("orange") },
  fiqih: { icon: "⚖️", ...warna("teal") },
  "akidah-akhlak": { icon: "🤲", ...warna("violet") },
  "alquran-hadits": { icon: "🕌", ...warna("cyan") },
  "alquran-hadis": { icon: "🕌", ...warna("cyan") },
  "bahasa-arab": { icon: "🕋", ...warna("teal") },
  coding: { icon: "💻", ...warna("violet") },
  informatika: { icon: "💻", ...warna("violet") },
};

const MAPEL_DEFAULT: Tone = { icon: "📚", ...warna("indigo") };

export function gayaMapel(subjectSlug: string): Tone {
  return MAPEL[subjectSlug] ?? MAPEL_DEFAULT;
}

/* ---------- Kelompok materi (nama folder tengah) ---------- */

const PROGRAM: Record<string, Tone> = {
  olimpiade: { icon: "🏅", ...warna("violet") },
  "semester-ganjil": { icon: "📗", ...warna("emerald") },
  "semester-genap": { icon: "📘", ...warna("sky") },
  ujian: { icon: "📝", ...warna("rose") },
  "latihan-harian": { icon: "🗓️", ...warna("amber") },
};

const PROGRAM_DEFAULT: Tone = { icon: "📂", ...warna("indigo") };

export function gayaProgram(programSlug: string): Tone {
  return PROGRAM[programSlug] ?? PROGRAM_DEFAULT;
}

/** Alamat file materi di dalam public/konten. */
export function alamatKonten(relPath: string): string {
  return `/konten/${relPath.split("/").map(encodeURIComponent).join("/")}`;
}
