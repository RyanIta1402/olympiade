import Image from "next/image";
import MateriBrowser from "@/components/MateriBrowser";
import { materiList } from "@/lib/materi-data";

export default function Home() {
  const daftarMapel = Array.from(new Set(materiList.map((m) => m.subject))).sort(
    (a, b) => a.localeCompare(b, "id"),
  );

  return (
    <main className="shell">
      <header className="hero">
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
            <span className="brand-mapel">{daftarMapel.join(" · ")}</span>
          </div>
        </div>
        <p className="hero-tag">
          Pilih mata pelajaran dulu, lalu kerjakan materinya langsung dari HP atau
          laptop — materi belajar, latihan soal, simulasi ujian, dan pembahasan.
        </p>
      </header>

      <MateriBrowser items={materiList} />

      <p className="footer">
        Tambah materi baru: simpan file <code>.html</code> ke folder{" "}
        <code>public/konten/&lt;mata-pelajaran&gt;/</code>, lalu deploy ulang —
        otomatis muncul di daftar ini.
      </p>
    </main>
  );
}
