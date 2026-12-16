"use client";
import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef } from "react";
import { useRouter } from "next/navigation";
import type { Estado } from "@/lib/acao";
type Acao = (e: Estado, f: FormData) => Promise<Estado>;
const Ctx = createContext<{ estado: Estado; pendente: boolean }>({ estado: {}, pendente: false });
/** Mantém o que foi escrito quando há erros e anuncia o resultado a leitores de ecrã. */
export function Form({ acao, children, className = "grid gap-4", limpar, ir, confirmar }: { acao: Acao; children: React.ReactNode; className?: string; limpar?: boolean; ir?: string; confirmar?: string }) {
  const [estado, enviar, pendente] = useActionState(acao, {} as Estado);
  const f = useRef<HTMLFormElement>(null), router = useRouter();
  useEffect(() => {
    if (estado.ok) { if (limpar) f.current?.reset(); if (ir) router.push(ir); }
    if (estado.campos) f.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [estado, limpar, ir, router]);
  return (
    <Ctx value={{ estado, pendente }}>
      <form ref={f} className={className} noValidate onSubmit={(e) => {
        e.preventDefault();
        if (confirmar && !window.confirm(confirmar)) return;
        const d = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => enviar(d));
      }}>
        {children}
        <div aria-live="polite" className="empty:hidden col-span-full">
          {estado.erro && <p className="erro">{estado.erro}</p>}
          {estado.ok && !pendente && <p className="font-semibold text-ok">{estado.ok}</p>}
        </div>
      </form>
    </Ctx>
  );
}
export function Enviar({ children, className = "btn btn-fh", name, value }: { children: React.ReactNode; className?: string; name?: string; value?: string }) {
  const { pendente } = useContext(Ctx);
  return <button className={className} disabled={pendente} aria-busy={pendente} name={name} value={value}>{pendente ? "A guardar…" : children}</button>;
}
type Base = { nome: string; rotulo: string; dica?: string; className?: string };
export function Campo({ nome, rotulo, dica, className = "", opcoes, area, ...p }: Base & { opcoes?: [string, string][]; area?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "className">) {
  const { estado } = useContext(Ctx), id = useId(), erro = estado.campos?.[nome];
  const c = { id, name: nome, className: "entrada", "aria-invalid": erro ? true : undefined, "aria-describedby": erro || dica ? `${id}d` : undefined };
  return (
    <div className={`campo ${className}`}>
      <label htmlFor={id}>{rotulo}</label>
      {opcoes ? <select {...c} defaultValue={p.defaultValue as string} required={p.required}>{opcoes.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        : area ? <textarea {...c} defaultValue={p.defaultValue as string} placeholder={p.placeholder} maxLength={p.maxLength} />
        : <input {...c} {...p} />}
      {erro ? <p id={`${id}d`} className="erro">{erro}</p> : dica ? <p id={`${id}d`} className="dica">{dica}</p> : null}
    </div>
  );
}
/** Escolha única em cartões grandes, em vez de uma lista fechada. */
export function Escolhas({ nome, rotulo, opcoes, dica }: { nome: string; rotulo: string; opcoes: [string, string, string][]; dica?: string }) {
  const { estado } = useContext(Ctx), id = useId(), erro = estado.campos?.[nome];
  return (
    <fieldset aria-describedby={erro || dica ? id : undefined} className="min-w-0"><legend className="rotulo mb-2">{rotulo}</legend>
      <div className="grid gap-2.5 sm:grid-cols-2">{opcoes.map(([v, t, s]) => <label key={v} className="escolha"><input type="radio" name={nome} value={v} aria-invalid={erro ? true : undefined} /><span><strong className="block leading-snug">{t}</strong><span className="dica">{s}</span></span></label>)}</div>
      {(erro || dica) && <p id={id} className={`mt-2 ${erro ? "erro" : "dica"}`}>{erro ?? dica}</p>}
    </fieldset>
  );
}
export function Caixa({ nome, children, defaultChecked }: { nome: string; children: React.ReactNode; defaultChecked?: boolean }) {
  const { estado } = useContext(Ctx), erro = estado.campos?.[nome];
  return <div><label className="flex min-h-11 items-start gap-3 py-2"><input type="checkbox" name={nome} defaultChecked={defaultChecked} aria-invalid={erro ? true : undefined} className="mt-1 size-5 shrink-0" /><span>{children}</span></label>{erro && <p className="erro">{erro}</p>}</div>;
}
