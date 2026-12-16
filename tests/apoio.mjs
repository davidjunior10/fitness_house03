// Arranca a aplicação já compilada contra a base "<nome>_teste" e contra serviços simulados. Nunca toca na base normal.
import "../scripts/env.mjs"; import { spawn, execFileSync } from "node:child_process"; import { createServer } from "node:http"; import { readFileSync, existsSync } from "node:fs"; import pg from "pg";
export const PORTA = 3107, BASE = `http://localhost:${PORTA}`, STUB = 3108, SEGREDO_PROXY = "segredo-de-teste", CRON = "cron-de-teste", CHAVE_IA = "chave-ia-de-teste-nao-real";
const url = new URL(process.env.DATABASE_URL);
if (!["127.0.0.1", "localhost"].includes(url.hostname)) throw new Error("Os testes só correm numa base local.");
if (!url.pathname.endsWith("_teste")) url.pathname += "_teste";
pg.types.setTypeParser(1700, Number); pg.types.setTypeParser(20, Number); pg.types.setTypeParser(1082, (v) => v);
export const db = new pg.Pool({ connectionString: url.href, max: 3 }); export const sql = async (t, ...v) => (await db.query(t, v)).rows;
export const ia = { pedidos: [], resposta: null, estado: 200 }; export const proxy = { pedidos: [] };
let app, stub; export let registo = "";
export async function arrancar() {
  if (!existsSync(".next/BUILD_ID")) throw new Error("Corre primeiro: npm run build");
  const env = { ...process.env, DATABASE_URL: url.href, BETTER_AUTH_URL: BASE, BETTER_AUTH_SECRET: "segredo-so-para-testes-0123456789abcdef", CRON_SECRET: CRON, ANTHROPIC_API_KEY: CHAVE_IA, ANTHROPIC_BASE_URL: `http://127.0.0.1:${STUB}`, RESEND_API_KEY: "", PROXYPAY_URL: `http://127.0.0.1:${STUB}`, PROXYPAY_TOKEN: "t", PROXYPAY_ENTITY: "00000", PROXYPAY_WEBHOOK_SECRET: SEGREDO_PROXY, SCANNER_LIMITE_DIARIO: "500" };
  await db.query("drop schema public cascade; create schema public;");
  for (const s of ["migrate", "seed"]) execFileSync(process.execPath, [`scripts/${s}.mjs`], { env, stdio: "pipe" });
  stub = createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => {
    r.setHeader("content-type", "application/json");
    if (q.url.startsWith("/v1/messages")) { ia.pedidos.push({ chave: q.headers["x-api-key"] ?? q.headers.authorization?.replace("Bearer ", ""), corpo: JSON.parse(b) }); r.statusCode = ia.estado; return r.end(ia.estado === 200 ? JSON.stringify({ id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", content: [{ type: "text", text: JSON.stringify(ia.resposta) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } }) : JSON.stringify({ type: "error", error: { type: "api_error", message: "simulado" } })); }
    proxy.pedidos.push({ m: q.method, u: q.url, b }); if (q.url === "/reference_ids") return r.end(String(100000000 + proxy.pedidos.length)); r.statusCode = 204; r.end();
  }); }).listen(STUB, "127.0.0.1");
  app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORTA)], { env, stdio: "pipe" });
  app.stdout.on("data", (d) => (registo += d)); app.stderr.on("data", (d) => (registo += d));
  for (let i = 0; i < 120; i++) { try { if ((await fetch(`${BASE}/robots.txt`)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 250)); } throw new Error("O servidor não arrancou:\n" + registo);
}
export async function parar() { app?.kill(); stub?.close(); await db.end(); }
const man = () => JSON.parse(readFileSync(".next/server/server-reference-manifest.json", "utf8")).node; let ids;
let ip = 1;
export class Cliente {
  jar = new Map(); ip = `10.0.${Math.floor(++ip / 250)}.${ip % 250}`;
  async pedir(c, o = {}) {
    const r = await fetch(BASE + c, { redirect: "manual", ...o, headers: { origin: BASE, "x-forwarded-for": this.ip, cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join("; "), ...o.headers } });
    for (const s of r.headers.getSetCookie()) { const [p] = s.split(";"), i = p.indexOf("="); if (/max-age=0|expires=thu, 01 jan 1970/i.test(s)) this.jar.delete(p.slice(0, i)); else this.jar.set(p.slice(0, i), p.slice(i + 1)); } return r;
  }
  async ver(c) { const r = await this.pedir(c); return { s: r.status, l: r.headers.get("location"), t: await r.text() }; }
  json(c, b, h = {}) { return this.pedir(c, { method: "POST", body: JSON.stringify(b), headers: { "content-type": "application/json", ...h } }); }
  /** Invoca uma ação de servidor tal como o React o faz, para testar a validação sem passar pelo formulário. */
  async acao(nome, campos, h = {}) {
    ids ??= Object.fromEntries(Object.entries(man()).map(([k, v]) => [v.exportedName, { id: k, pagina: Object.keys(v.workers)[0].replace(/^app/, "").replace(/\/page$/, "").replace(/\/\([^)]+\)/g, "").replace(/\[\w+\]/g, "x") || "/" }])); if (!ids[nome]) throw new Error("ação desconhecida: " + nome);
    const f = new FormData(); for (const [k, v] of Object.entries(campos)) f.append(`_1_${k}`, v); f.append("0", JSON.stringify([{}, "$K1"]));
    const r = await this.pedir(ids[nome].pagina, { method: "POST", body: f, headers: { "next-action": ids[nome].id, accept: "text/x-component", ...h } }), t = await r.text();
    const red = r.headers.get("x-action-redirect"), m = t.split("\n").map((l) => l.match(/^1:(\{.*\})$/)?.[1]).find(Boolean); return { http: /NEXT_HTTP_ERROR_FALLBACK;404/.test(t) ? 404 : r.status, ir: red?.split(";")[0], ...(m ? JSON.parse(m) : {}), cru: t };
  }
  registar(email, nome = "Pessoa Teste", senha = "palavra-passe-teste") { this.email = email; this.senha = senha; return this.json("/api/auth/sign-up/email", { email, password: senha, name: nome }); }
  entrar(email = this.email, senha = this.senha) { return this.json("/api/auth/sign-in/email", { email, password: senha }); }
}
export const PERFIL = { nascimento: "1996-05-10", sexo: "m", altura: "180", peso: "80", alvo: "85", objetivo: "ganhar_massa", atividade: "moderado", experiencia: "iniciante", fuso: "Africa/Luanda", consentimento: "on" };
