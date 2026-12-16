import { Titulo } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { guardarMetas, guardarObjetivo } from "@/acoes/membro";
import { fmtDataHora, idade } from "@/lib/datas";
import { q } from "@/lib/db";
import { OBJETIVOS, sugerirMetas, type Objetivo } from "@/lib/fitness";
import { num } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Objetivos" };
export default async function Objetivos() {
  const { u, p, hoje } = await exigirMembro(), [[w], h] = await Promise.all([q<{ kg: number }>`select kg from weights where user_id=${u.id} order by day desc limit 1`, q<{ id: string; goal: Objetivo; target_weight_kg: number; created_at: Date }>`select * from goal_history where user_id=${u.id} order by created_at desc limit 20`]);
  const s = sugerirMetas({ peso: w.kg, altura: p.height_cm, idade: idade(p.birth_date, hoje), sexo: p.sex, atividade: p.activity, objetivo: p.goal });
  return (
    <>
      <Titulo>Objetivos</Titulo>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className="painel"><h2 className="mb-4 text-xl">O que queres atingir</h2><Form acao={guardarObjetivo}><Campo nome="objetivo" rotulo="Objetivo" defaultValue={p.goal} opcoes={Object.entries(OBJETIVOS) as [string, string][]} /><Campo nome="alvo" rotulo="Peso-alvo (kg)" inputMode="decimal" defaultValue={num(p.target_weight_kg, 1)} dica={`Peso atual: ${num(w.kg, 1)} kg. Ao mudares o objetivo, o progresso recomeça a partir daqui.`} /><div><Enviar>Guardar objetivo</Enviar></div></Form></section>
        <section className="painel"><h2 className="text-xl">Metas diárias</h2><p className="mb-4 text-tinta2">{p.targets_custom ? "Estás a usar metas definidas por ti." : "Estás a usar as metas sugeridas."}</p>
          <Form acao={guardarMetas} className="grid grid-cols-2 gap-4" key={`${p.kcal_target}-${p.protein_target}-${p.targets_custom}`}><Campo nome="kcal" rotulo="Calorias (kcal)" inputMode="numeric" defaultValue={String(p.kcal_target ?? "")} /><Campo nome="proteina" rotulo="Proteína (g)" inputMode="numeric" defaultValue={String(p.protein_target ?? "")} /><Campo nome="hidratos" rotulo="Hidratos (g)" inputMode="numeric" defaultValue={String(p.carbs_target ?? "")} /><Campo nome="gordura" rotulo="Gordura (g)" inputMode="numeric" defaultValue={String(p.fat_target ?? "")} /><div className="col-span-2 flex flex-wrap gap-3"><Enviar>Guardar metas</Enviar>{p.targets_custom && <Enviar className="btn btn-linha" name="repor" value="1">Usar as sugeridas</Enviar>}</div></Form></section>
        <section className="painel"><h2 className="text-xl">Como calculamos</h2><p className="num mt-2">O teu gasto em repouso é de cerca de {num(s.repouso)} kcal. Com a atividade que indicaste, a manutenção fica perto de {num(s.manutencao)} kcal. Para o teu objetivo, sugerimos {num(s.kcal)} kcal e {num(s.proteina)} g de proteína.</p><p className="mt-3">Usamos a equação de Mifflin-St Jeor, feita para adultos saudáveis. {p.sex ? "" : "Como não indicaste o sexo, usamos um valor intermédio. "}Pode falhar em 10% ou mais, sobretudo em pessoas muito musculadas, grávidas ou com doenças.</p><p className="mt-3 font-semibold">É informação geral, não aconselhamento médico ou nutricional.</p></section>
        <section className="painel"><h2 className="mb-2 text-xl">Histórico</h2><ul>{h.map((x) => <li key={x.id} className="flex justify-between gap-3 border-b border-linha py-2.5"><span>{OBJETIVOS[x.goal]}, {num(x.target_weight_kg, 1)} kg</span><span className="dica whitespace-nowrap">{fmtDataHora(x.created_at)}</span></li>)}</ul></section>
      </div>
    </>
  );
}
