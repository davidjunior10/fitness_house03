"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Beef, Bell, BookOpen, Camera, ChartLine, CircleCheck, Dumbbell, Ellipsis, Flame, House, IdCard, LogOut, Package, Ruler, Scale, Settings, Shield, Target, User, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
const G: [string, [string, string, typeof House][]][] = [
  ["Hoje", [["/app", "Visão geral", House], ["/app/desafios", "Desafios diários", CircleCheck], ["/app/scanner", "Scanner de refeições", Camera], ["/app/diario", "Diário alimentar", BookOpen]]],
  ["Progresso", [["/app/peso", "Peso", Scale], ["/app/medidas", "Medidas corporais", Ruler], ["/app/treinos", "Treinos", Dumbbell], ["/app/proteina", "Proteína", Beef], ["/app/calorias", "Calorias", Flame], ["/app/progresso", "Gráficos", ChartLine], ["/app/objetivos", "Objetivos", Target]]],
  ["Conta", [["/app/plano", "O meu plano", IdCard], ["/app/encomendas", "Encomendas", Package], ["/app/notificacoes", "Notificações", Bell], ["/app/perfil", "Perfil", User], ["/app/definicoes", "Definições", Settings]]],
];
const BASE = ["/app", "/app/desafios", "/app/scanner", "/app/diario"];
const CURTO: Record<string, string> = { "/app": "Hoje", "/app/desafios": "Desafios", "/app/scanner": "Scanner", "/app/diario": "Diário" };
export function NavApp({ avisos, equipa }: { avisos: number; equipa: boolean }) {
  const p = usePathname(), d = useRef<HTMLDialogElement>(null);
  useEffect(() => { d.current?.close(); }, [p]);
  const sair = async () => { await authClient.signOut(); location.assign("/"); };
  const lista = (
    <>
      {G.map(([t, l]) => <div key={t} className="mb-5"><h2 className="px-3 pb-1 text-sm font-semibold text-prata">{t}</h2><ul>{l.map(([h, n, I]) => <li key={h}><Link href={h} aria-current={p === h ? "page" : undefined} className="flex min-h-11 items-center gap-3 rounded px-3 hover:bg-carvao aria-[current=page]:bg-fh aria-[current=page]:font-bold"><I size={19} aria-hidden />{n}{h === "/app/notificacoes" && avisos > 0 && <span className="num ml-auto rounded bg-white px-1.5 text-sm font-bold text-tinta">{avisos}<span className="sr-only"> por ler</span></span>}</Link></li>)}</ul></div>)}
      <ul className="border-t border-aco pt-3 baixo:col-span-3 baixo:grid baixo:grid-cols-3 md:max-lg:col-span-3 md:max-lg:grid md:max-lg:grid-cols-3">
        {equipa && <li><Link href="/admin" className="flex min-h-11 items-center gap-3 rounded px-3 hover:bg-carvao"><Shield size={19} aria-hidden />Painel da equipa</Link></li>}
        <li><button onClick={sair} className="flex min-h-11 w-full items-center gap-3 rounded px-3 hover:bg-carvao"><LogOut size={19} aria-hidden />Sair</button></li>
      </ul>
    </>
  );
  return (
    <>
      <aside className="escuro sticky top-0 hidden h-dvh overflow-y-auto bg-borracha px-3 py-5 text-parede lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link href="/" className="mb-6 flex items-center gap-2.5 px-2 font-extrabold [font-stretch:118%]"><img src="/img/logo-p.webp" alt="" width={42} height={42} />Fitness House</Link>
        <nav aria-label="Área de membro">{lista}</nav>
      </aside>
      <nav aria-label="Atalhos" className="escuro fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-borracha pb-[env(safe-area-inset-bottom)] text-parede md:inset-x-auto md:inset-y-0 md:left-0 md:w-[calc(5.25rem+env(safe-area-inset-left))] md:grid-cols-1 md:content-start md:gap-1 md:overflow-y-auto md:pl-[env(safe-area-inset-left)] md:pt-5 baixo:!pt-1 lg:hidden">
        <Link href="/" aria-label="Fitness House, início" className="mx-auto mb-4 hidden md:block baixo:!hidden">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/img/logo-p.webp" alt="" width={48} height={48} /></Link>
        {G[0][1].filter(([h]) => BASE.includes(h)).map(([h, , I]) => <Link key={h} href={h} aria-current={p === h ? "page" : undefined} className="grid min-h-15 content-center justify-items-center gap-0.5 text-xs active:bg-carvao md:min-h-17 baixo:!min-h-13 aria-[current=page]:bg-fh aria-[current=page]:font-bold"><I size={21} aria-hidden />{CURTO[h]}</Link>)}
        <button className="relative grid min-h-15 content-center justify-items-center gap-0.5 text-xs active:bg-carvao md:min-h-17 baixo:!min-h-13" onClick={() => d.current?.showModal()}><Ellipsis size={21} aria-hidden />Mais{avisos > 0 && <span className="absolute right-[26%] top-2 size-2.5 md:right-5 md:top-3 rounded-full bg-brasa"><span className="sr-only">{avisos} notificações por ler</span></span>}</button>
      </nav>
      <dialog ref={d} className="escuro menu m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto overscroll-contain bg-borracha p-4 text-parede" aria-label="Todas as secções"><div className="flex justify-end"><button className="grid size-11 place-items-center" aria-label="Fechar" onClick={() => d.current?.close()}><X size={26} /></button></div><div className="mx-auto max-w-4xl baixo:grid baixo:grid-cols-3 baixo:gap-x-6 md:grid md:grid-cols-3 md:gap-x-6">{lista}</div></dialog>
    </>
  );
}
