// Corre na Vercel antes de compilar. Se houver base de dados, cria as tabelas e os dados iniciais. Nunca altera o que já existe.
import { spawnSync } from "node:child_process";
if (!process.env.DATABASE_URL) console.warn("Sem DATABASE_URL: o site sai em modo vitrine (docs/PUBLICAR.md).");
else if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") console.log("Pré-visualização: a base de dados de produção não é tocada.");
else for (const a of [["migrate"], ["seed"], ["catalogo", "--uma-vez"]]) { const r = spawnSync(process.execPath, [`scripts/${a[0]}.mjs`, ...a.slice(1)], { stdio: "inherit" }); if (r.status) process.exit(1); }
