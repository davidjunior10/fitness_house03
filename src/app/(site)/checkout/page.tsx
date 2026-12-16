import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { Campo, Enviar, Escolhas, Form } from "@/components/Form";
import { encomendar } from "@/acoes/loja";
import { linhas } from "@/lib/loja";
import { exigirLogin, perfilDe } from "@/lib/sessao";
import { proxypayAtivo } from "@/lib/proxypay";
import { kz } from "@/lib/formato";
export const metadata = { title: "Finalizar encomenda" };
export default async function Checkout() {
  const u = await exigirLogin("/checkout"), [ls, p] = await Promise.all([linhas(), perfilDe(u.id)]);
  if (!ls.length) redirect("/carrinho");
  const total = ls.reduce((a, l) => a + l.qty * l.price_kz, 0);
  const artigos = <ul>{ls.map((l) => <li key={l.product_id} className="flex justify-between gap-4 border-b border-linha py-2.5"><span className="min-w-0">{l.qty} × {l.name}</span><span className="num whitespace-nowrap">{kz(l.qty * l.price_kz)}</span></li>)}</ul>;
  return (
    <div className="faixa pb-12 pt-7 md:py-12 lg:py-16"><h1 className="titulo text-3xl md:text-4xl">Finalizar encomenda</h1>
      <details className="painel mt-5 !py-0 md:hidden"><summary className="flex min-h-14 items-center font-semibold"><span>A tua encomenda</span><span className="num ml-auto font-bold">{kz(total)}</span></summary><div className="pb-4">{artigos}</div></details>
      <div className="mt-6 grid gap-8 md:mt-8 md:grid-cols-[1.45fr_1fr] lg:gap-12">
        <Form acao={encomendar} className="grid min-w-0 gap-7">
          <input type="hidden" name="chave" value={randomUUID()} /><input type="hidden" name="total" value={total} />
          <Escolhas nome="unidade" rotulo="Onde levantas" opcoes={[["huambo", "Huambo", "Largo Angola/Cuba"], ["caala", "Caála", "Centralidade, Quadra 55"]]} />
          <Escolhas nome="pagamento" rotulo="Como pagas" dica="Não pedimos nem guardamos dados de cartões." opcoes={[["transferencia", "Transferência bancária", "Envias o comprovativo a seguir"], ["tpa", "TPA no ginásio", "Pagas ao levantar"], ...(proxypayAtivo() ? [["referencia", "Referência Multicaixa", "Recebes a referência a seguir"] as [string, string, string]] : [])]} />
          <Campo nome="telefone" rotulo="Telefone" type="tel" autoComplete="tel" defaultValue={p?.phone ?? ""} placeholder="924 391 615" className="md:max-w-sm" />
          <Campo nome="nota" rotulo="Nota para a equipa (opcional)" area maxLength={500} />
          <div><Enviar className="btn btn-fh max-md:w-full">Confirmar encomenda de {kz(total)}</Enviar></div>
        </Form>
        <div className="painel hidden self-start md:sticky md:top-24 md:block"><h2 className="mb-3 text-xl">A tua encomenda</h2>{artigos}<p className="mt-4 flex justify-between text-lg font-bold"><span>Total</span><span className="num">{kz(total)}</span></p></div>
      </div></div>
  );
}
