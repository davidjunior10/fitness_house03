"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Aviso, caixa, decimal, dia, executar, id, inteiro, telefone, texto, type Estado } from "@/lib/acao";
import { fusoValido, FUSO, hojeEm, idade, somar } from "@/lib/datas";
import { q, tx, type Q } from "@/lib/db";
import { entradaDe } from "@/lib/desafios";
import { podeConcluir } from "@/lib/desafios-regras";
import { guardar, temFicheiro } from "@/lib/ficheiros";
import { sugerirMetas, validarAlvo, type Perfil } from "@/lib/fitness";
import { exigirLogin, exigirMembro, perfilDe } from "@/lib/sessao";

const OBJ = z.enum(["ganhar_massa", "perder_gordura", "manter_peso", "condicao_geral"], "Escolhe um objetivo.");
const ATI = z.enum(["sedentario", "leve", "moderado", "alto", "muito_alto"], "Escolhe o nível de atividade.");
const EXP = z.enum(["iniciante", "intermedio", "avancado"], "Escolhe a experiência.");
const SEXO = z.enum(["f", "m"]).optional(), PESO = decimal(30, 350, "peso"), ALTURA = decimal(100, 250, "valor"), CM = decimal(15, 250, "valor").optional();
const pronto = (ok = "Guardado."): Estado => { revalidatePath("/app", "layout"); return { ok }; };
function idadeOk(nasc: string, hoje: string) { const i = idade(nasc, hoje); if (i < 18) throw new Aviso("A área de treino é para maiores de 18 anos. Fala com a equipa na receção."); if (i > 100) throw new Aviso("Confirma a data de nascimento."); return i; }
/** Volta a calcular as metas sugeridas, exceto quando o membro definiu as suas. */
async function recalcular(user: string, db: Q = q) {
  const [p] = await db<Perfil>`select * from profiles where user_id=${user}`; if (!p || p.targets_custom) return;
  const [w] = await db<{ kg: number }>`select kg from weights where user_id=${user} order by day desc limit 1`;
  const m = sugerirMetas({ peso: w?.kg ?? p.start_weight_kg, altura: p.height_cm, idade: idade(p.birth_date, hojeEm(p.timezone)), sexo: p.sex, atividade: p.activity, objetivo: p.goal });
  await db`update profiles set kcal_target=${Math.min(6000, m.kcal)}, protein_target=${m.proteina}, carbs_target=${m.hidratos}, fat_target=${m.gordura}, updated_at=now() where user_id=${user}`;
}
export async function comecar(_: Estado, f: FormData): Promise<Estado> {
  const u = await exigirLogin("/comecar");
  if (await perfilDe(u.id)) redirect("/app");
  return executar(z.object({ nascimento: dia, sexo: SEXO, altura: ALTURA, peso: PESO, alvo: PESO.optional(), objetivo: OBJ, atividade: ATI, experiencia: EXP, telefone: telefone.optional(), fuso: z.string().max(60).optional(), cintura: CM, anca: CM, peito: CM, braco: CM, coxa: CM, foto: z.any().optional(), consentimento: caixa.refine((v) => v, "Precisamos da tua autorização para guardar estes dados.") }), f, async (d) => {
    const fuso = d.fuso && fusoValido(d.fuso) ? d.fuso : FUSO, hoje = hojeEm(fuso); idadeOk(d.nascimento, hoje);
    const livre = d.objetivo === "manter_peso" || d.objetivo === "condicao_geral";
    if (!d.alvo && !livre) return { erro: "Revê os campos assinalados.", campos: { alvo: "Indica o peso que queres atingir." } };
    const alvo = d.alvo ?? d.peso, mau = validarAlvo(d.objetivo, d.peso, alvo, d.altura);
    if (mau) return { erro: "Revê os campos assinalados.", campos: { alvo: mau } };
    await tx(async (q) => {
      const foto = temFicheiro(d.foto) ? await guardar(d.foto, "avatar", u.id, q) : null;
      await q`insert into profiles (user_id, birth_date, sex, height_cm, start_weight_kg, target_weight_kg, goal, activity, experience, timezone, phone, photo_id, health_consent_at)
        values (${u.id}, ${d.nascimento}, ${d.sexo ?? null}, ${d.altura}, ${d.peso}, ${alvo}, ${d.objetivo}, ${d.atividade}, ${d.experiencia}, ${fuso}, ${d.telefone ?? null}, ${foto}, now())`;
      await q`insert into weights (user_id, day, kg) values (${u.id}, ${hoje}, ${d.peso})`;
      if (d.cintura || d.anca || d.peito || d.braco || d.coxa) await q`insert into measurements (user_id, day, waist_cm, hip_cm, chest_cm, arm_cm, thigh_cm) values (${u.id}, ${hoje}, ${d.cintura ?? null}, ${d.anca ?? null}, ${d.peito ?? null}, ${d.braco ?? null}, ${d.coxa ?? null})`;
      await recalcular(u.id, q);
      await q`insert into goal_history (user_id, goal, target_weight_kg, kcal_target, protein_target) select user_id, goal, target_weight_kg, kcal_target, protein_target from profiles where user_id=${u.id}`;
    });
    revalidatePath("/", "layout"); redirect("/app");
  });
}
function diaPassado(d: string, hoje: string) { if (d > hoje) throw new Aviso("Não podes registar um dia futuro."); if (d < somar(hoje, -366)) throw new Aviso("Só aceitamos registos do último ano."); }
export async function registarPeso(_: Estado, f: FormData) {
  const { u, hoje } = await exigirMembro();
  return executar(z.object({ dia, kg: PESO, nota: texto(200).optional() }), f, async (d) => {
    diaPassado(d.dia, hoje);
    await q`insert into weights (user_id, day, kg, note) values (${u.id}, ${d.dia}, ${d.kg}, ${d.nota ?? null}) on conflict (user_id, day) do update set kg=excluded.kg, note=excluded.note`;
    await recalcular(u.id); return pronto("Peso registado.");
  });
}
export async function registarMedidas(_: Estado, f: FormData) {
  const { u, hoje } = await exigirMembro();
  return executar(z.object({ dia, cintura: CM, anca: CM, peito: CM, braco: CM, coxa: CM, gordura: decimal(2, 70, "valor").optional() }), f, async (d) => {
    diaPassado(d.dia, hoje);
    if (![d.cintura, d.anca, d.peito, d.braco, d.coxa, d.gordura].some((x) => x !== undefined)) throw new Aviso("Preenche pelo menos uma medida.");
    await q`insert into measurements (user_id, day, waist_cm, hip_cm, chest_cm, arm_cm, thigh_cm, body_fat_pct) values (${u.id}, ${d.dia}, ${d.cintura ?? null}, ${d.anca ?? null}, ${d.peito ?? null}, ${d.braco ?? null}, ${d.coxa ?? null}, ${d.gordura ?? null})
      on conflict (user_id, day) do update set waist_cm=coalesce(excluded.waist_cm, measurements.waist_cm), hip_cm=coalesce(excluded.hip_cm, measurements.hip_cm), chest_cm=coalesce(excluded.chest_cm, measurements.chest_cm), arm_cm=coalesce(excluded.arm_cm, measurements.arm_cm), thigh_cm=coalesce(excluded.thigh_cm, measurements.thigh_cm), body_fat_pct=coalesce(excluded.body_fat_pct, measurements.body_fat_pct)`;
    return pronto("Medidas registadas.");
  });
}
export async function registarTreino(_: Estado, f: FormData) {
  const { u, hoje } = await exigirMembro();
  return executar(z.object({ dia, tipo: texto(60), minutos: inteiro(1, 600), nota: texto(300).optional() }), f, async (d) => {
    diaPassado(d.dia, hoje);
    await q`insert into workouts (user_id, day, kind, minutes, note) values (${u.id}, ${d.dia}, ${d.tipo}, ${d.minutos}, ${d.nota ?? null})`; return pronto("Treino registado.");
  });
}
/** Apaga um registo do próprio. A tabela vem de uma lista fechada, nunca do pedido. */
export async function apagarRegisto(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ tipo: z.enum(["peso", "medida", "treino"]), id }), f, async (d) => {
    if (d.tipo === "peso") {
      if ((await q<{ n: number }>`select count(*) n from weights where user_id=${u.id}`)[0].n < 2) throw new Aviso("Precisas de manter pelo menos um peso registado.");
      await q`delete from weights where id=${d.id} and user_id=${u.id}`; await recalcular(u.id);
    } else if (d.tipo === "medida") await q`delete from measurements where id=${d.id} and user_id=${u.id}`;
    else await q`delete from workouts where id=${d.id} and user_id=${u.id}`;
    return pronto("Registo apagado.");
  });
}
export async function concluirDesafio(_: Estado, f: FormData) {
  const { u, p, hoje } = await exigirMembro();
  return executar(z.object({ dia, desfazer: z.literal("1").optional() }), f, async (d) => {
    if (!podeConcluir(d.dia, hoje, entradaDe(p))) throw new Aviso("Só podes marcar desafios de hoje ou de dias já passados desta semana.");
    const r = d.desfazer ? await q`update member_challenges set completed_at=null where user_id=${u.id} and day=${d.dia} and completed_at is not null returning day`
      : await q`update member_challenges set completed_at=now() where user_id=${u.id} and day=${d.dia} and completed_at is null returning day`;
    if (!r.length) throw new Aviso("Este desafio já estava atualizado.");
    return pronto(d.desfazer ? "Desafio reaberto." : "Desafio concluído.");
  });
}
export async function guardarPerfil(_: Estado, f: FormData) {
  const { u, p, hoje } = await exigirMembro();
  return executar(z.object({ nome: texto(100, 2), telefone: telefone.optional(), nascimento: dia, sexo: SEXO, altura: ALTURA, atividade: ATI, experiencia: EXP, fuso: z.string().refine(fusoValido, "Fuso horário inválido."), foto: z.any().optional() }), f, async (d) => {
    idadeOk(d.nascimento, hoje);
    await tx(async (q) => {
      const foto = temFicheiro(d.foto) ? await guardar(d.foto, "avatar", u.id, q) : p.photo_id;
      await q`update "user" set name=${d.nome}, "updatedAt"=now() where id=${u.id}`;
      await q`update profiles set phone=${d.telefone ?? null}, birth_date=${d.nascimento}, sex=${d.sexo ?? null}, height_cm=${d.altura}, activity=${d.atividade}, experience=${d.experiencia}, timezone=${d.fuso}, photo_id=${foto}, updated_at=now() where user_id=${u.id}`;
      if (foto !== p.photo_id && p.photo_id) await q`delete from media where id=${p.photo_id} and owner_id=${u.id}`;
      await recalcular(u.id, q);
    });
    return pronto("Perfil guardado.");
  });
}
export async function guardarObjetivo(_: Estado, f: FormData) {
  const { u, p } = await exigirMembro();
  return executar(z.object({ objetivo: OBJ, alvo: PESO }), f, async (d) => {
    const [w] = await q<{ kg: number }>`select kg from weights where user_id=${u.id} order by day desc limit 1`;
    const mau = validarAlvo(d.objetivo, w.kg, d.alvo, p.height_cm); if (mau) return { erro: "Revê os campos assinalados.", campos: { alvo: mau } };
    await tx(async (q) => {
      // um objetivo novo começa a contar a partir do peso atual
      const novo = d.objetivo !== p.goal || d.alvo !== p.target_weight_kg;
      await q`update profiles set goal=${d.objetivo}, target_weight_kg=${d.alvo}, start_weight_kg=case when ${novo} then ${w.kg}::numeric else start_weight_kg end, updated_at=now() where user_id=${u.id}`;
      await recalcular(u.id, q);
      if (novo) await q`insert into goal_history (user_id, goal, target_weight_kg, kcal_target, protein_target) select user_id, goal, target_weight_kg, kcal_target, protein_target from profiles where user_id=${u.id}`;
    });
    return pronto("Objetivo guardado.");
  });
}
export async function guardarMetas(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  if (f.get("repor") === "1") { await q`update profiles set targets_custom=false where user_id=${u.id}`; await recalcular(u.id); return pronto("Voltaste às metas sugeridas."); }
  return executar(z.object({ kcal: inteiro(1000, 6000), proteina: inteiro(20, 400), hidratos: inteiro(0, 900), gordura: inteiro(10, 300) }), f, async (d) => {
    const soma = d.proteina * 4 + d.hidratos * 4 + d.gordura * 9;
    if (Math.abs(soma - d.kcal) > d.kcal * 0.2) throw new Aviso(`Os macronutrientes somam ${Math.round(soma)} kcal, longe da meta de ${d.kcal}. Ajusta os valores.`);
    await q`update profiles set kcal_target=${d.kcal}, protein_target=${d.proteina}, carbs_target=${d.hidratos}, fat_target=${d.gordura}, targets_custom=true, updated_at=now() where user_id=${u.id}`; return pronto("Metas guardadas.");
  });
}
export async function guardarDefinicoes(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ partilhar: caixa, lembretes: caixa, ia: caixa }), f, async (d) => {
    await q`update profiles set share_progress=${d.partilhar}, reminders=${d.lembretes}, ai_consent_at=case when ${d.ia} then coalesce(ai_consent_at, now()) end, updated_at=now() where user_id=${u.id}`; return pronto();
  });
}
export async function lerNotificacoes() { const { u } = await exigirMembro(); await q`update notifications set read_at=now() where user_id=${u.id} and read_at is null`; return pronto("Tudo lido."); }
export async function pedirAdesao(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ plano: id, pagamento: z.enum(["transferencia", "tpa"], "Escolhe como pagar."), familia: caixa }), f, async (d) => {
    const [p] = await q<{ id: string; name: string; price_kz: number; months: number; family_discount: boolean }>`select * from plans where id=${d.plano} and active`; if (!p) throw new Aviso("Este plano já não está disponível.");
    const [a] = await q<{ n: number }>`select count(*) n from memberships where user_id=${u.id} and status='ativa'`;
    const [s] = await q<{ value: string }>`select value from settings where key='inscricao_kz'`;
    const taxa = a.n ? 0 : Math.max(0, Number(s?.value ?? 0) || 0), preco = d.familia && p.family_discount ? Math.round(p.price_kz * 0.9) : p.price_kz;
    const r = await q`insert into memberships (user_id, plan_id, plan_name, months, price_kz, fee_kz, payment_method) values (${u.id}, ${p.id}, ${p.name + (d.familia && p.family_discount ? " (pacote família, a confirmar)" : "")}, ${p.months}, ${preco}, ${taxa}, ${d.pagamento}) on conflict do nothing returning id`;
    if (!r.length) throw new Aviso("Já tens um pedido por pagar. Conclui-o ou cancela-o primeiro.");
    return pronto("Pedido registado. Falta o pagamento.");
  });
}
export async function cancelarAdesao(_: Estado, f: FormData) {
  const { u } = await exigirMembro();
  return executar(z.object({ alvo: id }), f, async (d) => { const r = await q`update memberships set status='cancelada' where id=${d.alvo} and user_id=${u.id} and status='pendente' returning id`; if (!r.length) throw new Aviso("Este pedido já não pode ser cancelado aqui."); return pronto("Pedido cancelado."); });
}
