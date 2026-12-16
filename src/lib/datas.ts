// Datas de calendário como "AAAA-MM-DD", sempre no fuso do membro.
export const FUSO = "Africa/Luanda";
export function fusoValido(tz: string) { try { new Intl.DateTimeFormat("pt", { timeZone: tz }); return true; } catch { return false; } }
export function hojeEm(tz = FUSO, agora = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: fusoValido(tz) ? tz : FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);
}
const utc = (d: string) => new Date(`${d}T00:00:00Z`);
export const somar = (d: string, n: number) => { const x = utc(d); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const diaSemana = (d: string) => utc(d).getUTCDay() || 7; // 1 = segunda … 7 = domingo
export const obrigatorio = (d: string) => diaSemana(d) < 6;
export const segunda = (d: string) => somar(d, 1 - diaSemana(d));
export const diasEntre = (a: string, b: string) => Math.round((+utc(b) - +utc(a)) / 864e5);
export const diaValido = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(+utc(d)) && utc(d).toISOString().slice(0, 10) === d;
export function somarMeses(d: string, n: number) { const x = utc(d), dia = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + n); const ult = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(dia, ult)); return x.toISOString().slice(0, 10); }
export const fmtDia = (d: string, o: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => new Intl.DateTimeFormat("pt-PT", { timeZone: "UTC", ...o }).format(utc(d));
export const fmtDataHora = (d: Date | string) => new Intl.DateTimeFormat("pt-PT", { timeZone: FUSO, dateStyle: "short", timeStyle: "short" }).format(new Date(d));
export function idade(nasc: string, hoje: string) { const [a, m, d] = nasc.split("-").map(Number), [A, M, D] = hoje.split("-").map(Number); return A - a - (M < m || (M === m && D < d) ? 1 : 0); }
