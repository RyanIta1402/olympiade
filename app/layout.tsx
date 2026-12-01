import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

// Dipakai untuk alamat gambar preview saat link dibagikan (WhatsApp, Telegram, dll).
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ruang Belajar — Olimpiade & Latihan",
    template: "%s — Ruang Belajar",
  },
  description:
    "Materi, latihan soal, simulasi ujian, dan pembahasan yang dipisah per kelas dan mata pelajaran: matematika, IPA, bahasa, agama, sampai coding.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Ruang Belajar",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#080c18" },
  ],
};

// Pasang tema pilihan sebelum halaman digambar, supaya tidak berkedip putih.
const skripTema = `try{var t=localStorage.getItem("tema");if(t==="terang")document.documentElement.setAttribute("data-theme","light");else if(t==="gelap")document.documentElement.setAttribute("data-theme","dark")}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skripTema }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
