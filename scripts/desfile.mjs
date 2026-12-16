// Prepara as fotografias do desfile da página inicial a partir de "../imagens-tratadas":  node scripts/desfile.mjs
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";
const D = "../imagens-tratadas", fs = readdirSync(D), M = {};
const LISTA = { m1: 80, m2: 65, m3: 34, m4: 60, m5: 39, m6: 76, m7: 70, a1: 48, a2: 53, a3: 49, a4: 52, f1: 57, f2: 56, f3: 12, b1: 63, b2: 21, b3: 62, g1: 54, g2: 44, g3: 72, g4: 41, g5: 16 };
mkdirSync("public/img/desfile", { recursive: true });
for (const [n, i] of Object.entries(LISTA)) {
  const o = sharp(`${D}/${fs.find((x) => x.startsWith(String(i).padStart(2, "0") + "-"))}`), m = await o.metadata();
  const r = await o.resize(m.width > m.height ? { width: 1080 } : { width: 680 }).webp({ quality: 76 }).toFile(`public/img/desfile/${n}.webp`); M[n] = [r.width, r.height];
}
writeFileSync("src/lib/desfile.json", JSON.stringify(M)); console.log("Fotografias do desfile prontas.", M);
