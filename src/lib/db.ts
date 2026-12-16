import "server-only";
import pg from "pg";

pg.types.setTypeParser(1700, Number); // numeric
pg.types.setTypeParser(20, Number); // int8
pg.types.setTypeParser(1082, (v) => v); // date -> "AAAA-MM-DD"

const g = globalThis as unknown as { __pool?: pg.Pool };
function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL em falta");
  const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const ca = process.env.DATABASE_CA_CERT;
  const p = new pg.Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX ?? 5), idleTimeoutMillis: 60_000, ssl: local ? false : { rejectUnauthorized: true, ...(ca ? { ca: ca.replace(/\\n/g, "\n") } : {}) } });
  p.on("error", (e) => console.error("[db]", e.message));
  return p;
}
export const pool = new Proxy({} as pg.Pool, {
  has: (_, k) => k in pg.Pool.prototype, // o Better Auth reconhece o Postgres por "connect" in pool
  get(_, k) { const p = (g.__pool ??= create()); const v = Reflect.get(p, k); return typeof v === "function" ? v.bind(p) : v; },
});

type Row = Record<string, unknown>;
export type Q = <T = Row>(s: TemplateStringsArray, ...v: unknown[]) => Promise<T[]>;
const tag = (run: { query: pg.Pool["query"] }): Q => async (s, ...v) => {
  // todos os valores viajam como parâmetros; nunca são concatenados no SQL
  const r = await run.query(s.reduce((a, x, i) => a + (i ? `$${i}` : "") + x, ""), v as never[]);
  return r.rows as never;
};
export const q: Q = (s, ...v) => tag(pool)(s, ...v);
export async function tx<T>(fn: (q: Q) => Promise<T>): Promise<T> {
  const c = await pool.connect();
  try { await c.query("begin"); const r = await fn(tag(c as never)); await c.query("commit"); return r; }
  catch (e) { await c.query("rollback").catch(() => {}); throw e; }
  finally { c.release(); }
}
