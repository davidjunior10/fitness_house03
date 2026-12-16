import { Titulo, Vazio } from "@/components/App";
import { Grafico } from "@/components/Grafico";
import { segunda, somar } from "@/lib/datas";
import { q } from "@/lib/db";
import { desafiosDe } from "@/lib/desafios";
import { totaisPorDia } from "@/lib/nutricao";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Gráficos de progresso" };
export default async function Progresso({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const s = await searchParams, { u, p, hoje } = await exigirMembro(), N = [30, 90, 365].find((x) => String(x) === s.dias) ?? 90, de = somar(hoje, 1 - N);
  const [w, m, t, ds] = await Promise.all([q<{ day: string; kg: number }>`select day, kg from weights where user_id=${u.id} and day>=${de} order by day`, q<{ day: string; waist_cm: number | null; arm_cm: number | null }>`select day, waist_cm, arm_cm from measurements where user_id=${u.id} and day>=${de} order by day`, totaisPorDia(u.id, de, hoje), desafiosDe(p, hoje)]);
  const sem = new Map<string, [number, number]>(); for (const d of ds) if (d.mandatory && d.day >= de) { const s = segunda(d.day), a = sem.get(s) ?? [0, 0]; a[1]++; if (d.completed_at) a[0]++; sem.set(s, a); }
  const G: [string, React.ReactNode][] = [
    ["Peso", w.length > 1 && <Grafico titulo="Peso" unidade="kg" meta={p.target_weight_kg} metaRotulo="Alvo" dados={w.map((x) => ({ day: x.day, v: x.kg }))} />],
    ["Cintura", m.filter((x) => x.waist_cm).length > 1 && <Grafico titulo="Cintura" unidade="cm" dados={m.filter((x) => x.waist_cm).map((x) => ({ day: x.day, v: x.waist_cm }))} />],
    ["Braço", m.filter((x) => x.arm_cm).length > 1 && <Grafico titulo="Braço" unidade="cm" dados={m.filter((x) => x.arm_cm).map((x) => ({ day: x.day, v: x.arm_cm }))} />],
    ["Desafios obrigatórios cumpridos por semana", sem.size > 0 && <Grafico tipo="colunas" titulo="Cumprimento" unidade="%" casas={0} dados={[...sem].sort().map(([day, [a, b]]) => ({ day, v: Math.round((a / b) * 100) }))} />],
    ["Proteína por dia", t.length > 1 && <Grafico titulo="Proteína" unidade="g" casas={0} meta={p.protein_target} dados={t.map((x) => ({ day: x.day, v: x.protein }))} />],
    ["Calorias por dia", t.length > 1 && <Grafico titulo="Calorias" unidade="kcal" casas={0} meta={p.kcal_target} dados={t.map((x) => ({ day: x.day, v: x.kcal }))} />],
  ];
  return <><Titulo texto="Cada gráfico tem a sua escala. Lê-os em conjunto: peso, medidas e treino contam partes diferentes da história." accao={<nav aria-label="Período" className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1">{[[30, "30 dias"], [90, "3 meses"], [365, "1 ano"]].map(([d, r]) => <a key={d} href={`?dias=${d}`} aria-current={N === d ? "true" : undefined} className="btn btn-linha btn-p aria-[current=true]:!bg-tinta aria-[current=true]:!text-white">{r}</a>)}</nav>}>Gráficos de progresso</Titulo>
    <div className="grid gap-4 md:grid-cols-2 md:gap-5">{G.map(([n, g]) => <section key={n} className="painel min-w-0"><h2 className="mb-3 text-xl">{n}</h2>{g || <Vazio titulo="Ainda faltam registos.">Com dois registos neste período já desenhamos a linha.</Vazio>}</section>)}</div></>;
}
