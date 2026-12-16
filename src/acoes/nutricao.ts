"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Aviso, decimal, dia, executar, id, texto, type Estado } from "@/lib/acao";
import { somar } from "@/lib/datas";
import { q, tx } from "@/lib/db";
import { guardar, temFicheiro } from "@/lib/ficheiros";
import { normalizar } from "@/lib/formato";
import { dentroDoLimite } from "@/lib/limite";
import { procurar, type Alimento } from "@/lib/nutricao";
import { exigirMembro } from "@/lib/sessao";
const TIPO = z.enum(["pequeno_almoco", "almoco", "jantar", "lanche", "outra"], "Escolhe a refeição.");
const pronto = (ok: string, dados?: unknown): Estado => { revalidatePath("/app", "layout"); return { ok, dados }; };
export async function procurarAlimentos(t: string): Promise<Alimento[]> {
  const { u } = await exigirMembro();
  if (typeof t !== "string" || t.length > 80 || !(await dentroDoLimite(`pesquisa:${u.id}`, 120, 60))) return [];
  return procurar(t, u.id);
}
export async function guardarRefeicao(_: Estado, f: FormData) {
  const { u, hoje } = await exigirMembro();
  const Itens = z.array(z.object({ id, g: z.number().positive().max(5000), ia: z.boolean() })).min(1).max(30);
  return executar(z.object({ dia, tipo: TIPO, itens: z.string().max(8000), foto: z.any().optional() }), f, async (d) => {
    if (d.dia > hoje || d.dia < somar(hoje, -366)) throw new Aviso("Escolhe um dia do último ano.");
    let cru: unknown; try { cru = JSON.parse(d.itens); } catch { throw new Aviso("Pedido inválido."); }
    const its = Itens.safeParse(cru); if (!its.success) throw new Aviso("Indica a quantidade de cada alimento, entre 1 e 5000 g.");
    await tx(async (q) => {
      const foto = temFicheiro(d.foto) ? await guardar(d.foto, "refeicao", u.id, q) : null;
      const [m] = await q<{ id: string }>`insert into meals (user_id, day, type, photo_id) values (${u.id}, ${d.dia}, ${d.tipo}, ${foto}) returning id`;
      for (const i of its.data) {
        // os valores nutricionais vêm sempre da base, nunca do pedido
        const r = await q`insert into meal_items (meal_id, food_id, name, grams, kcal, protein, carbs, fat, fiber, micros, source, ai_estimated)
          select ${m.id}::uuid, id, name, ${i.g}::numeric, kcal, protein, carbs, fat, fiber, micros, source, ${i.ia}::boolean from foods where id=${i.id} and (source <> 'membro' or owner_id=${u.id}) returning id`;
        if (!r.length) throw new Aviso("Um dos alimentos já não existe. Procura-o outra vez.");
      }
    });
    return pronto("Refeição guardada.");
  });
}
export async function criarAlimento(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ nome: texto(120, 2), kcal: decimal(0, 900), proteina: decimal(0, 100), hidratos: decimal(0, 100), gordura: decimal(0, 100), fibra: decimal(0, 100).optional() }), f, async (d) => {
    if (d.proteina + d.hidratos + d.gordura > 101) throw new Aviso("Proteína, hidratos e gordura não podem somar mais de 100 g em 100 g de alimento.");
    if (d.proteina * 4 + d.gordura * 9 > d.kcal * 1.25 + 15) throw new Aviso("As calorias não batem certo com a proteína e a gordura. Confirma o rótulo.");
    if (!(await dentroDoLimite(`alimento:${u.id}`, 60, 86400))) throw new Aviso("Muitos alimentos criados hoje.");
    const [a] = await q<Alimento>`insert into foods (name, kcal, protein, carbs, fat, fiber, source, owner_id, search) values (${d.nome}, ${d.kcal}, ${d.proteina}, ${d.hidratos}, ${d.gordura}, ${d.fibra ?? null}, 'membro', ${u.id}, ${normalizar(d.nome)}) returning id, name, name_en, kcal, protein, carbs, fat, fiber, micros, source`;
    return { ok: "Alimento criado.", dados: a };
  });
}
export async function alterarItem(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ id, gramas: decimal(0, 5000) }), f, async (d) => {
    if (d.gramas === 0) {
      await tx(async (q) => {
        const [i] = await q<{ meal_id: string }>`delete from meal_items i using meals m where i.id=${d.id} and m.id=i.meal_id and m.user_id=${u.id} returning i.meal_id`; if (!i) return;
        const [m] = await q<{ photo_id: string | null }>`delete from meals m where id=${i.meal_id} and not exists (select 1 from meal_items where meal_id=m.id) returning photo_id`;
        if (m?.photo_id) await q`delete from media where id=${m.photo_id} and owner_id=${u.id}`;
      });
      return pronto("Alimento retirado.");
    }
    await q`update meal_items i set grams=${d.gramas} from meals m where i.id=${d.id} and m.id=i.meal_id and m.user_id=${u.id}`; return pronto("Quantidade corrigida.");
  });
}
