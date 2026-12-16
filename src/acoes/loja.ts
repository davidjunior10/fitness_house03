"use server";
import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Aviso, executar, id, telefone, texto, type Estado } from "@/lib/acao";
import { q, tx } from "@/lib/db";
import { guardar, temFicheiro } from "@/lib/ficheiros";
import { dentroDoLimite } from "@/lib/limite";
import { carrinhoId, COOKIE } from "@/lib/loja";
import { criarReferencia, proxypayAtivo } from "@/lib/proxypay";
import { utilizador } from "@/lib/sessao";

async function abrirCarrinho() {
  const c = await carrinhoId(); if (c) return c;
  const u = await utilizador();
  if (u) return (await q<{ id: string }>`insert into carts (user_id) values (${u.id}) on conflict (user_id) do update set updated_at=now() returning id`)[0].id;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (!(await dentroDoLimite(`carrinho:${ip}`, 60, 3600))) throw new Aviso("Muitos pedidos. Tenta mais tarde.");
  const [n] = await q<{ id: string }>`insert into carts default values returning id`;
  (await cookies()).set(COOKIE, n.id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return n.id;
}
export async function adicionar(_: Estado, f: FormData) {
  return executar(z.object({ produto: id, qtd: z.coerce.number().int().min(1).max(20).default(1) }), f, async (d) => {
    const [p] = await q<{ stock: number }>`select stock from products where id=${d.produto} and active and price_kz is not null`;
    if (!p) throw new Aviso("Este produto já não está disponível.");
    if (p.stock < 1) throw new Aviso("Este produto está esgotado.");
    const c = await abrirCarrinho();
    await q`insert into cart_items (cart_id, product_id, qty) values (${c}, ${d.produto}, least(${d.qtd}::int, ${p.stock}::int))
      on conflict (cart_id, product_id) do update set qty=least(cart_items.qty+excluded.qty, ${p.stock}::int, 20)`;
    revalidatePath("/", "layout"); return { ok: "Adicionado ao carrinho." };
  });
}
export async function quantidade(_: Estado, f: FormData) {
  return executar(z.object({ produto: id, qtd: z.coerce.number().int().min(0).max(20) }), f, async (d) => {
    const c = await carrinhoId(); if (!c) throw new Aviso("O carrinho está vazio.");
    if (d.qtd === 0) await q`delete from cart_items where cart_id=${c} and product_id=${d.produto}`;
    else await q`update cart_items i set qty=least(${d.qtd}::int, greatest(p.stock,1)) from products p where p.id=i.product_id and i.cart_id=${c} and i.product_id=${d.produto}`;
    revalidatePath("/", "layout"); return { ok: "Carrinho atualizado." };
  });
}
/** Depois de entrar: junta o carrinho anónimo deste browser ao da conta. */
export async function juntarCarrinho() {
  const u = await utilizador(); if (!u) return;
  const jar = await cookies(), c = jar.get(COOKIE)?.value;
  if (!c || !/^[0-9a-f-]{36}$/i.test(c)) return;
  await tx(async (q) => {
    const [a] = await q<{ id: string }>`select id from carts where id=${c} and user_id is null for update`; if (!a) return;
    const [m] = await q<{ id: string }>`insert into carts (user_id) values (${u.id}) on conflict (user_id) do update set updated_at=now() returning id`;
    await q`insert into cart_items (cart_id, product_id, qty) select ${m.id}::uuid, product_id, qty from cart_items where cart_id=${a.id} on conflict (cart_id, product_id) do update set qty=least(20, cart_items.qty+excluded.qty)`;
    await q`delete from carts where id=${a.id}`;
  });
  jar.delete(COOKIE);
}
export async function encomendar(_: Estado, f: FormData): Promise<Estado> {
  const u = await utilizador(); if (!u) return { erro: "Entra na tua conta para encomendar." };
  return executar(z.object({ chave: id, unidade: z.enum(["huambo", "caala"], "Escolhe a unidade."), telefone, nota: texto(500).optional(), pagamento: z.enum(["transferencia", "tpa", "referencia"], "Escolhe como pagar."), total: z.coerce.number().int() }), f, async (d) => {
    if (d.pagamento === "referencia" && !proxypayAtivo()) throw new Aviso("O pagamento por referência ainda não está disponível.");
    if (!(await dentroDoLimite(`encomenda:${u.id}`, 10, 3600))) throw new Aviso("Muitas encomendas seguidas. Tenta mais tarde.");
    const nova = await tx(async (q) => {
      // o carrinho fica bloqueado: dois envios em simultâneo não criam duas encomendas
      const [c] = await q<{ id: string }>`select id from carts where user_id=${u.id} for update`;
      const [ja] = await q<{ id: string }>`select id from orders where user_id=${u.id} and idempotency_key=${d.chave}`;
      if (ja) return { id: ja.id, criada: false, total: 0 };
      if (!c) throw new Aviso("O carrinho está vazio.");
      const ls = await q<{ product_id: string; qty: number; name: string }>`select i.product_id, i.qty, p.name from cart_items i join products p on p.id=i.product_id where i.cart_id=${c.id} order by i.product_id`;
      if (!ls.length) throw new Aviso("O carrinho está vazio.");
      const itens: { p: string; n: string; k: number; q: number }[] = [];
      for (const l of ls) {
        // verificação e desconto do stock na mesma instrução
        const [r] = await q<{ price_kz: number; name: string }>`update products set stock=stock-${l.qty}::int, updated_at=now() where id=${l.product_id} and active and price_kz is not null and stock>=${l.qty}::int returning price_kz, name`;
        if (!r) throw new Aviso(`Não há stock suficiente de “${l.name}”. Ajusta o carrinho.`);
        itens.push({ p: l.product_id, n: r.name, k: r.price_kz, q: l.qty });
      }
      const total = itens.reduce((a, i) => a + i.k * i.q, 0);
      if (total !== d.total) throw new Aviso("Um preço mudou entretanto. Revê o carrinho antes de confirmar.");
      const [o] = await q<{ id: string }>`insert into orders (user_id, payment_method, total_kz, pickup_unit, phone, note, idempotency_key) values (${u.id}, ${d.pagamento}, ${total}, ${d.unidade}, ${d.telefone}, ${d.nota ?? null}, ${d.chave}) returning id`;
      for (const i of itens) await q`insert into order_items (order_id, product_id, name, price_kz, qty) values (${o.id}, ${i.p}, ${i.n}, ${i.k}, ${i.q})`;
      await q`delete from cart_items where cart_id=${c.id}`;
      return { id: o.id, criada: true, total };
    });
    if (nova.criada && d.pagamento === "referencia") await criarReferencia(nova.id, nova.total).catch((e) => console.error("[proxypay]", e.message));
    revalidatePath("/", "layout"); redirect(`/encomenda/${nova.id}`);
  });
}
export async function enviarComprovativo(_: Estado, f: FormData): Promise<Estado> {
  const u = await utilizador(); if (!u) return { erro: "Entra na tua conta." };
  return executar(z.object({ tipo: z.enum(["encomenda", "adesao"]), alvo: id, ficheiro: z.any() }), f, async (d) => {
    if (!temFicheiro(d.ficheiro)) throw new Aviso("Escolhe a fotografia ou o PDF do comprovativo.");
    if (!(await dentroDoLimite(`comprovativo:${u.id}`, 10, 3600))) throw new Aviso("Muitos envios seguidos. Tenta mais tarde.");
    await tx(async (q) => {
      const [velho] = d.tipo === "encomenda" ? await q<{ proof_id: string | null }>`select proof_id from orders where id=${d.alvo} and user_id=${u.id} for update` : await q<{ proof_id: string | null }>`select proof_id from memberships where id=${d.alvo} and user_id=${u.id} for update`;
      const m = await guardar(d.ficheiro, "comprovativo", u.id, q);
      const r = d.tipo === "encomenda"
        ? await q`update orders set proof_id=${m}, status='em_validacao', updated_at=now() where id=${d.alvo} and user_id=${u.id} and payment_method='transferencia' and status in ('aguarda_pagamento','em_validacao') returning id`
        : await q`update memberships set proof_id=${m}, status='em_validacao' where id=${d.alvo} and user_id=${u.id} and payment_method='transferencia' and status in ('pendente','em_validacao') returning id`;
      if (!r.length) throw new Aviso("Este pagamento já não aceita comprovativos.");
      if (velho?.proof_id) await q`delete from media where id=${velho.proof_id} and owner_id=${u.id}`;
    });
    revalidatePath("/", "layout"); return { ok: "Comprovativo recebido. A equipa vai validar o pagamento." };
  });
}
export async function cancelarEncomenda(_: Estado, f: FormData): Promise<Estado> {
  const u = await utilizador(); if (!u) return { erro: "Entra na tua conta." };
  return executar(z.object({ alvo: id }), f, async (d) => {
    await tx(async (q) => {
      const r = await q`update orders set status='cancelado', updated_at=now() where id=${d.alvo} and user_id=${u.id} and status='aguarda_pagamento' returning id`;
      if (!r.length) throw new Aviso("Esta encomenda já não pode ser cancelada aqui. Fala com a equipa.");
      await q`update products p set stock=p.stock+i.qty from order_items i where i.order_id=${d.alvo} and i.product_id=p.id`;
    });
    revalidatePath("/", "layout"); return { ok: "Encomenda cancelada." };
  });
}
