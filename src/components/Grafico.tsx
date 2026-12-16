"use client";
import { useEffect, useRef, useState } from "react";
import { fmtDia } from "@/lib/datas";
type P = { day: string; v: number | null };
const n1 = (v: number, c: number) => v.toLocaleString("pt-PT", { maximumFractionDigits: c });
/** Uma série, um eixo. Linha para evolução, colunas para totais diários. Com tabela para quem não vê o gráfico. */
export function Grafico({ dados, tipo = "linha", unidade, meta, metaRotulo = "Meta", titulo, casas = 1 }: { dados: P[]; tipo?: "linha" | "colunas"; unidade: string; meta?: number | null; metaRotulo?: string; titulo: string; casas?: number }) {
  const caixa = useRef<HTMLDivElement>(null), [W, setW] = useState(640), [i, setI] = useState<number | null>(null);
  useEffect(() => { const e = caixa.current; if (!e) return; const o = new ResizeObserver(() => setW(Math.max(260, e.clientWidth))); o.observe(e); return () => o.disconnect(); }, []);
  const pts = dados.filter((d): d is { day: string; v: number } => d.v != null);
  if (!pts.length) return null;
  const H = 230, L = 46, R = 14, T = 16, B = 30, vs = [...pts.map((p) => p.v), ...(meta ? [meta] : [])];
  let lo = tipo === "colunas" ? 0 : Math.min(...vs), hi = Math.max(...vs);
  if (tipo === "linha") { const f = Math.max((hi - lo) * 0.15, 1); lo -= f; hi += f; } else hi *= 1.1;
  const bruto = (hi - lo) / 4, p10 = 10 ** Math.floor(Math.log10(bruto));
  let passo = ([1, 2, 2.5, 5, 10].find((m) => m * p10 >= bruto) ?? 10) * p10;
  lo = Math.floor(lo / passo) * passo; hi = Math.ceil(hi / passo) * passo;
  if (unidade === "%") { lo = 0; hi = 100; passo = 25; }
  const t = (d: string) => Date.parse(d), t0 = t(dados[0].day), t1 = t(dados.at(-1)!.day), larg = (W - L - R) / dados.length;
  const x = (d: string) => tipo === "colunas" ? L + larg * (dados.findIndex((k) => k.day === d) + 0.5) : t1 === t0 ? (L + W - R) / 2 : L + ((t(d) - t0) / (t1 - t0)) * (W - L - R);
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B), ticks = Array.from({ length: Math.round((hi - lo) / passo) + 1 }, (_, k) => lo + k * passo);
  const sel = i == null ? null : pts[i], bw = Math.min(26, Math.max(3, larg - 4));
  const perto = (cx: number) => { const r = caixa.current!.getBoundingClientRect(), px = cx - r.left; let m = 0; pts.forEach((p, k) => { if (Math.abs(x(p.day) - px) < Math.abs(x(pts[m].day) - px)) m = k; }); setI(m); };
  const eixo = tipo === "colunas" ? [0, Math.floor((dados.length - 1) / 2), dados.length - 1] : t1 === t0 ? [0] : [0, dados.length - 1];
  return (
    <figure>
      <div ref={caixa} className="relative touch-pan-y" onPointerMove={(e) => perto(e.clientX)} onPointerDown={(e) => perto(e.clientX)} onPointerLeave={() => setI(null)}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${titulo}. Último valor: ${n1(pts.at(-1)!.v, casas)} ${unidade}.`} tabIndex={0} className="block max-w-full" onBlur={() => setI(null)}
          onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setI((a) => Math.max(0, Math.min(pts.length - 1, (a ?? pts.length) + (e.key === "ArrowLeft" ? -1 : a == null ? -1 : 1)))); } }}>
          {ticks.map((v) => <g key={v}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e1e5ea" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="12" fill="#515863">{n1(v, passo < 1 ? 1 : 0)}</text></g>)}
          {eixo.map((k, j) => <text key={k} x={eixo.length === 1 ? (L + W - R) / 2 : j === 0 ? L : j === eixo.length - 1 ? W - R : x(dados[k].day)} y={H - 8} fontSize="12" fill="#515863" textAnchor={eixo.length === 1 ? "middle" : j === 0 ? "start" : j === eixo.length - 1 ? "end" : "middle"}>{fmtDia(dados[k].day)}</text>)}
          {sel && <line x1={x(sel.day)} x2={x(sel.day)} y1={T} y2={H - B} stroke="#848c98" />}
          {tipo === "colunas" ? pts.map((p, k) => { const h = Math.max(p.v > 0 ? 2 : 0, y(0) - y(p.v)), r = Math.min(4, bw / 2, h), X = x(p.day) - bw / 2; return <path key={p.day} d={`M${X} ${y(0)}V${y(0) - h + r}Q${X} ${y(0) - h} ${X + r} ${y(0) - h}H${X + bw - r}Q${X + bw} ${y(0) - h} ${X + bw} ${y(0) - h + r}V${y(0)}Z`} fill={i === k ? "#ae0a12" : "#d50f18"} />; })
            : <><path d={pts.map((p, k) => `${k ? "L" : "M"}${x(p.day)} ${y(p.v)}`).join("")} fill="none" stroke="#d50f18" strokeWidth="2" strokeLinejoin="round" />{pts.map((p, k) => (pts.length <= 20 || k === pts.length - 1 || k === i) && <circle key={p.day} cx={x(p.day)} cy={y(p.v)} r={k === i ? 6 : 4} fill="#d50f18" stroke="#fff" strokeWidth="2" />)}</>}
          {meta ? <g><line x1={L} x2={W - R} y1={y(meta)} y2={y(meta)} stroke="#1a1d21" strokeWidth="1.5" strokeDasharray="5 4" /><text x={W - R} y={y(meta) - 6} textAnchor="end" fontSize="12" fontWeight="650" fill="#1a1d21" stroke="#fff" strokeWidth="4" paintOrder="stroke">{metaRotulo}: {n1(meta, casas)} {unidade}</text></g> : null}
        </svg>
        {sel && <div role="status" className="pointer-events-none absolute z-10 rounded bg-tinta px-2.5 py-1.5 text-sm whitespace-nowrap text-white" style={{ top: y(sel.v) > 90 ? y(sel.v) - 62 : y(sel.v) + 14, left: Math.min(Math.max(x(sel.day), 62), W - 62), transform: "translateX(-50%)" }}><strong className="num">{n1(sel.v, casas)} {unidade}</strong><br />{fmtDia(sel.day)}</div>}
      </div>
      <details className="mt-2"><summary className="inline-flex min-h-11 items-center text-sm underline">Ver em tabela</summary><div className="max-h-72 overflow-auto"><table className="tabela"><thead><tr><th>Dia</th><th>{titulo}</th></tr></thead><tbody>{[...pts].reverse().map((p) => <tr key={p.day}><td>{fmtDia(p.day, { day: "numeric", month: "short", year: "numeric" })}</td><td>{n1(p.v, casas)} {unidade}</td></tr>)}</tbody></table></div></details>
    </figure>
  );
}
