import "server-only";
import { q } from "./db";
import { normalizar } from "./formato";
export const REFEICOES: Record<string, string> = { pequeno_almoco: "Pequeno-almoço", almoco: "Almoço", jantar: "Jantar", lanche: "Lanches", outra: "Outra refeição" };
export const MICROS: Record<string, [string, string]> = { acucar: ["Açúcares", "g"], saturada: ["Gordura saturada", "g"], sodio: ["Sódio", "mg"], calcio: ["Cálcio", "mg"], ferro: ["Ferro", "mg"], magnesio: ["Magnésio", "mg"], potassio: ["Potássio", "mg"], zinco: ["Zinco", "mg"], vit_a: ["Vitamina A", "µg"], vit_c: ["Vitamina C", "mg"], vit_d: ["Vitamina D", "µg"], b12: ["Vitamina B12", "µg"], folato: ["Folato", "µg"] };
export type Alimento = { id: string; name: string; name_en: string | null; kcal: number; protein: number; carbs: number; fat: number; fiber: number | null; micros: Record<string, number>; source: "usda" | "membro" | "ginasio" };
/** Todas as palavras têm de existir (pesquisa) ou, com "solto", pelo menos a primeira (sugestões do scanner). */
export async function procurar(texto: string, user: string, solto = false, limite = 20) {
  const t = [...new Set(normalizar(texto).split(" ").filter((x) => x.length > 1))].slice(0, 8);
  if (!t.length) return [];
  // certo: o alimento principal é o primeiro nome e todas as palavras existem ("cheese" não é "Bread, cheese")
  return q<Alimento & { certo: boolean }>`
    select id, name, name_en, kcal, protein, carbs, fat, fiber, micros, source, (inicio and hits=${t.length}) certo from (
      select f.*, (select count(*) from unnest(${t}::text[]) w where (' '||f.search) like '% '||w||'%')::int hits,
        (f.search like ${t[0]}||'%' or lower(coalesce(f.name_en, f.name)) like ${t[0]}||'%') inicio from foods f
      where (f.source <> 'membro' or f.owner_id=${user}) and (' '||f.search) like '% '||${t[0]}||'%') x
    where ${solto} or hits=${t.length}
    order by inicio desc, hits desc, curated desc, (source='membro') desc, length(search) limit ${limite}`;
}
export type Item = { id: string; meal_id: string; type: string; photo_id: string | null; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; fiber: number | null; micros: Record<string, number>; source: string; ai_estimated: boolean };
export const itensDoDia = (user: string, dia: string) => q<Item>`select i.*, m.type, m.photo_id from meal_items i join meals m on m.id=i.meal_id where m.user_id=${user} and m.day=${dia} order by m.created_at, i.id`;
export function somarItens(it: Pick<Item, "grams" | "kcal" | "protein" | "carbs" | "fat" | "fiber" | "micros">[]) {
  const t = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, fibraParcial: false, micros: {} as Record<string, { v: number; parcial: boolean }> };
  for (const i of it) {
    const f = i.grams / 100;
    t.kcal += i.kcal * f; t.protein += i.protein * f; t.carbs += i.carbs * f; t.fat += i.fat * f;
    if (i.fiber == null) t.fibraParcial = true; else t.fiber += i.fiber * f;
    for (const k of Object.keys(MICROS)) { const m = (t.micros[k] ??= { v: 0, parcial: false }); if (i.micros?.[k] == null) m.parcial = true; else m.v += i.micros[k] * f; }
  }
  return t;
}
export type TotalDia = { day: string; kcal: number; protein: number };
export const totaisPorDia = (user: string, de: string, ate: string) => q<TotalDia>`select m.day, sum(i.kcal*i.grams/100)::float8 kcal, sum(i.protein*i.grams/100)::float8 protein from meals m join meal_items i on i.meal_id=m.id where m.user_id=${user} and m.day between ${de} and ${ate} group by m.day order by m.day`;
