"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
const T: [string, string, boolean][] = [["/admin", "Resumo", true], ["/admin/membros", "Membros", false], ["/admin/adesoes", "Adesões", false], ["/admin/encomendas", "Encomendas", false], ["/admin/produtos", "Produtos", false], ["/admin/planos", "Planos", false], ["/admin/modalidades", "Modalidades", false], ["/admin/desafios", "Desafios", true], ["/admin/participacao", "Participação", true], ["/admin/conteudo", "Conteúdo", false], ["/admin/atividade", "Atividade", false]];
export function NavAdmin({ admin, porTratar }: { admin: boolean; porTratar: Record<string, number> }) {
  const p = usePathname(), n = useRef<HTMLElement>(null);
  useEffect(() => { const a = n.current?.querySelector<HTMLElement>("[aria-current]"); if (a && n.current) n.current.scrollLeft = a.offsetLeft - 16; }, [p]);
  return (
    <aside className="escuro bg-borracha text-parede lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto">
      <div className="flex items-center justify-between gap-3 px-4 py-3 lg:block lg:py-5"><Link href="/" className="flex min-h-11 items-center gap-2.5 font-extrabold [font-stretch:118%]">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/img/logo-p.webp" alt="" width={38} height={38} />Painel</Link><Link href="/app" className="ligacao text-sm lg:mt-2">A minha área</Link></div>
      <nav ref={n} aria-label="Painel" className="sem-barra relative flex gap-1 overflow-x-auto px-3 pb-3 max-lg:[mask-image:linear-gradient(90deg,#000_calc(100%-2.5rem),transparent)] max-lg:pr-10 lg:grid">{T.filter((x) => admin || x[2]).map(([h, n]) => <Link key={h} href={h} aria-current={(h === "/admin" ? p === h : p.startsWith(h)) ? "page" : undefined} className="flex min-h-11 shrink-0 items-center justify-between gap-2 rounded px-3 hover:bg-carvao aria-[current=page]:bg-fh aria-[current=page]:font-bold">{n}{porTratar[h] > 0 && <span className="num rounded bg-white px-1.5 text-sm font-bold text-tinta">{porTratar[h]}<span className="sr-only"> por tratar</span></span>}</Link>)}</nav>
    </aside>
  );
}
