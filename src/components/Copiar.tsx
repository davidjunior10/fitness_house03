"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";
export function Copiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [ok, setOk] = useState(false);
  return <button type="button" className="btn btn-linha btn-p mt-2" onClick={async () => { try { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 2500); } catch { /* sem permissão: o número continua visível para copiar à mão */ } }}>{ok ? <Check size={17} aria-hidden /> : <Copy size={17} aria-hidden />}<span aria-live="polite">{ok ? "Copiado" : rotulo}</span></button>;
}
