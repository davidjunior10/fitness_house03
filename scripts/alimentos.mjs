// Importa a tabela USDA SR Legacy (domínio público). Nenhum valor é escrito à mão.
//   node scripts/alimentos.mjs            importa data/usda.json.gz e aplica os nomes portugueses
//   node scripts/alimentos.mjs --baixar   completa data/usda.json.gz pela API oficial (usa FDC_API_KEY, gratuita)
import { ligacao } from "./env.mjs"; import pg from "pg"; import { readFile, writeFile } from "node:fs/promises"; import { gunzipSync, gzipSync } from "node:zlib";
const F = "data/usda.json.gz", N = { kcal: "208", protein: "203", carbs: "205", fat: "204", fiber: "291" };
const M = { acucar: "269", saturada: "606", sodio: "307", calcio: "301", ferro: "303", magnesio: "304", potassio: "306", zinco: "309", vit_a: "320", vit_c: "401", vit_d: "328", b12: "418", folato: "417" };
export const compactar = (f) => { const v = (n) => f.foodNutrients.find((x) => x.number === n && (n !== "208" || /kcal/i.test(x.unitName)))?.amount; const o = { i: f.fdcId, d: f.description, n: Object.values(N).map(v).map((x) => x ?? null), m: {} }; for (const [k, n] of Object.entries(M)) if (v(n) != null) o.m[k] = v(n); return o; };
const ler = async () => JSON.parse(gunzipSync(await readFile(F)).toString());
let base = await ler();
if (process.argv.includes("--baixar")) {
  const chave = process.env.FDC_API_KEY; if (!chave) { console.error("Falta FDC_API_KEY (gratuita em https://fdc.nal.usda.gov/api-key-signup)."); process.exit(1); }
  const m = new Map(base.map((f) => [f.i, f]));
  for (let p = 1; p < 60; p++) {
    const r = await fetch(`https://api.nal.usda.gov/fdc/v1/foods/list?dataType=SR%20Legacy&pageSize=200&pageNumber=${p}`, { headers: { "X-Api-Key": chave } });
    if (!r.ok) { console.error(`A USDA respondeu ${r.status} na página ${p}. Fica guardado o que já existe; repete mais tarde.`); break; }
    const j = await r.json(); if (!j.length) break; for (const f of j) m.set(f.fdcId, compactar(f));
  }
  base = [...m.values()].sort((a, b) => a.i - b.i); await writeFile(F, gzipSync(JSON.stringify(base)));
}
const nomes = JSON.parse(await readFile("data/nomes-pt.json", "utf8")), pt = new Map(nomes.map((x) => [x[0].toLowerCase(), x]));
const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim();
const linhas = base.filter((f) => f.n.slice(0, 4).every((x) => x != null)).map((f) => { const p = pt.get(f.d.toLowerCase()); if (p) pt.delete(f.d.toLowerCase()); return { fdc_id: f.i, name: p?.[1] ?? f.d, name_en: f.d, kcal: f.n[0], protein: f.n[1], carbs: f.n[2], fat: f.n[3], fiber: f.n[4], micros: f.m, curated: !!p, search: norm(`${p?.[1] ?? ""} ${p?.[2] ?? ""} ${f.d}`) }; });
const c = new pg.Client(ligacao); await c.connect();
await c.query(`insert into foods (fdc_id, name, name_en, kcal, protein, carbs, fat, fiber, micros, source, curated, search)
  select fdc_id, name, name_en, kcal, protein, carbs, fat, fiber, micros, 'usda', curated, search from jsonb_to_recordset($1::jsonb) as x(fdc_id int, name text, name_en text, kcal numeric, protein numeric, carbs numeric, fat numeric, fiber numeric, micros jsonb, curated boolean, search text)
  on conflict (fdc_id) do update set name=excluded.name, name_en=excluded.name_en, kcal=excluded.kcal, protein=excluded.protein, carbs=excluded.carbs, fat=excluded.fat, fiber=excluded.fiber, micros=excluded.micros, curated=excluded.curated, search=excluded.search`, [JSON.stringify(linhas)]);
await c.end();
console.log(`${linhas.length} alimentos da USDA, ${linhas.filter((l) => l.curated).length} com nome português.`);
if (pt.size) console.log(`Por resolver (ainda não estão na tabela descarregada): ${[...pt.values()].map((x) => x[1]).join(", ")}.`);
