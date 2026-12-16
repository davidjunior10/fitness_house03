import Link from "next/link";
import { Medidor, Titulo } from "@/components/App";
import { Barra } from "@/components/Barra";
import { Grafico } from "@/components/Grafico";
import { Enviar, Form } from "@/components/Form";
import { concluirDesafio } from "@/acoes/membro";
import { fmtDia, obrigatorio, segunda } from "@/lib/datas";
import { q } from "@/lib/db";
import { desafiosDe, entradaDe, DIFICULDADES } from "@/lib/desafios";
import { semanaDe, sequencia } from "@/lib/desafios-regras";
import { OBJETIVOS, progresso } from "@/lib/fitness";
import { num, sinal } from "@/lib/formato";
import { itensDoDia, somarItens } from "@/lib/nutricao";
import { exigirMembro } from "@/lib/sessao";
export default async function Geral() {
  const { u, p, hoje } = await exigirMembro();
  const [ds, pesos, it, tr, ad] = await Promise.all([desafiosDe(p, hoje), q<{ day: string; kg: number }>`select day, kg from weights where user_id=${u.id} order by day desc limit 60`, itensDoDia(u.id, hoje),
    q<{ n: number; m: number }>`select count(*) n, coalesce(sum(minutes),0) m from workouts where user_id=${u.id} and day>=${segunda(hoje)}`, q<{ plan_name: string; ends_on: string }>`select plan_name, ends_on from memberships where user_id=${u.id} and status='ativa' and ends_on>=${hoje} order by ends_on desc limit 1`]);
  const dias = ds.map((d) => ({ day: d.day, feito: !!d.completed_at })), s = semanaDe(dias, hoje, entradaDe(p)), seq = sequencia(dias, hoje), d = ds.find((x) => x.day === hoje), atual = pesos[0]?.kg ?? p.start_weight_kg, g = progresso(p.start_weight_kg, atual, p.target_weight_kg, p.goal), t = somarItens(it);
  return (
    <>
      <Titulo texto={fmtDia(hoje, { weekday: "long", day: "numeric", month: "long" })}>Olá, {u.name.split(" ")[0]}</Titulo>
      <div className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-[1.25fr_1fr] [&>*]:min-w-0">
        <section className="escuro md:max-lg:col-span-2 rounded-lg bg-borracha p-5 text-white sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl">A tua semana</h2><p className="num">{s.pct == null ? "Os dias obrigatórios começam na segunda-feira" : `${s.feitos} de ${s.total} dias obrigatórios (${s.pct}%)`}</p></div>
          <div className="mx-auto my-5 max-w-md"><Barra escuro dias={s.dias.map((x) => x.estado)} titulo={`Semana: ${s.feitos} de ${s.total} desafios obrigatórios concluídos`} /></div>
          <p>{seq ? `Sequência de ${seq} ${seq === 1 ? "dia obrigatório" : "dias obrigatórios"}.` : "Conclui um desafio para começares uma sequência."} Sábado e domingo são opcionais.</p>
        </section>
        <section className="painel flex flex-col md:max-lg:col-span-2">
          {d ? <><p className="flex flex-wrap gap-2"><span className="etiqueta">{obrigatorio(hoje) ? "Obrigatório" : "Opcional"}</span><span className="etiqueta">{DIFICULDADES[d.difficulty]}</span><span className="etiqueta">{d.minutes} min</span></p><h2 className="mt-3 text-2xl">{d.title}</h2><p className="mt-2">{d.description}</p><p className="mt-3"><strong>Conta como feito:</strong> {d.criteria}</p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">{d.completed_at ? <span className="etiqueta ok !text-base">Concluído hoje</span> : <Form acao={concluirDesafio} className=""><input type="hidden" name="dia" value={hoje} /><Enviar>Marcar como feito</Enviar></Form>}<Link href="/app/desafios" className="ligacao">Ver instruções</Link></div></> : <p>Ainda não há desafios na biblioteca. A equipa vai publicá-los em breve.</p>}
        </section>
        <section className="painel"><h2 className="text-xl">Hoje à mesa</h2><div className="mt-4 grid gap-4"><Medidor rotulo="Calorias" valor={t.kcal} meta={p.kcal_target} unidade="kcal" /><Medidor rotulo="Proteína" valor={t.protein} meta={p.protein_target} unidade="g" /><Medidor rotulo="Hidratos" valor={t.carbs} meta={p.carbs_target} unidade="g" /><Medidor rotulo="Gordura" valor={t.fat} meta={p.fat_target} unidade="g" /></div><div className="mt-5 flex flex-wrap gap-3"><Link className="btn btn-fh btn-p" href="/app/scanner">Registar refeição</Link><Link className="btn btn-linha btn-p" href="/app/diario">Diário</Link></div></section>
        <section className="painel"><h2 className="text-xl">{OBJETIVOS[p.goal]}</h2>
          <dl className="num mt-4 grid grid-cols-3 gap-3"><div><dt className="dica">Inicial</dt><dd className="text-lg font-bold">{num(p.start_weight_kg, 1)} kg</dd></div><div><dt className="dica">Atual</dt><dd className="text-lg font-bold">{num(atual, 1)} kg</dd></div><div><dt className="dica">Alvo</dt><dd className="text-lg font-bold">{num(p.target_weight_kg, 1)} kg</dd></div></dl>
          {g.pct != null ? <div className="mt-4"><p className="num flex justify-between"><span>{sinal(g.variacao)} kg desde o início</span><span>{g.pct}%</span></p><div className="barra mt-1.5"><i style={{ width: `${g.pct}%` }} /></div></div> : <p className="num mt-4">{sinal(g.variacao) || "0"} kg desde o início.</p>}
          {pesos.length > 1 && <div className="mt-4"><Grafico titulo="Peso" unidade="kg" dados={[...pesos].reverse().map((w) => ({ day: w.day, v: w.kg }))} /></div>}
          <Link href="/app/peso" className="btn btn-linha btn-p mt-4">Registar peso</Link></section>
        <section className="painel flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl">Treinos desta semana</h2><p className="num mt-1">{tr[0].n} {tr[0].n === 1 ? "treino" : "treinos"}, {tr[0].m} minutos</p></div><Link href="/app/treinos" className="btn btn-linha btn-p">Registar treino</Link></section>
        <section className="painel flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-xl">Plano do ginásio</h2><p className="mt-1">{ad[0] ? `${ad[0].plan_name}, até ${fmtDia(ad[0].ends_on, { day: "numeric", month: "long", year: "numeric" })}` : "Sem plano ativo neste site."}</p></div><Link href="/app/plano" className="btn btn-linha btn-p">{ad[0] ? "Ver plano" : "Escolher plano"}</Link></section>
      </div>
    </>
  );
}
