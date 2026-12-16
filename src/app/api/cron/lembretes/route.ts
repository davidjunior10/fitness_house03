import { timingSafeEqual } from "node:crypto";
import { q } from "@/lib/db";
const igual = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
/** Tarefa diária: lembretes na aplicação, avisos de fim de plano e limpeza de dados fora do prazo. */
export async function GET(req: Request) {
  const s = process.env.CRON_SECRET;
  if (!s || !igual(req.headers.get("authorization") ?? "", `Bearer ${s}`)) return new Response(null, { status: 401 });
  const l = await q`insert into notifications (user_id, title, body, href, dedupe)
    select p.user_id, 'O desafio de hoje está à tua espera', 'Cumpre-o para pôr mais um disco na barra desta semana.', '/app/desafios', 'desafio:'||(now() at time zone p.timezone)::date
    from profiles p where p.reminders and extract(isodow from now() at time zone p.timezone) < 6
      and not exists (select 1 from member_challenges m where m.user_id=p.user_id and m.day=(now() at time zone p.timezone)::date and m.completed_at is not null)
    on conflict (user_id, dedupe) do nothing returning id`;
  const f = await q`insert into notifications (user_id, title, body, href, dedupe)
    select user_id, 'O teu plano está a acabar', plan_name||' termina a '||to_char(ends_on,'DD/MM/YYYY')||'.', '/app/plano', 'fim:'||id from memberships
    where status='ativa' and ends_on between current_date and current_date+5 on conflict (user_id, dedupe) do nothing returning id`;
  await q`delete from carts where user_id is null and updated_at < now()-interval '30 days'`;
  await q`delete from limites where inicio < now()-interval '2 days'`;
  await q`delete from "session" where "expiresAt" < now()`;
  await q`delete from notifications where created_at < now()-interval '180 days'`;
  await q`delete from contact_messages where created_at < now()-interval '1 year'`;
  await q`delete from audit_log where at < now()-interval '2 years'`;
  return Response.json({ lembretes: l.length, planos: f.length });
}
