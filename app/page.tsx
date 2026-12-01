import Image from "next/image";
import MateriBrowser from "@/components/MateriBrowser";
import ThemeToggle from "@/components/ThemeToggle";
import { materiList } from "@/lib/materi-data";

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
        <p className="hero-tag">
          Pilih kelas dan mata pelajarannya, lalu kerjakan materinya langsung dari
          HP atau laptop — ringkasan materi, latihan soal, simulasi ujian, dan
          pembahasan.
        </p>
      </header>

      <MateriBrowser items={materiList} />

      <p className="footer">
        Tambah materi baru: simpan file <code>.html</code> ke folder{" "}
        <code>public/konten/&lt;kelas&gt;/&lt;kelompok&gt;/&lt;mata-pelajaran&gt;/</code>,
        lalu deploy ulang — otomatis muncul di daftar ini.
      </p>
    </main>
  );
}
