"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronRight, Menu, Phone, ShoppingBag, User, X } from "lucide-react";
const LIGACOES = [["/treinos", "Treinos"], ["/planos", "Planos"], ["/loja", "Loja"], ["/sobre", "O ginásio"], ["/contacto", "Contacto"]];
export function Cabecalho({ itens, entrou, telefone, horario }: { itens: number; entrou: boolean; telefone?: string; horario: (string | undefined)[] }) {
  const p = usePathname(), [aberto, setAberto] = useState(false), [solido, setSolido] = useState(false), menu = useRef<HTMLDialogElement>(null);
  useEffect(() => { const f = () => { const v = document.querySelector<HTMLElement>(".cine:not(.parado)"); setSolido(scrollY > (v ? v.offsetHeight - 80 : 40)); }; f(); addEventListener("scroll", f, { passive: true }); return () => removeEventListener("scroll", f); }, [p]);
  useEffect(() => { setAberto(false); }, [p]);
  useEffect(() => { const d = menu.current; if (!d) return; if (aberto && !d.open) d.showModal(); if (!aberto && d.open) d.close(); }, [aberto]);
  // rodar o telemóvel ou alargar a janela mostra a navegação completa; o menu deixa de fazer sentido
  useEffect(() => { const m = matchMedia("(min-width: 768px)"), f = () => { if (m.matches) setAberto(false); }; m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  const inicio = p === "/", solto = inicio && !solido, conta = entrou ? "/app" : "/entrar";
  return (
    <header className={`escuro ${inicio ? "fixed" : "sticky"} inset-x-0 top-0 z-40 text-white transition-colors duration-300 ${solto ? "bg-transparent" : "bg-noite"}`}>
      <div className="faixa flex h-16 items-center gap-3 baixo:h-14 lg:h-20 lg:gap-6">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 font-bold [font-stretch:110%]" aria-label="Fitness House, início">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/logo-p.webp" alt="" width={46} height={46} className="baixo:size-10" /><span className="whitespace-nowrap max-[359px]:hidden">Fitness House</span>
        </Link>
        <nav aria-label="Principal" className="mx-auto hidden items-center gap-1 md:flex lg:gap-3">
          {LIGACOES.map(([h, t]) => <Link key={h} href={h} aria-current={p.startsWith(h) ? "page" : undefined} className="relative inline-flex min-h-11 items-center whitespace-nowrap px-2 text-[.95rem] font-medium after:absolute after:inset-x-2 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-viva after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:text-viva aria-[current=page]:after:scale-x-100">{t}</Link>)}
        </nav>
        <div className="flex items-center max-md:ml-auto">
          <Link href="/carrinho" className="relative grid size-11 place-items-center" aria-label={`Carrinho, ${itens} ${itens === 1 ? "artigo" : "artigos"}`}><ShoppingBag size={21} />{itens > 0 && <span className="num absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-fh px-1 text-xs font-bold">{itens}</span>}</Link>
          <Link href={conta} className="grid size-11 place-items-center" aria-label={entrou ? "A minha área" : "Entrar"}><User size={21} /></Link>
          {!entrou && <Link href="/registar" className="btn btn-fh btn-p ml-2 max-lg:hidden">Junta-te<ArrowRight size={16} aria-hidden /></Link>}
          <button className="grid size-11 place-items-center md:hidden" aria-label="Abrir menu" aria-expanded={aberto} onClick={() => setAberto(true)}><Menu size={24} /></button>
        </div>
      </div>
      <dialog ref={menu} onClose={() => setAberto(false)} aria-label="Menu" className="menu escuro m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-borracha text-white">
        <div className="flex min-h-full flex-col px-(--margem) pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <div className="flex h-16 shrink-0 items-center justify-between baixo:h-14"><span className="font-bold [font-stretch:110%]">Fitness House</span><button className="-mr-2 grid size-11 place-items-center" aria-label="Fechar menu" onClick={() => setAberto(false)}><X size={26} /></button></div>
          <nav aria-label="Páginas" className="baixo:grid baixo:grid-cols-2 baixo:gap-x-8">
            {LIGACOES.map(([h, t]) => <Link key={h} href={h} onClick={() => setAberto(false)} aria-current={p.startsWith(h) ? "page" : undefined} className="titulo flex items-center justify-between border-b border-aco py-4 text-[clamp(1.6rem,8.4vw,2.3rem)] active:text-brasa aria-[current=page]:text-brasa baixo:py-2 baixo:text-2xl">{t}<ChevronRight size={22} className="text-prata" aria-hidden /></Link>)}
          </nav>
          <div className="mt-auto grid gap-4 pt-8 baixo:pt-4">
            <div className="grid grid-cols-2 gap-3"><Link href={conta} onClick={() => setAberto(false)} className="btn btn-fh">{entrou ? "A minha área" : "Entrar"}</Link><a href={`tel:+244${telefone?.replace(/\s/g, "")}`} className="btn btn-linha !px-3"><Phone size={17} aria-hidden />Ligar</a></div>
            <p className="text-sm text-parede">Manhã: {horario[0]}. Tarde: {horario[1]}.</p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
