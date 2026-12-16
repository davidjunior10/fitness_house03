"use client";
import { useEffect, useRef, useState } from "react";
import { FotoProduto } from "./Foto";
/** Desliza com o dedo, com as setas do teclado ou pelas miniaturas. */
export function Galeria({ imagens, nome }: { imagens: string[]; nome: string }) {
  const r = useRef<HTMLDivElement>(null), [i, setI] = useState(0), varias = imagens.length > 1;
  useEffect(() => {
    if (!varias) return;
    const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) setI(Number((e.target as HTMLElement).dataset.i)); }, { root: r.current, threshold: 0.6 });
    for (const f of r.current!.children) o.observe(f); return () => o.disconnect();
  }, [varias]);
  return (
    <div className="min-w-0 max-md:-mx-(--margem) baixo:!mx-0">
      <div className="relative">
        <div ref={r} tabIndex={varias ? 0 : undefined} role={varias ? "region" : undefined} aria-label={varias ? `Fotografias de ${nome}` : undefined} className="sem-barra flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-white md:rounded-md">
          {imagens.map((m, k) => <div key={m} data-i={k} className="w-full shrink-0 snap-center"><FotoProduto id={m} logo={!k} alt={k ? `${nome}, imagem ${k + 1}` : nome} sizes="(max-width: 767px) 100vw, 52vw" className="mx-auto aspect-square max-h-[max(20rem,calc(100svh-9rem))] baixo:!max-h-[calc(100svh-6.5rem)] w-full object-contain" /></div>)}
        </div>
        {varias && <p className="num absolute bottom-3 right-3 rounded bg-borracha/85 px-2.5 py-1 text-sm font-semibold text-white md:hidden" aria-hidden="true">{i + 1} / {imagens.length}</p>}
      </div>
      {varias && <ul className="mt-3 hidden flex-wrap gap-2 md:flex">{imagens.map((m, k) => <li key={m}><button type="button" aria-label={`Ver imagem ${k + 1}`} aria-current={i === k ? "true" : undefined} onClick={() => r.current?.scrollTo({ left: k * r.current.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })} className="block size-18 overflow-hidden rounded border-2 border-transparent bg-white aria-[current=true]:border-fh"><FotoProduto id={m} alt="" sizes="72px" className="size-full object-contain" /></button></li>)}</ul>}
    </div>
  );
}
