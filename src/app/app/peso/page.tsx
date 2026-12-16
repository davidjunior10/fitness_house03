import { Titulo } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { Grafico } from "@/components/Grafico";
import { apagarRegisto, registarPeso } from "@/acoes/membro";
import { fmtDia } from "@/lib/datas";
import { q } from "@/lib/db";
import { progresso } from "@/lib/fitness";
import { num, sinal } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Peso" };
export default async function Peso() {
  const { u, p, hoje } = await exigirMembro(), w = await q<{ id: string; day: string; kg: number; note: string | null }>`select * from weights where user_id=${u.id} order by day desc limit 400`, g = progresso(p.start_weight_kg, w[0].kg, p.target_weight_kg, p.goal);
  return (
    <>
      <Titulo texto="O peso na balança junta músculo, gordura e água. Subir ou descer não diz, por si só, se ganhaste músculo: compara com as medidas e com a força no treino.">Peso</Titulo>
      <div className="grid items-start gap-5 md:grid-cols-[1fr_1.35fr] lg:grid-cols-[1fr_1.7fr] [&>*]:min-w-0">
        <section className="painel"><h2 className="mb-4 text-xl">Registar peso</h2><Form acao={registarPeso} limpar key={w[0].id + w[0].kg}><Campo nome="kg" rotulo="Peso (kg)" inputMode="decimal" placeholder={num(w[0].kg, 1)} /><Campo nome="dia" rotulo="Dia" type="date" defaultValue={hoje} max={hoje} /><Campo nome="nota" rotulo="Nota (opcional)" maxLength={200} /><div><Enviar>Guardar peso</Enviar></div></Form><p className="dica mt-4">Pesa-te à mesma hora e nas mesmas condições. Um registo no mesmo dia substitui o anterior.</p></section>
        <section className="painel"><dl className="num mb-4 flex flex-wrap gap-x-8 gap-y-2">{[["Atual", `${num(w[0].kg, 1)} kg`], ["Desde o início", `${sinal(g.variacao) || "0"} kg`], ["Até ao alvo", `${num(g.falta, 1)} kg`]].map(([a, b]) => <div key={a}><dt className="dica">{a}</dt><dd className="text-xl font-bold">{b}</dd></div>)}</dl><Grafico titulo="Peso" unidade="kg" meta={p.target_weight_kg} metaRotulo="Alvo" dados={[...w].reverse().map((x) => ({ day: x.day, v: x.kg }))} /></section>
      </div>
      <section className="painel mt-5 overflow-x-auto"><h2 className="mb-2 text-xl">Registos</h2><table className="tabela"><thead><tr><th>Dia</th><th>Peso</th><th>Nota</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{w.slice(0, 60).map((x) => <tr key={x.id}><td>{fmtDia(x.day, { day: "numeric", month: "short", year: "numeric" })}</td><td>{num(x.kg, 1)} kg</td><td>{x.note}</td><td><Form acao={apagarRegisto} confirmar="Apagar este registo?" className=""><input type="hidden" name="tipo" value="peso" /><input type="hidden" name="id" value={x.id} /><Enviar className="btn btn-p underline">Apagar</Enviar></Form></td></tr>)}</tbody></table></section>
    </>
  );
}
