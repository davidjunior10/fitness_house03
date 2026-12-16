import "server-only";
import { q } from "./db";
import { diasEntre, hojeEm, somar } from "./datas";
import type { Perfil } from "./fitness";
export const CATEGORIAS: Record<string, string> = { atividade: "Atividade física", forca: "Força", cardio: "Cardio", hidratacao: "Hidratação", nutricao: "Nutrição", recuperacao: "Recuperação", habitos: "Hábitos saudáveis" };
export const DIFICULDADES: Record<string, string> = { facil: "Fácil", medio: "Médio", dificil: "Difícil" };
export type Desafio = { id: string; title: string; description: string; instructions: string; criteria: string; category: string; difficulty: string; minutes: number; active: boolean };
export type DesafioDia = Desafio & { day: string; mandatory: boolean; completed_at: Date | null };
export const entradaDe = (p: Perfil) => hojeEm(p.timezone, new Date(p.created_at));
/**
 * Garante um desafio por dia até hoje. Ordem: agendado para o membro, agendado para todos, rotação da biblioteca.
 * Um agendamento feito pela equipa ainda substitui o de hoje se o membro não o tiver concluído.
 */
export async function desafiosDe(p: Perfil, hoje: string) {
  const entrada = entradaDe(p), de = diasEntre(entrada, hoje) > 90 ? somar(hoje, -90) : entrada > hoje ? hoje : entrada;
  await q`
    with ag as (select distinct on (s.day) s.day, s.challenge_id from challenge_schedule s join challenges c on c.id=s.challenge_id and c.active
        where (s.user_id=${p.user_id} or s.user_id is null) and s.day between ${de}::date and ${hoje}::date order by s.day, s.user_id nulls last),
      rot as (select id, row_number() over (order by md5(id::text))-1 rn, count(*) over () n from challenges where active)
    insert into member_challenges (user_id, day, challenge_id)
    select ${p.user_id}, g.d::date, coalesce(ag.challenge_id, rot.id) from generate_series(${de}::date, ${hoje}::date, interval '1 day') g(d)
      left join ag on ag.day=g.d::date left join rot on rot.rn=(g.d::date - date '2024-01-01') % rot.n
    where coalesce(ag.challenge_id, rot.id) is not null
    on conflict (user_id, day) do update set challenge_id=excluded.challenge_id
      where member_challenges.completed_at is null and member_challenges.day=${hoje}::date and exists (select 1 from ag where ag.day=excluded.day)`;
  return q<DesafioDia>`select c.*, m.day, m.mandatory, m.completed_at from member_challenges m join challenges c on c.id=m.challenge_id where m.user_id=${p.user_id} and m.day <= ${hoje} order by m.day desc limit 400`;
}
