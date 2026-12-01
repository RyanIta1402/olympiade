import Image from "next/image";
import MateriBrowser from "@/components/MateriBrowser";
import ThemeToggle from "@/components/ThemeToggle";
import { materiList } from "@/lib/materi-data";

const SEMANGAT = [
  "Progres kecil setiap hari tetap menghasilkan lompatan besar.",
  "Tidak harus sempurna, yang penting selesai dan paham.",
  "Lelah itu wajar, berhenti jangan.",
  "Rasa sakit karena disiplin jauh lebih ringan daripada rasa sakit karena penyesalan.",
  "Bukan soal seberapa cepat, tapi seberapa konsisten.",
];

const WARNA_SEMANGAT = ["indigo", "emerald", "amber", "rose", "violet"];

export default function Home() {
  const kelas = Array.from(
    new Map(materiList.map((m) => [m.kelasSlug, m])).values(),
  )
    .sort((a, b) => a.kelasOrder - b.kelasOrder)
    .map((m) => m.kelas)
    .filter(Boolean);

  const mapel = Array.from(new Set(materiList.map((m) => m.subject))).sort(
    (a, b) => a.localeCompare(b, "id"),
  );

  return (
    <main className="shell">
      <header className="hero">
        <div className="hero-atas">
          <div className="brand">
            <Image
              className="brand-mark"
              src="/mark-olimpiade.png"
              alt=""
              width={400}
              height={400}
              priority
            />
            <div>
              <span className="brand-eyebrow">Ruang Belajar</span>
              <h1 className="brand-title">Olimpiade &amp; Latihan</h1>
              <span className="brand-mapel">
                {kelas.join(" · ")}
                {kelas.length && mapel.length ? " — " : ""}
                {mapel.length} mata pelajaran
              </span>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <div className="hero-tag">
          <span className="hero-tag-ikon" aria-hidden="true">
            ✨
          </span>
          <p>
            Pilih kelas dan mata pelajarannya, lalu kerjakan materinya langsung
            dari HP atau laptop — ringkasan materi, latihan soal, simulasi ujian,
            dan pembahasan.
          </p>
        </div>
      </header>

      <MateriBrowser items={materiList} />

      <section className="semangat" aria-labelledby="judul-semangat">
        <div className="semangat-judul">
          <span className="semangat-ikon" aria-hidden="true">
            🎯
          </span>
          <h2 id="judul-semangat">Fokus pada Proses &amp; Konsistensi</h2>
        </div>
        <ul className="semangat-list">
          {SEMANGAT.map((kata, i) => (
            <li
              key={kata}
              style={
                {
                  "--tone": `var(--tone-${WARNA_SEMANGAT[i % WARNA_SEMANGAT.length]})`,
                  "--tone-bg": `var(--tone-${WARNA_SEMANGAT[i % WARNA_SEMANGAT.length]}-bg)`,
                } as React.CSSProperties
              }
            >
              <span className="semangat-kutip" aria-hidden="true">
                ”
              </span>
              <p>{kata}</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
