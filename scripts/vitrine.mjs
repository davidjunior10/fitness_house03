// Grava em src/lib/vitrine.json o conteúdo público inicial, usado enquanto não há base de dados:  node scripts/vitrine.mjs
import { ligacao } from "./env.mjs"; import pg from "pg"; import { mkdirSync, writeFileSync } from "node:fs";
const c = new pg.Client(ligacao); await c.connect(); const q = async (s) => (await c.query(s)).rows;
const definicoes = Object.fromEntries((await q("select key, value from settings where key !~ '^(banco|catalogo)' order by key")).map((r) => [r.key, r.value]));
const planos = await q("select id, name, description, price_kz, months, saving, family_discount, featured, active, sort from plans where active order by sort");
const servicos = await q("select id, slug, name, summary, description, image, sort, active from services where active order by sort");
const faqs = await q("select id, question, answer from faqs order by sort"), categorias = await q("select id, slug, name, sort from categories order by sort, name");
const ps = await q("select p.*, c.name category, c.slug category_slug, (select i.media_id from product_images i where i.product_id=p.id order by sort limit 1) m from products p left join categories c on c.id=p.category_id where p.active and not p.sample order by p.created_at desc");
mkdirSync("public/img/loja", { recursive: true });
for (const p of ps) if (p.m) writeFileSync(`public/img/loja/${p.slug}.webp`, (await c.query("select bytes from media where id=$1 and kind='produto'", [p.m])).rows[0].bytes);
const produtos = ps.map((p) => ({ id: p.id, slug: p.slug, name: p.name, description: p.description, price_kz: p.price_kz, stock: p.stock, category_id: p.category_id, category: p.category, category_slug: p.category_slug, active: true, featured: p.featured, sample: false, images: p.m ? [p.m] : [] }));
writeFileSync("src/lib/vitrine.json", JSON.stringify({ definicoes, planos, servicos, faqs, categorias, produtos }, null, 1) + "\n"); await c.end();
console.log(`Vitrine: ${planos.length} planos, ${servicos.length} modalidades, ${faqs.length} perguntas, ${produtos.length} produtos.`);
