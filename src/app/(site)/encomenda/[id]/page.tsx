import Link from "next/link";
import { notFound } from "next/navigation";
import { Enviar, Form } from "@/components/Form";
import { Transferencia } from "@/components/Transferencia";
import { cancelarEncomenda } from "@/acoes/loja";
import { q } from "@/lib/db";
import { ESTADOS_ENCOMENDA, kz, UNIDADES } from "@/lib/formato";
import { fmtDataHora } from "@/lib/datas";
import { entidade } from "@/lib/proxypay";
import { exigirLogin } from "@/lib/sessao";
export const metadata = { title: "Encomenda" };
type O = { id: string; number: number; status: string; payment_method: string; total_kz: number; pickup_unit: string; proof_id: string | null; gateway_ref: string | null; created_at: Date };
const TXT: Record<string, string> = { aguarda_pagamento: "A encomenda está registada e os artigos estão reservados. Falta o pagamento.", em_validacao: "A equipa está a confirmar a transferência.", pago: "Pagamento confirmado. Avisamos-te quando estiver pronta.", pronto: "Já podes levantar a tua encomenda.", entregue: "Encomenda entregue. Bom treino!", cancelado: "Esta encomenda foi cancelada." };
export default async function Encomenda({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, u = await exigirLogin(`/encomenda/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [o] = await q<O>`select * from orders where id=${id} and user_id=${u.id}`; if (!o) notFound();
  const it = await q<{ id: string; name: string; qty: number; price_kz: number }>`select * from order_items where order_id=${o.id}`;
  const aberta = ["aguarda_pagamento", "em_validacao"].includes(o.status);
  return (
    <div className="faixa pb-12 pt-7 md:py-12 lg:py-16"><p className="etiqueta">{ESTADOS_ENCOMENDA[o.status]}</p><h1 className="titulo mt-3 text-3xl md:text-4xl">Encomenda n.º {o.number}</h1><p className="mt-3 text-lg">{TXT[o.status]}</p>
      <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-[1.45fr_1fr] md:gap-8">
        <div className="grid min-w-0 content-start gap-6">
          {o.payment_method === "transferencia" && aberta && <Transferencia tipo="encomenda" alvo={o.id} total={o.total_kz} descritivo={`Encomenda ${o.number}`} enviado={o.status === "em_validacao"} />}
          {o.payment_method === "tpa" && aberta && <section className="painel"><h2 className="text-xl">Paga no ginásio</h2><p className="mt-2">Diz o número {o.number} na receção e paga {kz(o.total_kz)} no TPA.</p></section>}
          {o.payment_method === "referencia" && aberta && <section className="painel"><h2 className="text-xl">Referência Multicaixa</h2>{o.gateway_ref ? <dl className="num mt-3 grid gap-1 text-lg"><div>Entidade: <strong>{entidade()}</strong></div><div>Referência: <strong>{o.gateway_ref}</strong></div><div>Valor: <strong>{kz(o.total_kz)}</strong></div></dl> : <p className="mt-2">Não foi possível gerar a referência. Fala com a equipa para pagar de outra forma.</p>}</section>}
          {o.status === "aguarda_pagamento" && <Form acao={cancelarEncomenda} confirmar="Cancelar esta encomenda?" className=""><input type="hidden" name="alvo" value={o.id} /><Enviar className="btn btn-linha">Cancelar encomenda</Enviar></Form>}
          <Link className="ligacao" href="/app/encomendas">Ver todas as encomendas</Link>
        </div>
        <div className="painel self-start"><h2 className="text-xl">Resumo</h2><p className="dica">{fmtDataHora(o.created_at)}</p><ul className="mt-3">{it.map((i) => <li key={i.id} className="flex justify-between gap-4 border-b border-linha py-2.5"><span>{i.qty} × {i.name}</span><span className="num whitespace-nowrap">{kz(i.qty * i.price_kz)}</span></li>)}</ul><p className="mt-3 flex justify-between font-bold"><span>Total</span><span className="num">{kz(o.total_kz)}</span></p><p className="mt-4">Levantamento: {UNIDADES[o.pickup_unit]}</p></div>
      </div></div>
  );
}
