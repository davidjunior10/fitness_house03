import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { q } from "./db";
import { utilizador } from "./sessao";
import { configurado } from "./ambiente";
import V from "./vitrine.json";
export type Produto = { id: string; slug: string; name: string; description: string; price_kz: number | null; stock: number; category_id: string | null; category: string | null; category_slug: string | null; active: boolean; featured: boolean; sample: boolean; images: string[] };
export const COOKIE = "fh_carrinho";
const uuid = (s?: string) => (s && /^[0-9a-f-]{36}$/i.test(s) ? s : null);

type Filtro = { busca?: string; categoria?: string; ordem?: string; stock?: boolean; min?: number; max?: number; destaque?: boolean; slug?: string; todos?: boolean; id?: string };
/** Os mesmos filtros, sobre o conteúdo inicial, enquanto não há base de dados. */
function daVitrine(f: Filtro) {
  const b = f.busca?.toLowerCase(), l = (V.produtos as Produto[]).filter((p) => (!f.slug || p.slug === f.slug) && (!f.id || p.id === f.id) && (!b || `${p.name} ${p.description}`.toLowerCase().includes(b)) && (!f.categoria || p.category_slug === f.categoria) && (!f.stock || p.stock > 0) && (!f.destaque || p.featured) && (f.min == null || (p.price_kz != null && p.price_kz >= f.min)) && (f.max == null || (p.price_kz != null && p.price_kz <= f.max)));
  return f.ordem === "nome" ? l.sort((a, z) => a.name.localeCompare(z.name, "pt")) : l;
}
export async function produtos(f: Filtro = {}) {
  if (!configurado) return daVitrine(f);
  const b = f.busca ? `%${f.busca.slice(0, 80).replace(/[\\%_]/g, "\\$&")}%` : null;
  const ordem = ["preco-asc", "preco-desc", "nome"].includes(f.ordem ?? "") ? f.ordem : "recentes";
  return q<Produto>`
    select p.*, c.name category, c.slug category_slug,
      coalesce((select array_agg(i.media_id order by i.sort) from product_images i where i.product_id=p.id), '{}') images
    from products p left join categories c on c.id=p.category_id
    where (${f.todos ?? false} or p.active)
      and (${f.slug ?? null}::text is null or p.slug=${f.slug ?? null}) and (${uuid(f.id)}::uuid is null or p.id=${uuid(f.id)})
      and (${b}::text is null or p.name ilike ${b} or p.description ilike ${b})
      and (${f.categoria ?? null}::text is null or c.slug=${f.categoria ?? null})
      and (not ${f.stock ?? false} or p.stock>0) and (not ${f.destaque ?? false} or p.featured)
      and (${f.min ?? null}::int is null or p.price_kz>=${f.min ?? null}) and (${f.max ?? null}::int is null or p.price_kz<=${f.max ?? null})
    order by case when ${ordem}='preco-asc' then p.price_kz end asc, case when ${ordem}='preco-desc' then p.price_kz end desc nulls last,
      case when ${ordem}='nome' then p.name end asc, p.created_at desc limit 200`;
}
export const categorias = cache(async () => !configurado ? V.categorias : q<{ id: string; slug: string; name: string; sort: number }>`select * from categories order by sort, name`);

/** Carrinho atual. Com sessão usa sempre o do utilizador; sem sessão, o do cookie (nunca o de outra conta). */
export const carrinhoId = cache(async () => {
  if (!configurado) return null;
  const u = await utilizador();
  if (u) return (await q<{ id: string }>`select id from carts where user_id=${u.id}`)[0]?.id ?? null;
  const c = uuid((await cookies()).get(COOKIE)?.value);
  return c ? (await q<{ id: string }>`select id from carts where id=${c} and user_id is null`)[0]?.id ?? null : null;
});
export type Linha = { product_id: string; slug: string; name: string; price_kz: number; stock: number; active: boolean; qty: number; image: string | null };
export const linhas = cache(async () => {
  const c = await carrinhoId();
  return c ? q<Linha>`select i.product_id, i.qty, p.slug, p.name, coalesce(p.price_kz, 0) price_kz, p.stock, (p.active and p.price_kz is not null) active, (select media_id from product_images where product_id=p.id order by sort limit 1) image
    from cart_items i join products p on p.id=i.product_id where i.cart_id=${c} order by p.name` : [];
});
export const contarCarrinho = async () => (await linhas()).reduce((a, l) => a + l.qty, 0);
