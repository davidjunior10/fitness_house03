import Link from "next/link";
import { notFound } from "next/navigation";
import { Package } from "lucide-react";
import { Enviar, Form } from "@/components/Form";
import { Galeria } from "@/components/Galeria";
import { Quantidade } from "@/components/Quantidade";
import { adicionar } from "@/acoes/loja";
import { preco } from "@/lib/formato";
import { produtos } from "@/lib/loja";
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P) { const [p] = await produtos({ slug: (await params).slug }); return { title: p?.name ?? "Produto", description: p?.description.slice(0, 155) }; }
export default async function Pagina({ params }: P) {
  const [p] = await produtos({ slug: (await params).slug }); if (!p) notFound();
  return (
    <div className="faixa grid gap-6 pb-10 baixo:grid-cols-2 baixo:pt-5 md:grid-cols-[1.1fr_1fr] md:gap-9 md:py-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:py-16">
      {p.images.length ? <Galeria imagens={p.images} nome={p.name} /> : <div className="grid aspect-[4/3] place-items-center bg-white text-tinta2 max-md:-mx-(--margem) baixo:!mx-0 md:aspect-square md:max-h-[max(20rem,calc(100svh-9rem))] md:w-full md:rounded-md"><Package size={72} aria-label="Sem fotografia" /></div>}
      <div className="min-w-0 md:sticky md:top-24 md:self-start baixo:!static">
        <nav aria-label="Localização" className="mb-1 flex items-center gap-2"><Link href="/loja" className="ligacao">Loja</Link>{p.category && <><span aria-hidden="true">/</span><Link href={`/loja?categoria=${p.category_slug}`} className="ligacao">{p.category}</Link></>}</nav>
        {p.sample && <p className="etiqueta aviso mb-3">Produto de amostra</p>}
        <h1 className="titulo text-[clamp(1.7rem,7vw,2.2rem)] md:text-[clamp(1.8rem,3.4vw,3rem)]">{p.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2"><p className="num text-2xl font-bold">{preco(p.price_kz)}</p>{p.price_kz != null && <p className={`etiqueta ${p.stock > 5 ? "ok" : p.stock ? "aviso" : ""}`}>{p.stock > 5 ? "Em stock" : p.stock ? `Só ${p.stock} em stock` : "Esgotado"}</p>}</div>
        <p className="mt-5 max-w-[60ch] whitespace-pre-line md:mt-6">{p.description}</p>
        <p className="mb-5 mt-4 text-tinta2">Levantamento no Huambo ou na Caála. <Link href="/carrinho" className="underline">Ver carrinho</Link></p>
        {/* no telemóvel a compra fica sempre ao alcance do polegar */}
        {p.price_kz == null && <div className="barra-acao grid gap-3 sm:flex sm:flex-wrap"><Link href="/contacto" className="btn btn-fh">Perguntar por este produto</Link></div>}
        {p.stock > 0 && p.price_kz != null && <Form acao={adicionar} className="barra-acao flex flex-wrap items-end gap-3 [&_label]:max-md:sr-only"><input type="hidden" name="produto" value={p.id} /><Quantidade max={Math.min(20, p.stock)} /><Enviar className="btn btn-fh flex-[1_0_auto] lg:max-w-64">Adicionar ao carrinho</Enviar></Form>}
      </div>
    </div>
  );
}
