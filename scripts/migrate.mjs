import { ligacao } from "./env.mjs"; import pg from "pg"; import { readdir, readFile } from "node:fs/promises";
const c=new pg.Client(ligacao); await c.connect();
await c.query("select pg_advisory_lock(727272)");
await c.query("create table if not exists _migracoes (nome text primary key, em timestamptz not null default now())");
await c.query("alter table _migracoes enable row level security");
for(const f of (await readdir("db")).filter(f=>f.endsWith(".sql")).sort()){
  if((await c.query("select 1 from _migracoes where nome=$1",[f])).rowCount) continue;
  try{await c.query("begin");await c.query(await readFile(`db/${f}`,"utf8"));await c.query("insert into _migracoes(nome) values($1)",[f]);await c.query("commit");console.log("aplicada",f)}
  catch(e){await c.query("rollback");console.error("falhou",f,e.message);process.exit(1)}
}
await c.end(); console.log("Migrações em dia.");
