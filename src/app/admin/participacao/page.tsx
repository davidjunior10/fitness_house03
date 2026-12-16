import { Titulo, Vazio } from "@/components/App";
import { Grafico } from "@/components/Grafico";
import { hojeEm, segunda, somar } from "@/lib/datas";
import { q } from "@/lib/db";
import { exigirPapel } from "@/lib/sessao";
export const metadata = { title: "Participação" };
export default async function P() {
  await exigirPapel("admin", "treinador"); const h = hojeEm(), s = segunda(h), de = somar(s, -7 * 11);
  const [sem, m] = await Promise.all([q<{ s: string; p: number }>`select date_trunc('week', day)::date s, round(100.0*count(completed_at)/count(*))::int p from member_challenges where mandatory and day between ${de} and ${h} group by 1 order by 1`,
    q<{ id: string; name: string; f: number; t: number; b: number; u: string | null }>`select u.id, u.name, count(*) filter (where c.mandatory and c.completed_at is not null and c.day>=${s}) f, count(*) filter (where c.mandatory and c.day>=${s}) t, count(*) filter (where not c.mandatory and c.completed_at is not null) b, max(c.day) filter (where c.completed_at is not null) u from profiles p join "user" u on u.id=p.user_id left join member_challenges c on c.user_id=u.id and c.day<=${h} group by u.id order by f desc, u.name limit 300`]);
  return <><Titulo texto="Só contam os dias obrigatórios em que o membro abriu a aplicação ou já tinha desafio atribuído.">Participação</Titulo><div className="grid gap-5"><section className="painel"><h2 className="mb-3 text-xl">Cumprimento por semana</h2>{sem.length ? <Grafico tipo="colunas" titulo="Cumprimento" unidade="%" casas={0} dados={sem.map((x) => ({ day: x.s, v: x.p }))} /> : <Vazio titulo="Ainda sem participação." />}</section>
    <section className="painel overflow-x-auto"><h2 className="mb-2 text-xl">Por membro</h2>{m.length ? <table className="tabela pilha"><thead><tr><th>Membro</th><th>Obrigatórios esta semana</th><th>Bónus de fim de semana</th><th>Último concluído</th></tr></thead><tbody>{m.map((x) => <tr key={x.id}><td data-r="Membro">{x.name}</td><td data-r="Esta semana">{x.t ? `${x.f} de ${x.t}` : "Sem registos"}</td><td data-r="Bónus">{x.b}</td><td data-r="Último">{x.u ?? "Nenhum"}</td></tr>)}</tbody></table> : <Vazio titulo="Ainda não há membros com perfil." />}</section></div></>;
}
