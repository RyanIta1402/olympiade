"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Materi } from "@/lib/types";
import {
  bulanTahun,
  gayaKategori,
  gayaMapel,
  kunciBulan,
  tanggalPanjang,
} from "@/lib/format";

const SEMUA = "semua";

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

function tone(gaya: { tone: string; toneBg: string }) {
  return {
    "--tone": gaya.tone,
    "--tone-bg": gaya.toneBg,
  } as React.CSSProperties;
}

export default function MateriBrowser({ items }: { items: Materi[] }) {
  const [mapel, setMapel] = useState(SEMUA);
  const [bulan, setBulan] = useState(SEMUA);
  const [kategori, setKategori] = useState("Semua");
  const [q, setQ] = useState("");

  // Mata pelajaran diambil dari nama subfolder di public/konten.
  const mapelList = useMemo(() => {
    const jumlah = new Map<string, { label: string; count: number }>();
    for (const i of items) {
      const prev = jumlah.get(i.subjectSlug);
      jumlah.set(i.subjectSlug, {
        label: i.subject,
        count: (prev?.count ?? 0) + 1,
      });
    }
    return [
      { key: SEMUA, label: "Semua Pelajaran", count: items.length },
      ...Array.from(jumlah.entries())
        .sort((a, b) => a[1].label.localeCompare(b[1].label, "id"))
        .map(([key, v]) => ({ key, label: v.label, count: v.count })),
    ];
  }, [items]);

  const dalamMapel = useMemo(
    () => (mapel === SEMUA ? items : items.filter((i) => i.subjectSlug === mapel)),
    [items, mapel],
  );

  const kategoriList = useMemo(
    () => ["Semua", ...Array.from(new Set(dalamMapel.map((i) => i.category)))],
    [dalamMapel],
  );

  const bulanList = useMemo(() => {
    const jumlah = new Map<string, number>();
    for (const i of dalamMapel) {
      const k = kunciBulan(i);
      jumlah.set(k, (jumlah.get(k) ?? 0) + 1);
    }
    const urut = Array.from(jumlah.entries()).sort((a, b) =>
      b[0].localeCompare(a[0]),
    );
    return [
      { key: SEMUA, label: "Semua", count: dalamMapel.length },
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
        `${i.title} ${i.description} ${i.category} ${i.subject}`
          .toLowerCase()
          .includes(kata);
      return cocokBulan && cocokKategori && cocokKata;
    });
  }, [dalamMapel, q, kategori, bulan]);

  // Ganti mata pelajaran: filter lain direset supaya daftarnya tidak kosong.
  function pilihMapel(key: string) {
    setMapel(key);
    setBulan(SEMUA);
    setKategori("Semua");
  }

  const totalSoal = dalamMapel.reduce((n, m) => n + m.questions, 0);
  const terbaru = dalamMapel
    .map((m) => m.updatedAt)
    .sort()
    .at(-1);

  return (
    <>
      <div className="mapel-bar" role="tablist" aria-label="Mata pelajaran">
        {mapelList.map((m) => {
          const gaya = gayaMapel(m.key);
          return (
            <button
              key={m.key}
              type="button"
              role="tab"
              className="mapel"
              aria-selected={mapel === m.key}
              style={tone(m.key === SEMUA ? { tone: "var(--accent)", toneBg: "var(--accent-soft)" } : gaya)}
              onClick={() => pilihMapel(m.key)}
            >
              <span className="mapel-icon" aria-hidden="true">
                {m.key === SEMUA ? "📚" : gaya.icon}
              </span>
              <span className="mapel-text">
                <span className="mapel-name">{m.label}</span>
                <span className="mapel-count">{m.count} materi</span>
              </span>
            </button>
          );
        })}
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
          <b>{terbaru ? tanggalPanjang(terbaru) : "-"}</b>
          <span>Update terakhir</span>
        </div>
      </div>

      <div className="toolbar">
        <div className="tabs" role="tablist" aria-label="Kelompok bulan">
          {bulanList.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              className="tab"
              aria-selected={bulan === t.key}
              onClick={() => setBulan(t.key)}
            >
              {t.label}
              <span className="tab-count">{t.count}</span>
            </button>
          ))}
        </div>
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
        <div className="chips">
          {kategoriList.map((k) => (
            <button
              key={k}
              type="button"
              className="chip"
              aria-pressed={kategori === k}
              onClick={() => setKategori(k)}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {hasil.length === 0 ? (
        <p className="empty">
          Tidak ada materi yang cocok dengan pencarian itu.
          <br />
          Coba kata kunci lain atau pilih kategori <strong>Semua</strong>.
        </p>
      ) : (
        <ul className="list" role="tabpanel">
          {hasil.map((item) => {
            const gaya = gayaKategori(item.category);
            const gayaM = gayaMapel(item.subjectSlug);
            const tanggal = tanggalPanjang(item.date || item.updatedAt);
            return (
              <li key={item.slug}>
                <Link href={`/materi/${item.slug}`} className="card" style={tone(gaya)}>
                  <span className="card-icon" aria-hidden="true">
                    {gaya.icon}
                  </span>
                  <div className="card-body">
                    <div className="card-top">
                      {mapel === SEMUA ? (
                        <span className="badge badge-mapel" style={tone(gayaM)}>
                          {gayaM.icon} {item.subject}
                        </span>
                      ) : null}
                      <span className="badge">{item.category}</span>
                    </div>
                    <h2>{item.title}</h2>
                    {item.description ? <p>{item.description}</p> : null}
                    <div className="meta">
                      {tanggal ? <span>📅 {tanggal}</span> : null}
                      {item.questions > 0 ? <span>❓ {item.questions} soal</span> : null}
                      <span>⚡ Interaktif</span>
                    </div>
                  </div>
                  <span className="card-go" aria-hidden="true">
                    <IconArrow />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
