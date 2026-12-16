"use client";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { criarAlimento, guardarRefeicao, procurarAlimentos } from "@/acoes/nutricao";
import type { Alimento } from "@/lib/nutricao";
import { Campo, Enviar, Form } from "./Form";
export type Linha = { chave: number; nome: string; food: Alimento | null; candidatos: Alimento[]; g: string; ia: boolean; min?: number; max?: number; confianca?: string };
const num = (s: string) => Number(s.replace(",", ".")) || 0, r1 = (n: number) => n.toLocaleString("pt-PT", { maximumFractionDigits: 1 });
const FONTE = { usda: "Tabela USDA", membro: "Criado por ti", ginasio: "Criado pelo ginásio" };
const CONF: Record<string, [string, string]> = { alta: ["Confiança alta", "ok"], media: ["Confiança média", "aviso"], baixa: ["Confiança baixa", "mau"] };
let prox = 1; export const chave = () => prox++;
function Pesquisa({ escolher, inicial = "" }: { escolher: (a: Alimento) => void; inicial?: string }) {
  const [t, setT] = useState(inicial), [r, setR] = useState<Alimento[] | null>(null), [vai, ir] = useTransition(), id = useId(), vez = useRef(0);
  useEffect(() => {
    if (t.trim().length < 2) return setR(null);
    const v = ++vez.current, h = setTimeout(() => ir(async () => { const x = await procurarAlimentos(t).catch(() => []); if (v === vez.current) setR(x); }), 300);
    return () => clearTimeout(h);
  }, [t]);
  return (
    <div>
      <div className="campo"><label htmlFor={id}>Procurar alimento</label><div className="relative"><Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-tinta2" /><input id={id} className="entrada !pl-10" type="search" autoComplete="off" value={t} maxLength={80} onChange={(e) => setT(e.target.value)} placeholder="Feijão, banana, ovo…" /></div></div>
      <div aria-live="polite">{vai && <p className="dica mt-2">A procurar…</p>}{r && !vai && !r.length && <p className="mt-2">Nada encontrado com “{t}”. Experimenta outro nome, em inglês também serve, ou cria o alimento com os valores do rótulo.</p>}</div>
      {r && r.length > 0 && <ul className="mt-2 max-h-72 overflow-y-auto rounded border border-linha">{r.map((a) => <li key={a.id} className="border-b border-linha last:border-0"><button type="button" onClick={() => { escolher(a); setT(""); setR(null); }} className="flex min-h-12 w-full items-center justify-between gap-3 px-3 py-2 text-left hover:bg-parede"><span>{a.name}<span className="dica block">{FONTE[a.source]}</span></span><span className="num shrink-0 text-sm">{Math.round(a.kcal)} kcal<br />{r1(a.protein)} g prot.</span></button></li>)}</ul>}
    </div>
  );
}
export function Editor({ dia, hoje, refeicoes, iniciais = [], foto, aoGuardar }: { dia: string; hoje: string; refeicoes: [string, string][]; iniciais?: Linha[]; foto?: File | null; aoGuardar?: () => void }) {
  const [ls, setLs] = useState<Linha[]>(iniciais), [comFoto, setComFoto] = useState(false), [manual, setManual] = useState(false), [certeza, setCerteza] = useState(false);
  const muda = (k: number, m: Partial<Linha>) => setLs((a) => a.map((l) => (l.chave === k ? { ...l, ...m } : l)));
  const junta = (a: Alimento) => setLs((x) => [...x, { chave: chave(), nome: a.name, food: a, candidatos: [], g: "100", ia: false }]);
  const ok = ls.filter((l) => l.food && num(l.g) > 0), falta = ls.length - ok.length, temIA = ls.some((l) => l.ia);
  const t = ok.reduce((s, l) => { const f = num(l.g) / 100, a = l.food!; return { kcal: s.kcal + a.kcal * f, p: s.p + a.protein * f, h: s.h + a.carbs * f, g: s.g + a.fat * f, fi: s.fi + (a.fiber ?? 0) * f }; }, { kcal: 0, p: 0, h: 0, g: 0, fi: 0 });
  return (
    <div className="grid gap-6">
      {ls.length > 0 && <ul>{ls.map((l) => { const a = l.food, f = num(l.g) / 100; return (
        <li key={l.chave} className="grid gap-3 border-b border-linha py-4 sm:grid-cols-[1fr_8rem_auto] sm:items-start">
          <div className="min-w-0">
            <p className="font-bold">{l.ia ? l.nome : a?.name}</p>
            {l.ia && <p className="mt-1 flex flex-wrap items-center gap-2"><span className={`etiqueta ${CONF[l.confianca!]?.[1]}`}>{CONF[l.confianca!]?.[0]}</span><span className="dica">Porção entre {l.min} e {l.max} g</span></p>}
            {l.ia && l.candidatos.length > 0 && <div className="campo mt-2"><label htmlFor={`c${l.chave}`}>Corresponde a</label><select id={`c${l.chave}`} className="entrada" value={a && l.candidatos.some((c) => c.id === a.id) ? a.id : ""} onChange={(e) => muda(l.chave, { food: l.candidatos.find((c) => c.id === e.target.value) ?? null })}><option value="">Escolhe o alimento certo</option>{l.candidatos.map((c) => <option key={c.id} value={c.id}>{c.name} ({Math.round(c.kcal)} kcal/100 g)</option>)}</select></div>}
            {l.ia && a && !l.candidatos.some((c) => c.id === a.id) && <p className="mt-1">Escolhido: {a.name}</p>}
            {!a && <div className="mt-2"><p className="erro mb-2">{l.candidatos.length ? "Confirma o alimento para o podermos contar." : "Este alimento não está na tabela. Procura um equivalente ou cria-o."}</p><Pesquisa escolher={(x) => muda(l.chave, { food: x })} /></div>}
            {a && <p className="num dica mt-1.5">Nesta porção: {Math.round(a.kcal * f)} kcal, {r1(a.protein * f)} g proteína, {r1(a.carbs * f)} g hidratos, {r1(a.fat * f)} g gordura{a.fiber != null && `, ${r1(a.fiber * f)} g fibra`}<br />Em 100 g: {Math.round(a.kcal)} kcal, {r1(a.protein)} g proteína. {FONTE[a.source]}</p>}
          </div>
          <div className="campo"><label htmlFor={`g${l.chave}`}>Gramas</label><input id={`g${l.chave}`} className="entrada num" inputMode="decimal" value={l.g} onChange={(e) => muda(l.chave, { g: e.target.value })} aria-invalid={num(l.g) <= 0 || undefined} /></div>
          <button type="button" className="grid size-11 place-items-center justify-self-start sm:mt-7" aria-label={`Retirar ${l.nome}`} onClick={() => setLs((x) => x.filter((y) => y.chave !== l.chave))}><Trash2 size={19} /></button>
        </li>); })}</ul>}
      <Pesquisa escolher={junta} />
      <div>
        <button type="button" className="btn btn-linha btn-p" aria-expanded={manual} onClick={() => setManual(!manual)}><Plus size={17} aria-hidden />Criar alimento com os valores do rótulo</button>
        {manual && <Form limpar className="mt-4 grid gap-3 sm:grid-cols-3" acao={async (e, f) => { const r = await criarAlimento(e, f); if (r.dados) { junta(r.dados as Alimento); setManual(false); } return r; }}>
          <Campo nome="nome" rotulo="Nome" className="sm:col-span-3" maxLength={120} /><Campo nome="kcal" rotulo="Calorias em 100 g" inputMode="decimal" /><Campo nome="proteina" rotulo="Proteína (g)" inputMode="decimal" /><Campo nome="hidratos" rotulo="Hidratos (g)" inputMode="decimal" /><Campo nome="gordura" rotulo="Gordura (g)" inputMode="decimal" /><Campo nome="fibra" rotulo="Fibra (g, opcional)" inputMode="decimal" /><div className="self-end"><Enviar className="btn btn-linha">Criar e juntar</Enviar></div></Form>}
      </div>
      {ls.length > 0 && <Form className="grid gap-4 border-t border-linha pt-5" acao={async (e, f) => {
        if (falta) return { erro: "Há alimentos por confirmar ou sem quantidade." };
        if (temIA && !certeza) return { erro: "Confirma que reviste os alimentos e as quantidades." };
        f.set("itens", JSON.stringify(ok.map((l) => ({ id: l.food!.id, g: num(l.g), ia: l.ia })))); if (comFoto && foto) f.set("foto", foto);
        const r = await guardarRefeicao(e, f); if (r.ok) { setLs([]); aoGuardar?.(); } return r;
      }}>
        <p className="num text-lg"><strong>{Math.round(t.kcal)} kcal</strong>, {r1(t.p)} g proteína, {r1(t.h)} g hidratos, {r1(t.g)} g gordura, {r1(t.fi)} g fibra</p>
        <div className="grid gap-4 sm:grid-cols-2"><Campo nome="tipo" rotulo="Refeição" opcoes={[["", "Escolhe a refeição"], ...refeicoes] as [string, string][]} /><Campo nome="dia" rotulo="Dia" type="date" defaultValue={dia} max={hoje} /></div>
        {temIA && <label className="flex min-h-11 items-start gap-3 py-1"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={certeza} onChange={(e) => setCerteza(e.target.checked)} /><span>Revi os alimentos e as quantidades. Sei que são estimativas.</span></label>}
        {foto && <label className="flex min-h-11 items-start gap-3 py-1"><input type="checkbox" className="mt-1 size-5 shrink-0" checked={comFoto} onChange={(e) => setComFoto(e.target.checked)} /><span>Guardar também a fotografia. Só tu a vês.</span></label>}
        <div><Enviar>Guardar refeição</Enviar></div>
      </Form>}
    </div>
  );
}
