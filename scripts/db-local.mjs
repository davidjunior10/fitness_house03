// PostgreSQL local para desenvolvimento. Os dados ficam fora do OneDrive. Ctrl+C para parar.
import EmbeddedPostgres from "embedded-postgres"; import { existsSync, mkdirSync } from "node:fs"; import { homedir } from "node:os"; import path from "node:path";
import "./env.mjs";
const u=new URL(process.env.DATABASE_URL);
if(!["localhost","127.0.0.1"].includes(u.hostname)){console.error("DATABASE_URL não é local.");process.exit(1)}
const base=path.join(homedir(),".fitness-house"); mkdirSync(base,{recursive:true}); const dir=path.join(base,"pgdata");
const pg=new EmbeddedPostgres({databaseDir:dir,user:decodeURIComponent(u.username),password:decodeURIComponent(u.password),port:Number(u.port||5432),persistent:true,initdbFlags:["--encoding=UTF8","--locale=C"],postgresFlags:["-c","listen_addresses=127.0.0.1"],onLog:()=>{},onError:e=>console.error(String(e))});
if(!existsSync(path.join(dir,"PG_VERSION"))) await pg.initialise();
await pg.start();
for(const n of [u.pathname.slice(1),u.pathname.slice(1)+"_teste"]) try{await pg.createDatabase(n)}catch{}
console.log(`Base de dados pronta em ${u.hostname}:${u.port}`);
const stop=async()=>{await pg.stop();process.exit(0)}; process.on("SIGINT",stop); process.on("SIGTERM",stop); setInterval(()=>{},1<<30);
