"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
/** Quantidade com botões grandes. Com `auto`, envia o formulário quando a pessoa pára de mexer. */
export function Quantidade({ inicial = 1, max = 20, auto, rotulo = "Quantidade" }: { inicial?: number; max?: number; auto?: boolean; rotulo?: string }) {
  const id = useId(), [v, setV] = useState(String(inicial)), campo = useRef<HTMLInputElement>(null), espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { if (!espera.current) setV(String(inicial)); }, [inicial]);
  useEffect(() => () => clearTimeout(espera.current), []);
  const n = Math.min(max, Math.max(1, Number.parseInt(v, 10) || 1));
  const enviar = (ms: number) => { if (!auto) return; clearTimeout(espera.current); espera.current = setTimeout(() => { espera.current = undefined; campo.current?.form?.requestSubmit(); }, ms); };
  const mudar = (x: number) => { setV(String(Math.min(max, Math.max(1, x)))); enviar(450); };
  const b = "grid size-11 shrink-0 place-items-center disabled:opacity-35 active:bg-parede";
  return (
    <div className="campo">
      <label htmlFor={id} className={auto ? "sr-only" : undefined}>{rotulo}</label>
      <div className="inline-flex w-max items-center rounded border-[1.5px] border-[#848c98] bg-white focus-within:border-tinta">
        <button type="button" className={b} aria-label="Menos um" disabled={n <= 1} onClick={() => mudar(n - 1)}><Minus size={18} /></button>
        <input ref={campo} id={id} name="qtd" inputMode="numeric" autoComplete="off" maxLength={2} value={v} className="num h-11 w-10 bg-transparent text-center font-bold outline-none" onChange={(e) => { setV(e.target.value.replace(/\D/g, "")); if (e.target.value) enviar(900); }} onBlur={() => setV(String(n))} />
        <button type="button" className={b} aria-label="Mais um" disabled={n >= max} onClick={() => mudar(n + 1)}><Plus size={18} /></button>
      </div>
    </div>
  );
}
