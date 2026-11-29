// Render logo dari design/logo-mark.svg menjadi PNG yang dipakai web.
// Jalankan: npm run logo
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const sharp = require("sharp");

const ROOT = process.cwd();
const SRC = path.join(ROOT, "design", "logo-mark.svg");

const BG = "#0a1130";
const SUBJECTS = "Matematika  ·  IPA  ·  Bahasa Inggris  ·  Coding";

async function main() {
  const svg = await readFile(SRC);

  // 1. Mark untuk halaman depan & bar materi
  await sharp(svg, { density: 384 })
    .resize(400, 400)
    .png()
    .toFile(path.join(ROOT, "public", "mark-olimpiade.png"));

  // 2. Favicon
  await sharp(svg, { density: 384 })
    .resize(256, 256)
    .png()
    .toFile(path.join(ROOT, "app", "icon.png"));

  // 3. Gambar preview saat link dibagikan (1200x630)
  const mark = await sharp(svg, { density: 384 }).resize(300, 300).png().toBuffer();
  const teks = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d1744"/>
      <stop offset="1" stop-color="#070c22"/>
    </linearGradient>
    <radialGradient id="glow" cx="22%" cy="40%" r="55%">
      <stop offset="0" stop-color="#2a44b0" stop-opacity="0.5"/>
      <stop offset="1" stop-color="#2a44b0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="judul" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7af5de"/>
      <stop offset="0.55" stop-color="#8fa6ff"/>
      <stop offset="1" stop-color="#d0a3ff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <g font-family="Segoe UI, Arial, Helvetica, sans-serif">
    <text x="470" y="252" font-size="40" font-weight="600" letter-spacing="7" fill="#7fe8d4">RUANG BELAJAR</text>
    <text x="470" y="348" font-size="62" font-weight="700" fill="url(#judul)">Olimpiade &amp; Latihan</text>
    <text x="470" y="414" font-size="29" font-weight="500" fill="#93a4d4">${SUBJECTS}</text>
  </g>
</svg>`);

  await sharp(teks)
    .composite([{ input: mark, left: 110, top: 165 }])
    .png()
    .toFile(path.join(ROOT, "app", "opengraph-image.png"));

  console.log("[logo] mark-olimpiade.png, icon.png, opengraph-image.png diperbarui");
}

await mkdir(path.join(ROOT, "public"), { recursive: true });
main().catch((err) => {
  console.error("[logo] gagal:", err);
  process.exit(1);
});
