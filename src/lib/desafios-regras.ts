// Regras puras dos desafios, testadas em tests/regras.test.mjs.
import { obrigatorio, segunda, somar } from "./datas.ts";
export type Dia = { day: string; feito: boolean };
/** Dias obrigatórios seguidos cumpridos. Hoje por cumprir não quebra; fim de semana é neutro. */
export function sequencia(dias: Dia[], hoje: string) {
  const feitos = new Map(dias.map((d) => [d.day, d.feito]));
  let n = 0;
  for (let d = hoje; feitos.has(d); d = somar(d, -1)) {
    if (!obrigatorio(d)) continue;
    if (feitos.get(d)) n++; else if (d !== hoje) break;
  }
  return n;
}
export type EstadoDia = "feito" | "hoje" | "falhado" | "futuro";
/** Semana de segunda a domingo. Um fim de semana por fazer nunca é "falhado". */
export function semanaDe(dias: Dia[], hoje: string, entrada: string) {
  const s = segunda(hoje), feitos = new Set(dias.filter((d) => d.feito).map((d) => d.day));
  const lista = Array.from({ length: 7 }, (_, i) => somar(s, i)).map((day): { day: string; estado: EstadoDia; conta: boolean } => ({
    day, conta: obrigatorio(day) && day >= entrada,
    estado: feitos.has(day) ? "feito" : day === hoje ? "hoje" : day > hoje || day < entrada || !obrigatorio(day) ? "futuro" : "falhado",
  }));
  const conta = lista.filter((d) => d.conta), feitosN = conta.filter((d) => d.estado === "feito").length;
  return { dias: lista, total: conta.length, feitos: feitosN, pct: conta.length ? Math.round((feitosN / conta.length) * 100) : null };
}
/** Só se conclui hoje ou um dia já passado desta semana. */
export const podeConcluir = (day: string, hoje: string, entrada: string) => day <= hoje && day >= segunda(hoje) && day >= entrada;
