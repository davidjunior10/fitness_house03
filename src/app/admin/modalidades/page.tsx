import { Titulo } from "@/components/App";
import { Caixa, Campo, Enviar, Form } from "@/components/Form";
import { guardarServico } from "@/acoes/admin";
import { q } from "@/lib/db";
import { exigirPapel } from "@/lib/sessao";
import type { Servico } from "@/lib/site";
export const metadata = { title: "Modalidades" };
export default async function P() {
  await exigirPapel("admin"); const s = await q<Servico>`select * from services order by sort`;
  return <><Titulo>Modalidades</Titulo><section className="painel">{s.map((x) => <details key={x.id} className="border-b border-linha"><summary className="flex min-h-14 items-center justify-between gap-3"><strong>{x.name}</strong>{!x.active && <span className="etiqueta">Oculta</span>}</summary><Form acao={guardarServico} className="grid gap-4 py-4 sm:grid-cols-[1fr_8rem]"><input type="hidden" name="id" value={x.id} /><Campo nome="nome" rotulo="Nome" defaultValue={x.name} /><Campo nome="ordem" rotulo="Ordem" inputMode="numeric" defaultValue={String(x.sort)} /><Campo nome="resumo" rotulo="Resumo" defaultValue={x.summary} className="sm:col-span-2" /><Campo nome="descricao" rotulo="Descrição" area defaultValue={x.description} className="sm:col-span-2" /><Caixa nome="ativo" defaultChecked={x.active}>Visível no site</Caixa><div className="sm:col-span-2"><Enviar>Guardar modalidade</Enviar></div></Form></details>)}</section></>;
}
