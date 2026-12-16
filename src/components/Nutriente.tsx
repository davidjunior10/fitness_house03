import Link from "next/link";
import { Medidor, Titulo, Vazio } from "./App";
import { Grafico } from "./Grafico";
import { somar } from "@/lib/datas";
import { num } from "@/lib/formato";
import { itensDoDia, totaisPorDia } from "@/lib/nutricao";
import { exigirMembro } from "@/lib/sessao";
export async function Nutriente({ campo }: { campo: "protein" | "kcal" }) {
  const { u, p, hoje } = await exigirMembro(), de = somar(hoje, -29), [it, tt] = await Promise.all([itensDoDia(u.id, hoje), totaisPorDia(u.id, de, hoje)]);
  const prot = campo === "protein", un = prot ? "g" : "kcal", meta = prot ? p.protein_target : p.kcal_target, v = it.reduce((a, i) => a + i[campo] * i.grams / 100, 0), falta = Math.max(0, (meta ?? 0) - v), med = tt.length ? tt.reduce((a, d) => a + d[campo], 0) / tt.length : 0;
  const top = [...it].sort((a, b) => b[campo] * b.grams - a[campo] * a.grams).slice(0, 6), m = new Map(tt.map((d) => [d.day, d[campo]]));
  return (
    <>
      <Titulo texto={prot ? "A proteína ajuda a recuperar do treino. A meta é uma referência, não uma obrigação médica." : "A meta vem do teu peso, altura, idade, atividade e objetivo. O gasto real varia de pessoa para pessoa."} accao={<Link href="/app/objetivos" className="btn btn-linha btn-p">Ajustar metas</Link>}>{prot ? "Proteína" : "Calorias"}</Titulo>
      <div className="grid gap-5 lg:grid-cols-[1fr_1.4fr]">
        <section className="painel"><h2 className="mb-4 text-xl">Hoje</h2><Medidor rotulo="Consumido" valor={v} meta={meta} unidade={un} /><p className="num mt-4 text-lg">{meta ? falta > 0 ? <>Faltam <strong>{num(falta)} {un}</strong> para a meta.</> : v > meta * 1.1 ? <>Passaste a meta em {num(v - meta)} {un}. Um dia não define o resultado.</> : "Meta atingida." : "Sem meta definida."}</p>
          {top.length > 0 && <><h3 className="mt-5 font-bold">De onde veio</h3><ul className="num mt-1">{top.map((i) => <li key={i.id} className="flex justify-between gap-3 border-b border-linha py-2"><span>{i.name}</span><span className="whitespace-nowrap">{num(i[campo] * i.grams / 100, 1)} {un}</span></li>)}</ul></>}<Link href="/app/scanner" className="btn btn-fh btn-p mt-5">Registar refeição</Link></section>
        <section className="painel"><h2 className="text-xl">Últimos 30 dias</h2>{tt.length ? <><p className="num mb-3 text-tinta2">Média nos {tt.length} {tt.length === 1 ? "dia registado" : "dias registados"}: {num(med)} {un}</p><Grafico tipo="colunas" titulo={prot ? "Proteína" : "Calorias"} unidade={un} casas={0} meta={meta} dados={Array.from({ length: 30 }, (_, i) => somar(de, i)).map((day) => ({ day, v: m.get(day) ?? null }))} /></> : <Vazio titulo="Ainda sem registos.">Quando registares refeições, o gráfico aparece aqui.</Vazio>}</section>
      </div>
    </>
  );
}
