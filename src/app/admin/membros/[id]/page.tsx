import { notFound } from "next/navigation";
import { Titulo, Vazio } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { Grafico } from "@/components/Grafico";
import { mudarPapel, registarAdesao } from "@/acoes/admin";
import { fmtDia, hojeEm, segunda } from "@/lib/datas";
import { q } from "@/lib/db";
import { OBJETIVOS, type Objetivo } from "@/lib/fitness";
import { ESTADOS_ADESAO, kz, num } from "@/lib/formato";
import { exigirPapel } from "@/lib/sessao";
import { planos } from "@/lib/site";
export const metadata = { title: "Membro" };
export default async function M({ params }: { params: Promise<{ id: string }> }) {
  const u = await exigirPapel("admin"), { id } = await params;
  const [m] = await q<{ id: string; name: string; email: string; role: string; phone: string | null; share_progress: boolean | null }>`select u.id, u.name, u.email, u.role, p.phone, p.share_progress from "user" u left join profiles p on p.user_id=u.id where u.id=${id}`; if (!m) notFound();
  const [ad, ds, pl] = await Promise.all([q<{ id: string; plan_name: string; price_kz: number; fee_kz: number; status: string; starts_on: string | null; ends_on: string | null }>`select * from memberships where user_id=${id} order by created_at desc`, q<{ day: string; title: string; mandatory: boolean; completed_at: Date | null }>`select m.day, c.title, m.mandatory, m.completed_at from member_challenges m join challenges c on c.id=m.challenge_id where m.user_id=${id} order by m.day desc limit 20`, planos()]);
  // peso e metas só saem da base quando o membro autorizou a partilha
  const w = m.share_progress ? await q<{ day: string; kg: number }>`select w.day, w.kg from weights w join profiles p on p.user_id=w.user_id and p.share_progress where w.user_id=${id} order by w.day` : [], [g] = m.share_progress ? await q<{ goal: Objetivo; target_weight_kg: number; kcal_target: number; protein_target: number }>`select goal, target_weight_kg, kcal_target, protein_target from profiles where user_id=${id} and share_progress` : [];
  return <><Titulo texto={<>{m.email}{m.phone && `, ${m.phone}`}</>}>{m.name}</Titulo><div className="grid items-start gap-5 lg:grid-cols-2 [&>*]:min-w-0">
    <section className="painel"><h2 className="mb-4 text-xl">Registar adesão paga na receção</h2><Form acao={registarAdesao} limpar className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="membro" value={m.id} /><Campo nome="plano" rotulo="Plano" className="sm:col-span-2" opcoes={[["", "Escolhe o plano"], ...pl.map((x) => [x.id, `${x.name}: ${kz(x.price_kz)}`] as [string, string])] as [string, string][]} /><Campo nome="valor" rotulo="Valor pago pelo plano (Kz)" inputMode="numeric" /><Campo nome="inscricao" rotulo="Inscrição paga (Kz)" inputMode="numeric" defaultValue="0" /><Campo nome="inicio" rotulo="Começa em" type="date" defaultValue={hojeEm()} /><div className="self-end"><Enviar>Registar adesão</Enviar></div></Form></section>
    <section className="painel overflow-x-auto"><h2 className="mb-2 text-xl">Adesões</h2>{ad.length ? <table className="tabela pilha"><tbody>{ad.map((x) => <tr key={x.id}><td data-r="Plano">{x.plan_name}</td><td className="num" data-r="Valor">{kz(x.price_kz + x.fee_kz)}</td><td data-r="Estado">{ESTADOS_ADESAO[x.status]}</td><td className="whitespace-nowrap" data-r="Período">{x.starts_on && `${fmtDia(x.starts_on)} a ${fmtDia(x.ends_on!)}`}</td></tr>)}</tbody></table> : <Vazio titulo="Sem adesões." />}</section>
    <section className="painel"><h2 className="mb-2 text-xl">Progresso</h2>{g ? <><p>{OBJETIVOS[g.goal]}. Alvo: {num(g.target_weight_kg, 1)} kg. Metas: {num(g.kcal_target)} kcal e {num(g.protein_target)} g de proteína.</p>{w.length > 1 && <div className="mt-4"><Grafico titulo="Peso" unidade="kg" dados={w.map((x) => ({ day: x.day, v: x.kg }))} /></div>}</> : <p>Este membro não autorizou a equipa a ver o peso e as metas.</p>}</section>
    <section className="painel"><h2 className="mb-2 text-xl">Últimos desafios</h2>{ds.length ? <ul>{ds.map((x) => <li key={x.day} className="flex justify-between gap-3 border-b border-linha py-2"><span>{fmtDia(x.day)}: {x.title}</span><span className={`etiqueta ${x.completed_at ? "ok" : ""}`}>{x.completed_at ? "Concluído" : !x.mandatory ? "Opcional" : x.day >= segunda(hojeEm()) ? "Por concluir" : "Não feito"}</span></li>)}</ul> : <Vazio titulo="Sem participação." />}</section>
    {m.id !== u.id && <section className="painel"><h2 className="mb-1 text-xl">Papel na equipa</h2><p className="mb-4 text-tinta2">A administração vê tudo. O treinador gere desafios e vê a participação.</p><Form acao={mudarPapel} confirmar="Mudar o papel desta conta?" className="flex flex-wrap items-end gap-3"><input type="hidden" name="membro" value={m.id} /><Campo nome="papel" rotulo="Papel" defaultValue={m.role} opcoes={[["membro", "Membro"], ["treinador", "Treinador"], ["admin", "Administração"]]} /><Enviar className="btn btn-linha">Mudar papel</Enviar></Form></section>}
  </div></>;
}
