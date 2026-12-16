"use client";
import { useEffect, useId, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
export type F = { busca?: string; categoria?: string; ordem?: string; stock: boolean; min?: number; max?: number };
function Campos({ f, procura }: { f: F; procura?: boolean }) {
  const i = useId();
  return (
    <form action="/loja" role="search" aria-label="Filtrar produtos" className="grid gap-4">
      {f.categoria && <input type="hidden" name="categoria" value={f.categoria} />}
      {procura ? <div className="campo"><label htmlFor={`${i}q`}>Procurar</label><input id={`${i}q`} name="q" type="search" enterKeyHint="search" className="entrada" defaultValue={f.busca} maxLength={80} /></div> : f.busca && <input type="hidden" name="q" value={f.busca} />}
      <div className="campo"><label htmlFor={`${i}o`}>Ordenar por</label><select id={`${i}o`} name="ordem" className="entrada" defaultValue={f.ordem}><option value="">Mais recentes</option><option value="preco-asc">Preço mais baixo</option><option value="preco-desc">Preço mais alto</option><option value="nome">Nome</option></select></div>
      <div className="grid grid-cols-2 gap-3">
        <div className="campo"><label htmlFor={`${i}a`}>Preço mín.</label><input id={`${i}a`} name="min" inputMode="numeric" className="entrada" defaultValue={f.min} /></div>
        <div className="campo"><label htmlFor={`${i}b`}>Preço máx.</label><input id={`${i}b`} name="max" inputMode="numeric" className="entrada" defaultValue={f.max} /></div>
      </div>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="stock" value="1" defaultChecked={f.stock} className="size-5" />Só com stock</label>
      <button className="btn btn-fh w-full">Aplicar</button>
    </form>
  );
}
/** Coluna fixa no computador; folha que sobe do fundo no telemóvel e no tablet. */
export function FiltrosLado({ f }: { f: F }) { return <Campos f={f} procura key={JSON.stringify(f)} />; }
export function FiltrosFolha({ f, ativos }: { f: F; ativos: number }) {
  const d = useRef<HTMLDialogElement>(null), p = usePathname(), s = useSearchParams();
  useEffect(() => { d.current?.close(); }, [p, s]);
  return (
    <>
      <button type="button" className="btn btn-linha shrink-0 !bg-white !px-4" onClick={() => d.current?.showModal()}><SlidersHorizontal size={18} aria-hidden /><span>Filtrar</span>{ativos > 0 && <span className="num grid size-5 place-items-center rounded-full bg-fh text-xs font-bold text-white">{ativos}<span className="sr-only"> ativos</span></span>}</button>
      <dialog ref={d} className="folha" aria-label="Filtrar e ordenar" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-xl">Filtrar e ordenar</h2><button type="button" className="-mr-2 grid size-11 place-items-center" aria-label="Fechar" onClick={() => d.current?.close()}><X size={24} /></button></div>
          <Campos f={f} key={JSON.stringify(f)} />
        </div>
      </dialog>
    </>
  );
}
