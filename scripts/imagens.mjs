// Cria as versões pequenas das fotografias, para o telemóvel não descarregar a grande:  node scripts/imagens.mjs
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";
for (const l of [480, 800]) {
  mkdirSync(`public/img/${l}`, { recursive: true });
  for (const f of readdirSync("public/img").filter((x) => x.endsWith(".webp") && !x.startsWith("logo"))) await sharp(`public/img/${f}`).resize({ width: l, withoutEnlargement: true }).webp({ quality: 78 }).toFile(`public/img/${l}/${f}`);
}
for (const f of ["poster", "final"]) await sharp(`public/video/${f}.webp`).resize(540).webp({ quality: 76 }).toFile(`public/video/${f}-540.webp`);
console.log("Imagens prontas.");
