// Memindai public/konten/<kelas>/<kelompok>/<mata-pelajaran>/*.html lalu menulis
// lib/materi-data.ts. Jalan otomatis lewat npm "predev" / "prebuild".
//
// Tingkat folder dibaca lentur:
//   kelas-5/semester-ganjil/matematika/soal.html  -> kelas + kelompok + mapel
//   kelas-5/matematika/soal.html                  -> kelas + mapel
//   matematika/soal.html                          -> mapel saja
import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const KONTEN_DIR = path.join(ROOT, "public", "konten");
const OUT_FILE = path.join(ROOT, "lib", "materi-data.ts");
const OVERRIDES_FILE = path.join(ROOT, "konten.meta.json");

const ENTITIES = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&ndash;": "-",
  "&mdash;": "—",
  "&hellip;": "…",
};

function decode(input) {
  return input
    .replace(/&[a-z#0-9]+;/gi, (m) => ENTITIES[m.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function stripTags(html) {
  return decode(html.replace(/<[^>]*>/g, " "));
}

function pick(html, regex) {
  const m = html.match(regex);
  return m ? stripTags(m[1]) : "";
}

function judul(html, file) {
  const t = pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  if (t) return t;
  const h1 = pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) return h1;
  return file.replace(/\.html?$/i, "").replace(/[-_]+/g, " ");
}

function deskripsi(html) {
  const meta = html.match(
    /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i,
  );
  if (meta) return decode(meta[1]);
  const sub = pick(
    html,
    /<p[^>]*class=["'][^"']*(?:sub|lead|desc)[^"']*["'][^>]*>([\s\S]*?)<\/p>/i,
  );
  if (sub && sub.length > 15) return potong(sub);
  const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) =>
    stripTags(m[1]),
  );
  const kandidat = paras.find((p) => p.length > 40);
  return kandidat ? potong(kandidat) : "";
}

function potong(teks, max = 170) {
  if (teks.length <= max) return teks;
  return teks.slice(0, max).replace(/[\s,;.]+\S*$/, "") + "…";
}

function kategori(file, title) {
  const s = `${file} ${title}`.toLowerCase();
  if (/simulasi|try\s*out|tryout/.test(s)) return "Simulasi Ujian";
  if (/pembahasan/.test(s)) return "Pembahasan Soal";
  if (/persiapan[\s_-]*ujian|kisi[\s_-]*kisi|kisi2/.test(s)) return "Persiapan Ujian";
  if (/kuis|quiz|latihan|soal|challenge|\bpas\b|ujian/.test(s)) return "Latihan Soal";
  return "Materi Belajar";
}

// Ambil tanggal dari nama file: 01-11-2026 / 2026-11-01
function tanggalDariNama(file) {
  let m = file.match(/(\d{2})-(\d{2})-(\d{4})(?!\d)/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  m = file.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return "";
}

// Hitung soal dari pola data kuis yang dipakai file materi.
function hitungSoal(html) {
  const kandidat = [
    (html.match(/^[ \t]*(?:question|pertanyaan)\s*:/gim) || []).length,
    (html.match(/^[ \t]*(?:options|opsi|pilihan)\s*:/gim) || []).length,
    (html.match(/\bq\s*:\s*["'`]/gi) || []).length,
    (html.match(/\bsoal\s*\d+/gi) || []).length,
    (html.match(/data-soal/gi) || []).length,
  ];
  return Math.max(...kandidat, 0);
}

// Nama folder yang tidak enak dibaca kalau cuma dikapitalkan otomatis.
const LABEL_KHUSUS = {
  ipa: "IPA",
  ips: "IPS",
  pkn: "PKn",
  ppkn: "PPKn",
  ski: "SKI",
  tik: "TIK",
  pai: "PAI",
  "alquran-hadits": "Al-Qur'an Hadits",
  "alquran-hadis": "Al-Qur'an Hadis",
  "quran-hadits": "Qur'an Hadits",
  osn: "OSN",
  ksgi: "KSGI",
  iob: "IOB",
};

function judulFolder(folder) {
  if (!folder) return "";
  const kunci = folder.toLowerCase();
  if (LABEL_KHUSUS[kunci]) return LABEL_KHUSUS[kunci];
  return folder
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function apakahKelas(folder) {
  return /^kelas[-_ ]?\d+[a-z]?$/i.test(folder);
}

function labelKelas(folder) {
  const m = folder.match(/^kelas[-_ ]?(\d+)([a-z]?)$/i);
  return m ? `Kelas ${m[1]}${m[2] ? m[2].toUpperCase() : ""}` : judulFolder(folder);
}

function nomorKelas(folder) {
  const m = folder.match(/(\d+)/);
  return m ? Number(m[1]) : 99;
}

function escapeRe(teks) {
  return teks.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Buang keterangan kelas & kelompok dari judul, karena di web keduanya sudah
// tampil sebagai label sendiri. "Persiapan Ujian Semester Ganjil — IPA Kelas 5"
// jadi "Persiapan Ujian — IPA".
function rapikanJudul(title, kelasLabel, programLabel) {
  let t = title;
  const nomor = kelasLabel ? (kelasLabel.match(/(\d+)/) ?? [])[1] : "";
  if (nomor) {
    t = t
      .replace(new RegExp(`\\(\\s*kelas\\s*${nomor}\\s*\\)`, "gi"), " ")
      .replace(new RegExp(`\\bkelas\\s*${nomor}\\b(?!\\s*(?:&|dan|,|-|\\d))`, "gi"), " ");
  }
  if (programLabel) {
    t = t.replace(new RegExp(`\\b${escapeRe(programLabel)}\\b`, "gi"), " ");
  }
  t = t
    .replace(/\s+/g, " ")
    .replace(/\(\s*\)/g, " ")
    .replace(/\s*([—–|·])\s*(?=[—–|·])/g, " ")
    .replace(/^[\s—–:·|]+/, "")
    .replace(/[\s—–:·|,]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  return t.length >= 6 ? t : title.trim();
}

function keSlug(stem) {
  return stem
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "");
}

// Semua file .html di dalam folder, berapa pun dalamnya.
async function daftarFile(dir, prefix = "") {
  const hasil = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      hasil.push(...(await daftarFile(path.join(dir, entry.name), rel)));
    } else if (/\.html?$/i.test(entry.name)) {
      hasil.push(rel);
    }
  }
  return hasil;
}

// Pecah folder jadi kelas / kelompok / mata pelajaran.
function bagiFolder(segmen) {
  let kelas = "";
  let sisa = segmen;
  if (sisa.length && apakahKelas(sisa[0])) {
    kelas = sisa[0];
    sisa = sisa.slice(1);
  }
  const mapel = sisa.length ? sisa[sisa.length - 1] : "";
  const program = sisa.length >= 2 ? sisa[sisa.length - 2] : "";
  return { kelas, program, mapel };
}

async function main() {
  if (!existsSync(KONTEN_DIR)) {
    await mkdir(KONTEN_DIR, { recursive: true });
  }

  let overrides = {};
  if (existsSync(OVERRIDES_FILE)) {
    try {
      overrides = JSON.parse(await readFile(OVERRIDES_FILE, "utf8"));
    } catch (err) {
      console.warn("[manifest] konten.meta.json diabaikan:", err.message);
    }
  }
  const metaKelas = overrides._kelas ?? {};
  const metaProgram = overrides._program ?? {};
  const metaMapel = overrides._mapel ?? {};

  const relatif = await daftarFile(KONTEN_DIR);
  const pakaiSlug = new Set();
  const items = [];
  const tanpaTanggal = [];

  for (const rel of relatif.sort()) {
    const full = path.join(KONTEN_DIR, rel);
    const [html, info] = await Promise.all([readFile(full, "utf8"), stat(full)]);

    const segmen = rel.split("/");
    const file = segmen.pop();
    const { kelas: kelasSlug, program: programSlug, mapel: mapelSlug } =
      bagiFolder(segmen);
    const subjectSlug = mapelSlug || "umum";

    const stem = file.replace(/\.html?$/i, "");
    let slug = keSlug(stem);
    if (pakaiSlug.has(slug)) slug = keSlug(`${subjectSlug}-${stem}`);
    if (pakaiSlug.has(slug)) slug = keSlug(`${kelasSlug}-${subjectSlug}-${stem}`);
    pakaiSlug.add(slug);

    const o = overrides[slug] ?? overrides[stem] ?? overrides[file] ?? {};

    const kelas = o.kelas ?? metaKelas[kelasSlug]?.name ?? (kelasSlug ? labelKelas(kelasSlug) : "");
    const program =
      o.program ?? metaProgram[programSlug]?.name ?? (programSlug ? judulFolder(programSlug) : "");
    const subject =
      o.subject ?? metaMapel[subjectSlug]?.name ?? (mapelSlug ? judulFolder(mapelSlug) : "Umum");

    const judulAsli = judul(html, file);
    const dariNama = tanggalDariNama(file);
    if (!o.date && !dariNama) tanpaTanggal.push(rel);

    items.push({
      slug,
      path: rel,
      kelas,
      kelasSlug,
      kelasOrder: kelasSlug ? nomorKelas(kelasSlug) : 99,
      program,
      programSlug,
      subject,
      subjectSlug,
      title: o.title ?? rapikanJudul(judulAsli, kelas, program),
      description: o.description ?? deskripsi(html),
      category: o.category ?? kategori(file, judulAsli),
      date: o.date ?? dariNama ?? "",
      updatedAt: info.mtime.toISOString(),
      sizeKb: Math.round(info.size / 1024),
      questions: o.questions ?? hitungSoal(html),
    });
  }

  // Tanggal selalu terisi: kalau tidak ada di meta/nama file, pakai mtime.
  for (const item of items) {
    if (!item.date) item.date = item.updatedAt.slice(0, 10);
  }

  // Terbaru di atas.
  items.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return a.title.localeCompare(b.title, "id");
  });

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  const body = `// File ini dibuat otomatis oleh scripts/build-manifest.mjs — jangan diedit manual.
// Tambah materi: taruh file .html di public/konten/<kelas>/<kelompok>/<mata-pelajaran>/
// lalu jalankan \`npm run manifest\`.
import type { Materi } from "./types";

export const materiList: Materi[] = ${JSON.stringify(items, null, 2)};
`;
  await writeFile(OUT_FILE, body, "utf8");

  const ringkas = new Map();
  for (const i of items) {
    const kunci = [i.kelas, i.program, i.subject].filter(Boolean).join(" / ");
    ringkas.set(kunci, (ringkas.get(kunci) ?? 0) + 1);
  }
  console.log(`[manifest] ${items.length} materi ditulis ke lib/materi-data.ts`);
  for (const [kunci, n] of [...ringkas].sort()) {
    console.log(`           ${kunci}: ${n}`);
  }
  if (tanpaTanggal.length) {
    console.warn(
      `[manifest] ${tanpaTanggal.length} materi belum punya tanggal pasti, sementara memakai\n` +
        `           tanggal file (bisa bergeser saat deploy). Set "date" di konten.meta.json:\n` +
        tanpaTanggal.map((r) => `           - ${r}`).join("\n"),
    );
  }
}

main().catch((err) => {
  console.error("[manifest] gagal:", err);
  process.exit(1);
});
