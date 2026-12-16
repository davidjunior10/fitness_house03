// Dá ou retira um papel a uma conta já criada:  npm run admin -- email@exemplo.com [admin|treinador|membro]
import { ligacao } from "./env.mjs"; import pg from "pg";
const [email, papel = "admin"] = process.argv.slice(2);
if (!email || !["admin", "treinador", "membro"].includes(papel)) { console.error("Uso: npm run admin -- email [admin|treinador|membro]"); process.exit(1); }
const c = new pg.Client(ligacao); await c.connect();
const r = await c.query('update "user" set role=$2 where email=lower($1) returning id', [email, papel]);
if (r.rowCount) { await c.query("insert into audit_log (action, entity, entity_id, detail) values ('papel','conta',$1,$2)", [r.rows[0].id, JSON.stringify({ papel, origem: "linha de comandos" })]); console.log(`Papel "${papel}" aplicado.`); }
else { console.error("Não existe nenhuma conta com esse email. Cria-a primeiro no site."); process.exitCode = 1; }
await c.end();
