import { Titulo, Vazio } from "@/components/App";
import { Enviar, Form } from "@/components/Form";
import { mudarEncomenda } from "@/acoes/admin";
import { fmtDataHora } from "@/lib/datas";
import { q } from "@/lib/db";
import { ESTADOS_ENCOMENDA, kz, UNIDADES } from "@/lib/formato";
import { exigirPapel } from "@/lib/sessao";
export const metadata = { title: "Encomendas" };
type O = { id: string; number: number; name: string | null; status: string; payment_method: string; total_kz: number; pickup_unit: string; phone: string; note: string | null; proof_id: string | null; created_at: Date; itens: { n: string; q: number }[] };
const PAG: Record<string, string> = { transferencia: "Transferência", tpa: "TPA", referencia: "Referência" };
const ACOES: Record<string, [string, string][]> = { aguarda_pagamento: [["pago", "Confirmar pagamento"], ["cancelado", "Cancelar"]], em_validacao: [["pago", "Confirmar pagamento"], ["aguarda_pagamento", "Recusar comprovativo"], ["cancelado", "Cancelar"]], pago: [["pronto", "Pronta a levantar"], ["cancelado", "Cancelar"]], pronto: [["entregue", "Marcar como entregue"], ["cancelado", "Cancelar"]] };
const PERG: Record<string, string> = { pago: "Confirmas que o pagamento foi recebido?", cancelado: "Cancelar a encomenda e devolver os artigos ao stock?" };
export default async function P({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  await exigirPapel("admin"); const s = (await searchParams).estado, e = s && s in ESTADOS_ENCOMENDA ? s : null;
  const o = await q<O>`select o.*, u.name, (select json_agg(json_build_object('n', name, 'q', qty)) from order_items where order_id=o.id) itens from orders o left join "user" u on u.id=o.user_id where ${e}::text is null or o.status=${e} order by (o.status='em_validacao') desc, o.created_at desc limit 200`;
  return <><Titulo texto="Confirma o dinheiro na conta ou no TPA antes de dares o pagamento como recebido.">Encomendas</Titulo>
    <nav aria-label="Estados" className="mb-4 flex gap-2 overflow-x-auto pb-1">{[["", "Todas"], ...Object.entries(ESTADOS_ENCOMENDA)].map(([k, n]) => <a key={k} href={k ? `?estado=${k}` : "?"} aria-current={(e ?? "") === k ? "true" : undefined} className="btn btn-linha btn-p whitespace-nowrap aria-[current=true]:!bg-tinta aria-[current=true]:!text-white">{n}</a>)}</nav>
    <section className="painel">{o.length ? <ul>{o.map((x) => <li key={x.id} className="flex flex-wrap items-end justify-between gap-4 border-b border-linha py-4"><div><p className="flex flex-wrap items-center gap-2"><strong>N.º {x.number}</strong><span className={`etiqueta ${x.status === "em_validacao" ? "aviso" : ["pago", "pronto", "entregue"].includes(x.status) ? "ok" : ""}`}>{ESTADOS_ENCOMENDA[x.status]}</span><span className="num font-bold">{kz(x.total_kz)}</span></p><p>{x.name ?? "Conta apagada"}{x.phone && `, ${x.phone}`}. {PAG[x.payment_method]}. {UNIDADES[x.pickup_unit]}</p><p>{x.itens.map((i) => `${i.q} × ${i.n}`).join(", ")}</p>{x.note && <p className="dica">Nota: {x.note}</p>}<p className="dica">{fmtDataHora(x.created_at)}{x.proof_id && <> <a className="underline" href={`/media/${x.proof_id}`} target="_blank" rel="noopener">Ver comprovativo</a></>}</p></div>
      <div className="flex flex-wrap gap-2">{(ACOES[x.status] ?? []).map(([v, n], i) => <Form key={v} acao={mudarEncomenda} confirmar={PERG[v]} className=""><input type="hidden" name="id" value={x.id} /><input type="hidden" name="para" value={v} /><Enviar className={`btn btn-p ${i ? "btn-linha" : "btn-fh"}`}>{n}</Enviar></Form>)}</div></li>)}</ul> : <Vazio titulo="Nenhuma encomenda aqui." />}</section></>;
}
