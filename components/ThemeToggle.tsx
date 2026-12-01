"use client";

import { useEffect, useState } from "react";

type Mode = "sistem" | "terang" | "gelap";

const KUNCI = "tema";

const PILIHAN: { mode: Mode; label: string; icon: string }[] = [
  { mode: "sistem", label: "Ikut perangkat", icon: "🖥️" },
  { mode: "terang", label: "Mode terang", icon: "☀️" },
  { mode: "gelap", label: "Mode gelap", icon: "🌙" },
];

export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>("sistem");

  // Tema tersimpan dibaca setelah render pertama supaya HTML server & client sama.
  useEffect(() => {
    try {
      const simpan = localStorage.getItem(KUNCI);
      if (simpan === "terang" || simpan === "gelap") setMode(simpan);
    } catch {
      /* localStorage bisa diblokir, abaikan saja */
    }
  }, []);

  function pilih(next: Mode) {
    setMode(next);
    const akar = document.documentElement;
    if (next === "sistem") {
      akar.removeAttribute("data-theme");
    } else {
      akar.setAttribute("data-theme", next === "gelap" ? "dark" : "light");
    }
    try {
      if (next === "sistem") localStorage.removeItem(KUNCI);
      else localStorage.setItem(KUNCI, next);
    } catch {
      /* abaikan */
    }
  }

  return (
    <div className="tema" role="group" aria-label="Tampilan terang atau gelap">
      {PILIHAN.map((p) => (
        <button
          key={p.mode}
          type="button"
          className="tema-btn"
          aria-pressed={mode === p.mode}
          title={p.label}
          onClick={() => pilih(p.mode)}
        >
          <span aria-hidden="true">{p.icon}</span>
          <span className="sr-only">{p.label}</span>
        </button>
      ))}
    </div>
  );
}
