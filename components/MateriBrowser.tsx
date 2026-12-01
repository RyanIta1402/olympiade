"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Materi } from "@/lib/types";
import {
  bulanTahun,
  gayaKategori,
  gayaMapel,
  gayaProgram,
  kunciBulan,
  tanggalPendek,
} from "@/lib/format";

const SEMUA = "semua";

type Opsi = {
  key: string;
  label: string;
  count: number;
  icon: string;
  tone: string;
  toneBg: string;
};

function gayaVar(gaya: { tone: string; toneBg: string }) {
  return {
    "--tone": gaya.tone,
    "--tone-bg": gaya.toneBg,
  } as React.CSSProperties;
}

const GAYA_SEMUA = { tone: "var(--accent)", toneBg: "var(--accent-soft)" };

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" strokeLinecap="round" />
    </svg>
  );
}

function IconArrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h13" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function IconReset() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

/** Kumpulkan pilihan filter beserta jumlah materinya. */
function kumpulkan(
  items: Materi[],
  ambil: (i: Materi) => { key: string; label: string },
  gaya: (key: string) => { icon: string; tone: string; toneBg: string },
  urut?: (a: Materi) => number,
): Opsi[] {
  const peta = new Map<string, { label: string; count: number; order: number }>();
  for (const i of items) {
    const { key, label } = ambil(i);
    const prev = peta.get(key);
    peta.set(key, {
      label,
      count: (prev?.count ?? 0) + 1,
      order: prev?.order ?? (urut ? urut(i) : 0),
    });
  }
  return Array.from(peta.entries())
    .sort(
      (a, b) =>
        a[1].order - b[1].order || a[1].label.localeCompare(b[1].label, "id"),
    )
    .map(([key, v]) => ({
      key,
      label: v.label,
      count: v.count,
      ...gaya(key),
    }));
}

export default function MateriBrowser({ items }: { items: Materi[] }) {
  // Kelas -> kelompok materi -> mata pelajaran, semuanya dari nama folder
  // di dalam public/konten.
  const kelasOpsi = useMemo(
    () =>
      kumpulkan(
        items,
        (i) => ({ key: i.kelasSlug || SEMUA, label: i.kelas || "Umum" }),
        () => ({ icon: "🎓", ...GAYA_SEMUA }),
        (i) => i.kelasOrder,
      ),
    [items],
  );

  const [kelas, setKelas] = useState(
    kelasOpsi.length === 1 ? kelasOpsi[0].key : SEMUA,
  );
  const [program, setProgram] = useState(SEMUA);
  const [mapel, setMapel] = useState(SEMUA);
  const [bulan, setBulan] = useState(SEMUA);
  const [kategori, setKategori] = useState("Semua");
  const [q, setQ] = useState("");

  const dalamKelas = useMemo(
    () =>
      kelas === SEMUA
        ? items
        : items.filter((i) => (i.kelasSlug || SEMUA) === kelas),
    [items, kelas],
  );

  const programOpsi = useMemo(
    () =>
      kumpulkan(
        dalamKelas,
        (i) => ({ key: i.programSlug || "umum", label: i.program || "Lainnya" }),
        (key) => gayaProgram(key),
      ),
    [dalamKelas],
  );

  const dalamProgram = useMemo(
    () =>
      program === SEMUA
        ? dalamKelas
        : dalamKelas.filter((i) => (i.programSlug || "umum") === program),
    [dalamKelas, program],
  );

  const mapelOpsi = useMemo(
    () =>
      kumpulkan(
        dalamProgram,
        (i) => ({ key: i.subjectSlug, label: i.subject }),
        (key) => gayaMapel(key),
      ),
    [dalamProgram],
  );

  const dalamMapel = useMemo(
    () =>
      mapel === SEMUA
        ? dalamProgram
        : dalamProgram.filter((i) => i.subjectSlug === mapel),
    [dalamProgram, mapel],
  );

  const kategoriOpsi = useMemo(
    () => ["Semua", ...Array.from(new Set(dalamMapel.map((i) => i.category)))],
    [dalamMapel],
  );

  const bulanOpsi = useMemo(() => {
    const jumlah = new Map<string, number>();
    for (const i of dalamMapel) {
      const k = kunciBulan(i);
      jumlah.set(k, (jumlah.get(k) ?? 0) + 1);
    }
    const urut = Array.from(jumlah.entries()).sort((a, b) =>
      b[0].localeCompare(a[0]),
    );
    return [
      { key: SEMUA, label: "Semua bulan", count: dalamMapel.length },
      ...urut.map(([key, count]) => ({ key, label: bulanTahun(key), count })),
    ];
  }, [dalamMapel]);

  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return dalamMapel.filter((i) => {
      const cocokBulan = bulan === SEMUA || kunciBulan(i) === bulan;
      const cocokKategori = kategori === "Semua" || i.category === kategori;
      const cocokKata =
        !kata ||
        `${i.title} ${i.description} ${i.category} ${i.subject} ${i.program} ${i.kelas}`
          .toLowerCase()
          .includes(kata);
      return cocokBulan && cocokKategori && cocokKata;
    });
  }, [dalamMapel, q, kategori, bulan]);

  // Kalau mata pelajaran belum dipilih, daftarnya dipisah per mata pelajaran.
  const grup = useMemo(() => {
    if (mapel !== SEMUA) return null;
    const peta = new Map<string, { opsi: Opsi; isi: Materi[] }>();
    for (const i of hasil) {
      const ada = peta.get(i.subjectSlug);
      if (ada) {
        ada.isi.push(i);
        continue;
      }
      peta.set(i.subjectSlug, {
        opsi: {
          key: i.subjectSlug,
          label: i.subject,
          count: 0,
          ...gayaMapel(i.subjectSlug),
        },
        isi: [i],
      });
    }
    return Array.from(peta.values())
      .map((g) => ({ ...g, opsi: { ...g.opsi, count: g.isi.length } }))
      .sort((a, b) => a.opsi.label.localeCompare(b.opsi.label, "id"));
  }, [hasil, mapel]);

  function pilihKelas(key: string) {
    setKelas(key);
    setProgram(SEMUA);
    setMapel(SEMUA);
    setBulan(SEMUA);
    setKategori("Semua");
  }

  function pilihProgram(key: string) {
    setProgram(key);
    setMapel(SEMUA);
    setBulan(SEMUA);
    setKategori("Semua");
  }

  function pilihMapel(key: string) {
    setMapel(key);
    setBulan(SEMUA);
    setKategori("Semua");
  }

  function aturUlang() {
    setProgram(SEMUA);
    setMapel(SEMUA);
    setBulan(SEMUA);
    setKategori("Semua");
    setQ("");
  }

  const adaFilter =
    program !== SEMUA ||
    mapel !== SEMUA ||
    bulan !== SEMUA ||
    kategori !== "Semua" ||
    q.trim() !== "";

  const totalSoal = dalamMapel.reduce((n, m) => n + m.questions, 0);
  const terbaru = dalamMapel
    .map((m) => m.date)
    .sort()
    .at(-1);

  const tampil = {
    kelas: kelas === SEMUA && kelasOpsi.length > 1,
    program: program === SEMUA && programOpsi.length > 1,
    mapel: mapel === SEMUA,
  };

  return (
    <>
      <section className="pilih" aria-label="Pilih kelas dan mata pelajaran">
        <div className="pilih-baris">
          <span className="pilih-label" id="label-kelas">
            Kelas
          </span>
          <div className="segmen" role="tablist" aria-labelledby="label-kelas">
            {kelasOpsi.length > 1 ? (
              <button
                type="button"
                role="tab"
                className="segmen-btn"
                aria-selected={kelas === SEMUA}
                onClick={() => pilihKelas(SEMUA)}
              >
                Semua kelas
                <span className="pil-count">{items.length}</span>
              </button>
            ) : null}
            {kelasOpsi.map((k) => (
              <button
                key={k.key}
                type="button"
                role="tab"
                className="segmen-btn"
                aria-selected={kelas === k.key}
                onClick={() => pilihKelas(k.key)}
              >
                {k.label}
                <span className="pil-count">{k.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pilih-baris">
          <span className="pilih-label" id="label-program">
            Kelompok
          </span>
          <div className="segmen" role="tablist" aria-labelledby="label-program">
            <button
              type="button"
              role="tab"
              className="segmen-btn"
              aria-selected={program === SEMUA}
              onClick={() => pilihProgram(SEMUA)}
            >
              Semua
              <span className="pil-count">{dalamKelas.length}</span>
            </button>
            {programOpsi.map((p) => (
              <button
                key={p.key}
                type="button"
                role="tab"
                className="segmen-btn"
                aria-selected={program === p.key}
                style={gayaVar(p)}
                onClick={() => pilihProgram(p.key)}
              >
                <span aria-hidden="true">{p.icon}</span> {p.label}
                <span className="pil-count">{p.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mapel-grid" role="group" aria-label="Mata pelajaran">
        <button
          type="button"
          className="mapel"
          aria-pressed={mapel === SEMUA}
          style={gayaVar(GAYA_SEMUA)}
          onClick={() => pilihMapel(SEMUA)}
        >
          <span className="mapel-icon" aria-hidden="true">
            📚
          </span>
          <span className="mapel-text">
            <span className="mapel-name">Semua pelajaran</span>
            <span className="mapel-count">{dalamProgram.length} materi</span>
          </span>
        </button>
        {mapelOpsi.map((m) => (
          <button
            key={m.key}
            type="button"
            className="mapel"
            aria-pressed={mapel === m.key}
            style={gayaVar(m)}
            onClick={() => pilihMapel(m.key)}
          >
            <span className="mapel-icon" aria-hidden="true">
              {m.icon}
            </span>
            <span className="mapel-text">
              <span className="mapel-name">{m.label}</span>
              <span className="mapel-count">{m.count} materi</span>
            </span>
          </button>
        ))}
      </div>

      <div className="stats">
        <div className="stat">
          <b>{dalamMapel.length}</b>
          <span>Materi</span>
        </div>
        <div className="stat">
          <b>{totalSoal}</b>
          <span>Soal latihan</span>
        </div>
        <div className="stat">
          <b>{terbaru ? tanggalPendek(terbaru) : "-"}</b>
          <span>Materi terbaru</span>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-atas">
          <label className="search">
            <IconSearch />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari materi, latihan, atau simulasi…"
              aria-label="Cari materi"
            />
          </label>
          {bulanOpsi.length > 2 ? (
            <label className="pilih-bulan">
              <span className="sr-only">Saring menurut bulan</span>
              <select value={bulan} onChange={(e) => setBulan(e.target.value)}>
                {bulanOpsi.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.label} ({b.count})
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
        <div className="chips">
          {kategoriOpsi.map((k) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={kategori === k}
              onClick={() => setKategori(k)}
            >
              {k === "Semua" ? "Semua jenis" : `${gayaKategori(k).icon} ${k}`}
            </button>
          ))}
          {adaFilter ? (
            <button type="button" className="chip chip-reset" onClick={aturUlang}>
              <IconReset />
              Atur ulang
            </button>
          ) : null}
        </div>
      </div>

      {hasil.length === 0 ? (
        <div className="empty">
          <p>Tidak ada materi yang cocok dengan saringan itu.</p>
          <button type="button" className="chip chip-reset" onClick={aturUlang}>
            <IconReset />
            Tampilkan semua materi
          </button>
        </div>
      ) : grup ? (
        grup.map((g) => (
          <section className="grup" key={g.opsi.key}>
            <h2 className="grup-judul" style={gayaVar(g.opsi)}>
              <span className="grup-icon" aria-hidden="true">
                {g.opsi.icon}
              </span>
              {g.opsi.label}
              <span className="grup-count">{g.opsi.count} materi</span>
            </h2>
            <ul className="list">
              {g.isi.map((item) => (
                <Baris key={item.slug} item={item} tampil={{ ...tampil, mapel: false }} />
              ))}
            </ul>
          </section>
        ))
      ) : (
        <ul className="list">
          {hasil.map((item) => (
            <Baris key={item.slug} item={item} tampil={tampil} />
          ))}
        </ul>
      )}
    </>
  );
}

function Baris({
  item,
  tampil,
}: {
  item: Materi;
  tampil: { kelas: boolean; program: boolean; mapel: boolean };
}) {
  const gaya = gayaKategori(item.category);
  const gayaM = gayaMapel(item.subjectSlug);
  const gayaP = gayaProgram(item.programSlug);
  const tanggal = tanggalPendek(item.date);

  return (
    <li>
      <Link href={`/materi/${item.slug}`} className="row" style={gayaVar(gaya)}>
        <span className="row-icon" aria-hidden="true">
          {gaya.icon}
        </span>

        <div className="row-body">
          <div className="row-head">
            <h3 className="row-title">{item.title}</h3>
            <span className="badge badge-kategori">{item.category}</span>
            {tampil.kelas && item.kelas ? (
              <span className="badge badge-netral">{item.kelas}</span>
            ) : null}
            {tampil.program && item.program ? (
              <span className="badge" style={gayaVar(gayaP)}>
                {gayaP.icon} {item.program}
              </span>
            ) : null}
            {tampil.mapel ? (
              <span className="badge" style={gayaVar(gayaM)}>
                {gayaM.icon} {item.subject}
              </span>
            ) : null}
          </div>
          {item.description ? <p className="row-desc">{item.description}</p> : null}
        </div>

        <div className="row-meta">
          {tanggal ? <span>📅 {tanggal}</span> : null}
          {item.questions > 0 ? <span>❓ {item.questions} soal</span> : null}
          <span>⚡ Interaktif</span>
        </div>

        <span className="row-go" aria-hidden="true">
          <IconArrow />
        </span>
      </Link>
    </li>
  );
}
