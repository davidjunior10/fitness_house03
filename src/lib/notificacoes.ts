import "server-only";
import { q } from "./db";
export async function notificar(user: string, title: string, body: string, href: string | null, dedupe: string | null) {
  await q`insert into notifications (user_id, title, body, href, dedupe) values (${user}, ${title}, ${body}, ${href}, ${dedupe}) on conflict (user_id, dedupe) do nothing`;
}
export const porLer = async (user: string) => (await q<{ n: number }>`select count(*) n from notifications where user_id=${user} and read_at is null`)[0].n;
