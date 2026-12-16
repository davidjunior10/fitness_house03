import Link from "next/link";
import { Package } from "lucide-react";
import { Enviar, Form } from "@/components/Form";
import { FotoProduto } from "@/components/Foto";
import { Quantidade } from "@/components/Quantidade";
import { quantidade } from "@/acoes/loja";
import { linhas } from "@/lib/loja";
import { kz } from "@/lib/formato";
export const metadata = { title: "Carrinho" };
export default async function Carrinho() {
  const ls = await linhas(), total = ls.reduce((a, l) => a + l.qty * l.price_kz, 0), n = ls.reduce((a, l) => a + l.qty, 0), problema = ls.some((l) => !l.active || l.stock < l.qty);
  return (
    <div className="faixa pb-10 pt-7 md:py-12 lg:py-16"><h1 className="titulo text-3xl md:text-4xl">Carrinho</h1>
      {!ls.length ? <div className="py-8"><p className="text-lg">Ainda não escolheste nada.</p><Link href="/loja" className="btn btn-fh mt-5 max-sm:w-full">Ver a loja</Link></div> : (
        <div className="mt-4 grid gap-x-10 gap-y-6 md:mt-8 md:grid-cols-[1.5fr_1fr] lg:grid-cols-[1.9fr_1fr]">
          <ul>{ls.map((l) => (
            <li key={l.product_id} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-linha py-5 lg:grid-cols-[7rem_minmax(0,1fr)]">
              <Link href={`/loja/${l.slug}`} tabIndex={-1} aria-hidden="true" className="grid aspect-square place-items-center self-start overflow-hidden rounded bg-white text-tinta2">{l.image ? <FotoProduto id={l.image} alt="" sizes="112px" className="size-full object-contain" /> : <Package size={28} />}</Link>
              <div className="min-w-0">
                <div className="flex items-start justify-between gap-3"><Link href={`/loja/${l.slug}`} className="-mb-3 min-h-11 min-w-0 py-0.5 font-bold leading-snug hover:underline">{l.name}</Link><strong className="num whitespace-nowrap py-0.5">{kz(l.qty * l.price_kz)}</strong></div>
                <p className="num dica">{kz(l.price_kz)} cada</p>
                {!l.active ? <p className="erro">Já não está disponível. Retira-o para continuar.</p> : l.stock < l.qty && <p className="erro">{l.stock ? `Só há ${l.stock} em stock.` : "Esgotou entretanto."}</p>}
                <div className="mt-3 flex flex-wrap items-start gap-x-3 gap-y-1">
                  {l.active && l.stock > 0 && <Form acao={quantidade} className="grid gap-1"><input type="hidden" name="produto" value={l.product_id} /><Quantidade auto inicial={l.qty} max={Math.max(1, Math.min(20, l.stock))} rotulo={`Quantidade de ${l.name}`} /></Form>}
                  <Form acao={quantidade} className=""><input type="hidden" name="produto" value={l.product_id} /><input type="hidden" name="qtd" value="0" /><Enviar className="btn btn-p !px-2 underline">Retirar<span className="sr-only"> {l.name}</span></Enviar></Form>
                </div>
              </div>
            </li>))}</ul>
          <div className="barra-acao md:painel md:self-start md:sticky md:top-24">
            <h2 className="text-xl max-md:sr-only">Resumo</h2>
            <div className="max-md:flex max-md:items-center max-md:gap-4">
              <p className="flex justify-between text-lg max-md:flex-col max-md:text-base max-md:leading-tight md:mt-4"><span>Total<span className="text-tinta2"> ({n} {n === 1 ? "artigo" : "artigos"})</span></span><strong className="num text-lg">{kz(total)}</strong></p>
              <p className="dica mt-1 max-md:hidden">Sem custos de entrega. Levantas no ginásio.</p>
              {problema ? <p className="erro md:mt-5">Corrige os artigos assinalados para continuar.</p> : <Link href="/checkout" className="btn btn-fh max-md:flex-1 md:mt-5 md:w-full"><span>Finalizar<span className="max-[359px]:hidden"> encomenda</span></span></Link>}
            </div>
          </div>
        </div>)}
    </div>
  );
}
