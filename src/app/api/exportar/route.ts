import { q } from "@/lib/db";
import { dentroDoLimite } from "@/lib/limite";
import { utilizador } from "@/lib/sessao";
/** Cópia completa dos dados do próprio, em JSON. */
export async function GET() {
  const u = await utilizador(); if (!u) return new Response(null, { status: 401 });
  if (!(await dentroDoLimite(`exportar:${u.id}`, 5, 3600))) return new Response("Tenta mais tarde.", { status: 429 });
  const [perfil, objetivos, pesos, medidas, treinos, desafios, refeicoes, alimentos, encomendas, adesoes, notificacoes] = await Promise.all([
    q`select * from profiles where user_id=${u.id}`, q`select * from goal_history where user_id=${u.id}`, q`select day, kg, note from weights where user_id=${u.id} order by day`,
    q`select * from measurements where user_id=${u.id} order by day`, q`select day, kind, minutes, note from workouts where user_id=${u.id} order by day`,
    q`select m.day, c.title, m.mandatory, m.completed_at from member_challenges m join challenges c on c.id=m.challenge_id where m.user_id=${u.id} order by m.day`,
    q`select m.day, m.type, i.name, i.grams, i.kcal, i.protein, i.carbs, i.fat, i.fiber, i.micros, i.source, i.ai_estimated from meals m join meal_items i on i.meal_id=m.id where m.user_id=${u.id} order by m.day`,
    q`select name, kcal, protein, carbs, fat, fiber from foods where owner_id=${u.id}`,
    q`select o.number, o.status, o.total_kz, o.payment_method, o.pickup_unit, o.phone, o.note, o.created_at, (select json_agg(json_build_object('nome', name, 'qtd', qty, 'preco', price_kz)) from order_items where order_id=o.id) itens from orders o where o.user_id=${u.id}`,
    q`select plan_name, price_kz, fee_kz, status, starts_on, ends_on, created_at from memberships where user_id=${u.id}`, q`select title, body, created_at from notifications where user_id=${u.id}`,
  ]);
  return new Response(JSON.stringify({ conta: { nome: u.name, email: u.email }, perfil: perfil[0] ?? null, objetivos, pesos, medidas, treinos, desafios, refeicoes, alimentos, encomendas, adesoes, notificacoes }, null, 2), { headers: { "content-type": "application/json; charset=utf-8", "content-disposition": 'attachment; filename="fitness-house-os-meus-dados.json"', "cache-control": "private, no-store" } });
}
