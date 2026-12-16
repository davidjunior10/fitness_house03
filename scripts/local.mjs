// Abre o site neste computador: base de dados, migrações e servidor, por esta ordem.  npm run local
import { spawn, spawnSync } from "node:child_process"; import pg from "pg"; import { ligacao } from "./env.mjs";
const u = new URL(process.env.DATABASE_URL), no = process.execPath, pausa = (ms) => new Promise((r) => setTimeout(r, ms));
// "pronta" quer dizer que responde a uma consulta, e não só que a porta abriu
const pronta = async () => { const c = new pg.Client({ ...ligacao, connectionTimeoutMillis: 4000 }); c.on("error", () => {}); try { await c.connect(); await c.query("select 1"); return true; } catch { return false; } finally { await c.end().catch(() => {}); } };
let bd, site;
const sair = (c) => { site?.kill(); bd?.kill(); process.exit(c ?? 0); };
process.on("SIGINT", () => sair(0)); process.on("SIGTERM", () => sair(0));
if (["localhost", "127.0.0.1"].includes(u.hostname) && !(await pronta())) {
  bd = spawn(no, ["scripts/db-local.mjs"], { stdio: "inherit" });
  for (let i = 0; i < 90 && !(await pronta()); i++) await pausa(1000);
}
for (const s of ["migrate", "seed"]) if (spawnSync(no, [`scripts/${s}.mjs`], { stdio: "inherit" }).status) sair(1);
site = spawn(no, ["node_modules/next/dist/bin/next", "start", "-p", process.env.PORT || "3000"], { stdio: "inherit" });
site.on("exit", sair);
