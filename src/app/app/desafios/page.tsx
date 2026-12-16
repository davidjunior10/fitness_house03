import { Titulo, Vazio } from "@/components/App";
import { Barra } from "@/components/Barra";
import { Enviar, Form } from "@/components/Form";
import { concluirDesafio } from "@/acoes/membro";
import { fmtDia, segunda } from "@/lib/datas";
import { CATEGORIAS, desafiosDe, DIFICULDADES, entradaDe } from "@/lib/desafios";
import { podeConcluir, semanaDe, sequencia } from "@/lib/desafios-regras";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Desafios diários" };
export default async function Desafios() {
  const { p, hoje } = await exigirMembro(), ds = await desafiosDe(p, hoje), ent = entradaDe(p), dias = ds.map((d) => ({ day: d.day, feito: !!d.completed_at })), s = semanaDe(dias, hoje, ent), seq = sequencia(dias, hoje);
  const d = ds.find((x) => x.day === hoje), pend = ds.filter((x) => x.mandatory && !x.completed_at && x.day < hoje && podeConcluir(x.day, hoje, ent)), hist = ds.filter((x) => x.day < hoje), fim = ds.filter((x) => !x.mandatory && x.completed_at).length;
  return (
    <>
      <Titulo texto="De segunda a sexta o desafio é obrigatório. Ao fim de semana fazes se quiseres, e não fazer nunca conta como falha.">Desafios diários</Titulo>
      {!d ? <div className="painel"><Vazio titulo="Ainda não há desafios.">A equipa vai publicar os primeiros em breve.</Vazio></div> : <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="painel"><p className="flex flex-wrap gap-2"><span className="etiqueta">{d.mandatory ? "Obrigatório" : "Opcional"}</span><span className="etiqueta">{CATEGORIAS[d.category]}</span><span className="etiqueta">{DIFICULDADES[d.difficulty]}</span><span className="etiqueta">{d.minutes} min</span></p>
          <h2 className="mt-3 text-3xl font-extrabold">{d.title}</h2><p className="mt-2 text-lg">{d.description}</p><h3 className="mt-5 font-bold">Como fazer</h3><p className="mt-1 max-w-[65ch]">{d.instructions}</p><h3 className="mt-4 font-bold">Conta como feito</h3><p className="mt-1">{d.criteria}</p>
          <Form acao={concluirDesafio} className="mt-6 flex flex-wrap items-center gap-3" key={String(!!d.completed_at)}><input type="hidden" name="dia" value={hoje} />{d.completed_at ? <><input type="hidden" name="desfazer" value="1" /><span className="etiqueta ok !text-base">Concluído hoje</span><Enviar className="btn btn-linha btn-p">Desfazer</Enviar></> : <Enviar>Marcar como feito</Enviar>}</Form>
          <p className="dica mt-4">Para se sentires dor, tonturas ou falta de ar. Se tens alguma lesão, fala com a equipa antes.</p></section>
        <section className="escuro rounded-lg bg-borracha p-5 text-white sm:p-7"><h2 className="text-xl">Esta semana</h2><div className="my-5"><Barra escuro dias={s.dias.map((x) => x.estado)} titulo={`${s.feitos} de ${s.total} desafios obrigatórios concluídos`} /></div>
          <dl className="num grid gap-2">{[["Cumprimento semanal", s.pct == null ? "Começa na segunda-feira" : `${s.pct}%`], ["Sequência atual", `${seq} ${seq === 1 ? "dia" : "dias"}`], ["Desafios concluídos", String(dias.filter((x) => x.feito).length)], ["Bónus de fim de semana", String(fim)]].map(([a, b]) => <div key={a} className="flex justify-between gap-3 border-t border-aco pt-2"><dt>{a}</dt><dd className="font-bold">{b}</dd></div>)}</dl></section></div>}
      {pend.length > 0 && <section className="painel mt-5"><h2 className="text-xl">Por concluir desta semana</h2><p className="text-tinta2">Se os fizeste, ainda os podes marcar até domingo.</p><ul className="mt-3">{pend.map((x) => <li key={x.day} className="flex flex-wrap items-center justify-between gap-3 border-t border-linha py-3"><span><strong>{x.title}</strong><br /><span className="dica">{fmtDia(x.day, { weekday: "long", day: "numeric", month: "long" })}</span></span><Form acao={concluirDesafio} className=""><input type="hidden" name="dia" value={x.day} /><Enviar className="btn btn-linha btn-p">Marcar como feito</Enviar></Form></li>)}</ul></section>}
      {hist.length > 0 && <section className="painel mt-5 overflow-x-auto"><h2 className="mb-3 text-xl">Histórico</h2><table className="tabela"><thead><tr><th>Dia</th><th>Desafio</th><th>Estado</th></tr></thead><tbody>{hist.slice(0, 60).map((x) => <tr key={x.day}><td className="whitespace-nowrap">{fmtDia(x.day)}</td><td>{x.title}</td><td>{x.completed_at ? <span className="etiqueta ok">Concluído</span> : !x.mandatory ? <span className="etiqueta">Opcional</span> : x.day >= segunda(hoje) ? <span className="etiqueta aviso">Por concluir</span> : <span className="etiqueta mau">Não feito</span>}</td></tr>)}</tbody></table></section>}
    </>
  );
}
