import Link from "next/link";
import { Search, X } from "lucide-react";
import { Topo } from "@/components/Topo";
import { CartaoProduto } from "@/components/CartaoProduto";
import { FiltrosFolha, FiltrosLado } from "@/components/Filtros";
import { categorias, produtos } from "@/lib/loja";
import { kz } from "@/lib/formato";
export const metadata = { title: "Loja" };
type S = Record<string, string | string[] | undefined>;
const ORDENS: Record<string, string> = { "preco-asc": "Preço mais baixo", "preco-desc": "Preço mais alto", nome: "Nome" };
export default async function Loja({ searchParams }: { searchParams: Promise<S> }) {
  const s = await searchParams, v = (k: string) => (typeof s[k] === "string" && s[k] ? (s[k] as string) : undefined);
  const n = (k: string) => { const x = Number(v(k)); return v(k) && Number.isInteger(x) && x >= 0 && x < 2e9 ? x : undefined; };
  const f = { busca: v("q"), categoria: v("categoria"), ordem: v("ordem") && v("ordem")! in ORDENS ? v("ordem") : undefined, stock: v("stock") === "1", min: n("min"), max: n("max") };
  const [ps, cs, todos] = await Promise.all([produtos(f), categorias(), produtos()]);
  const atual: Record<string, string | undefined> = { q: f.busca, categoria: f.categoria, ordem: f.ordem, stock: f.stock ? "1" : undefined, min: f.min?.toString(), max: f.max?.toString() };
  const com = (m: Record<string, string | undefined>) => { const u = new URLSearchParams(Object.entries({ ...atual, ...m }).filter((x): x is [string, string] => Boolean(x[1]))).toString(); return u ? `/loja?${u}` : "/loja"; };
  const ativos = ([["q", f.busca && `“${f.busca.slice(0, 24)}”`], ["min", f.min != null && `Desde ${kz(f.min)}`], ["max", f.max != null && `Até ${kz(f.max)}`], ["stock", f.stock && "Só com stock"], ["ordem", f.ordem && ORDENS[f.ordem]]] as [string, string | false | undefined][]).filter((x): x is [string, string] => Boolean(x[1]));
  const usadas = cs.filter((c) => todos.some((p) => p.category_slug === c.slug) || c.slug === f.categoria);
  return (
    <>
      <Topo titulo="Loja">Encomenda aqui e levanta no Huambo ou na Caála.</Topo>
      <div className="faixa py-6 md:py-10 lg:py-14">
        {todos.length === 0 ? (
          <div className="max-w-xl py-10"><h2 className="titulo text-3xl">Os produtos estão a chegar.</h2><p className="mt-3 text-lg">A equipa está a preparar o catálogo. Entretanto, pergunta na receção o que há disponível.</p><Link href="/contacto" className="btn btn-fh mt-6 max-sm:w-full">Falar com a equipa</Link></div>
        ) : (
          <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
            <aside className="max-lg:hidden" aria-label="Filtros"><div className="sticky top-24"><FiltrosLado f={f} /></div></aside>
            <div className="min-w-0">
              <div className="flex gap-2.5 lg:hidden">
                <form action="/loja" role="search" aria-label="Procurar na loja" className="relative min-w-0 flex-1">{Object.entries(atual).map(([k, x]) => k !== "q" && x && <input key={k} type="hidden" name={k} value={x} />)}<label htmlFor="q" className="sr-only">Procurar</label><input id="q" name="q" type="search" enterKeyHint="search" placeholder="Procurar" className="entrada !pr-12" defaultValue={f.busca} key={f.busca} maxLength={80} /><button aria-label="Procurar" className="absolute inset-y-0 right-0 grid w-12 place-items-center"><Search size={19} /></button></form>
                <FiltrosFolha f={f} ativos={ativos.filter(([k]) => k !== "q").length} />
              </div>
              {usadas.length > 0 && <nav aria-label="Categorias" className="sem-barra -mx-(--margem) mt-3 flex gap-2 overflow-x-auto px-(--margem) py-1 lg:mx-0 lg:mt-0 lg:flex-wrap lg:px-0">{[{ slug: "", name: "Todas" }, ...usadas].map((c) => <Link key={c.slug} href={com({ categoria: c.slug || undefined })} scroll={false} aria-current={(f.categoria ?? "") === c.slug ? "true" : undefined} className="btn btn-linha btn-p shrink-0 !bg-white aria-[current=true]:!border-tinta aria-[current=true]:!bg-tinta aria-[current=true]:!text-white">{c.name}</Link>)}</nav>}
              <div className="mb-5 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1"><p className="num mr-1 text-tinta2" role="status">{ps.length} {ps.length === 1 ? "produto" : "produtos"}</p>{ativos.map(([k, t]) => <Link key={k} href={com({ [k]: undefined })} scroll={false} className="inline-flex min-h-11 items-center gap-1 font-semibold underline" aria-label={`Retirar filtro: ${t}`}>{t}<X size={16} aria-hidden /></Link>)}</div>
              {ps.length ? <div className="grid grid-cols-2 gap-x-3.5 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:gap-x-6 lg:gap-y-10 xl:grid-cols-4">{ps.map((p) => <CartaoProduto key={p.id} p={p} />)}</div>
                : <div className="py-8"><h2 className="text-2xl">Nenhum produto corresponde aos filtros.</h2><Link href="/loja" className="btn btn-linha mt-4 max-sm:w-full">Limpar filtros</Link></div>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
