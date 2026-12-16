import { Titulo } from "@/components/App";
import { Caixa, Campo, Enviar, Form } from "@/components/Form";
import { guardarPlano } from "@/acoes/admin";
import { q } from "@/lib/db";
import { kz } from "@/lib/formato";
import { exigirPapel } from "@/lib/sessao";
import type { Plano } from "@/lib/site";
export const metadata = { title: "Planos" };
export default async function P() {
  await exigirPapel("admin"); const pl = await q<Plano>`select * from plans order by sort`;
  const F = ({ p }: { p?: Plano }) => <Form acao={guardarPlano} limpar={!p} className="grid gap-4 sm:grid-cols-3">{p && <input type="hidden" name="id" value={p.id} />}<Campo nome="nome" rotulo="Nome" defaultValue={p?.name} /><Campo nome="descricao" rotulo="Descrição" defaultValue={p?.description} className="sm:col-span-2" /><Campo nome="preco" rotulo="Preço (Kz)" inputMode="numeric" defaultValue={p && String(p.price_kz)} /><Campo nome="meses" rotulo="Duração (meses)" inputMode="numeric" defaultValue={p && String(p.months)} /><Campo nome="poupanca" rotulo="Poupança (opcional)" defaultValue={p?.saving ?? ""} /><Campo nome="ordem" rotulo="Ordem" inputMode="numeric" defaultValue={String(p?.sort ?? pl.length)} /><div className="sm:col-span-2"><Caixa nome="ativo" defaultChecked={p?.active ?? true}>Visível</Caixa><Caixa nome="destaque" defaultChecked={p?.featured}>Em destaque</Caixa><Caixa nome="familia" defaultChecked={p?.family_discount}>Aceita o desconto família de 10%</Caixa></div><div className="sm:col-span-3"><Enviar>Guardar plano</Enviar></div></Form>;
  return <><Titulo texto="Mudar um preço só afeta os pedidos novos.">Planos</Titulo><section className="painel">{pl.map((p) => <details key={p.id} className="border-b border-linha"><summary className="flex min-h-14 items-center justify-between gap-3"><strong>{p.name}</strong><span className="num">{kz(p.price_kz)}{!p.active && ", oculto"}</span></summary><div className="py-4"><F p={p} /></div></details>)}<h2 className="mb-4 mt-8 text-xl">Novo plano</h2><F /></section></>;
}
