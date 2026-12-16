import Link from "next/link";
import { Titulo, Vazio } from "@/components/App";
import { fmtDataHora } from "@/lib/datas";
import { q } from "@/lib/db";
import { ESTADOS_ENCOMENDA, kz } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Encomendas" };
export default async function E() {
  const { u } = await exigirMembro(), o = await q<{ id: string; number: number; status: string; total_kz: number; created_at: Date }>`select * from orders where user_id=${u.id} order by created_at desc`;
  return <><Titulo>Encomendas</Titulo><section className="painel">{o.length ? <ul>{o.map((x) => <li key={x.id}><Link href={`/encomenda/${x.id}`} className="flex flex-wrap items-center justify-between gap-3 border-b border-linha py-4 hover:underline"><span><strong>N.º {x.number}</strong><br /><span className="dica">{fmtDataHora(x.created_at)}</span></span><span className="etiqueta">{ESTADOS_ENCOMENDA[x.status]}</span><span className="num font-bold">{kz(x.total_kz)}</span></Link></li>)}</ul> : <Vazio titulo="Ainda não fizeste encomendas." href="/loja" acao="Ver a loja">O que comprares na loja aparece aqui, com o estado do pagamento e do levantamento.</Vazio>}</section></>;
}
