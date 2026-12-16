import "server-only";
import { q } from "./db";
/** Contador atómico por janela. Devolve false quando o limite foi ultrapassado. */
export async function dentroDoLimite(chave: string, max: number, segundos: number) {
  const [r] = await q<{ total: number }>`
    insert into limites (chave, inicio, total) values (${chave}, now(), 1)
    on conflict (chave) do update set
      total = case when limites.inicio < now() - make_interval(secs => ${segundos}) then 1 else limites.total + 1 end,
      inicio = case when limites.inicio < now() - make_interval(secs => ${segundos}) then now() else limites.inicio end
    returning total`;
  return r.total <= max;
}
