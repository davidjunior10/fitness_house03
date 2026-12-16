import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "./auth";
import { configurado } from "./ambiente";
import { q } from "./db";
import { hojeEm } from "./datas";
import type { Perfil } from "./fitness";

export type Papel = "membro" | "treinador" | "admin";
export type Utilizador = { id: string; name: string; email: string; role: Papel };

/** Lê a sessão e volta a ler o papel na base de dados, para uma despromoção ter efeito imediato. */
export const utilizador = cache(async (): Promise<Utilizador | null> => {
  if (!configurado) return null;
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const [u] = await q<Utilizador>`select id, name, email, role from "user" where id=${s.user.id}`;
  return u ?? null;
});
export async function exigirLogin(destino = "/app") {
  const u = await utilizador();
  if (!u) redirect(`/entrar?para=${encodeURIComponent(destino)}`);
  return u;
}
/** Para páginas e ações do painel. Quem não tem papel recebe 404, não 403. */
export async function exigirPapel(...papeis: Papel[]) {
  const u = await utilizador();
  if (!u) redirect("/entrar?para=/admin");
  if (!papeis.includes(u.role)) notFound();
  return u;
}
export const perfilDe = cache(async (id: string) => (await q<Perfil>`select * from profiles where user_id=${id}`)[0] ?? null);
export async function exigirMembro() {
  const u = await exigirLogin();
  const p = await perfilDe(u.id);
  if (!p) redirect("/comecar");
  return { u, p, hoje: hojeEm(p.timezone) };
}
export async function auditar(actor: string, action: string, entity: string, entityId?: string | null, detail: object = {}) {
  await q`insert into audit_log (actor_id, action, entity, entity_id, detail) values (${actor}, ${action}, ${entity}, ${entityId ?? null}, ${JSON.stringify(detail)})`;
}
