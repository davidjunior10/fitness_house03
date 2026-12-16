"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Aviso, caixa, dia, executar, id, inteiro, texto, type Estado } from "@/lib/acao";
import { diaValido, fmtDia, hojeEm, somar, somarMeses } from "@/lib/datas";
import { q, tx } from "@/lib/db";
import { guardar, temFicheiro } from "@/lib/ficheiros";
import { kz, slugificar } from "@/lib/formato";
import { notificar } from "@/lib/notificacoes";
import { auditar, exigirPapel } from "@/lib/sessao";
const pronto = (ok = "Guardado."): Estado => { revalidatePath("/", "layout"); return { ok }; };
const longo = { day: "numeric", month: "long", year: "numeric" } as const;

export async function guardarProduto(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id: id.optional(), nome: texto(120, 2), descricao: texto(3000).optional(), preco: inteiro(1, 100_000_000).optional(), stock: inteiro(0, 100_000), categoria: id.optional(), ativo: caixa, destaque: caixa, imagem: z.any().optional() }), f, async (d) => {
    await tx(async (q) => {
      let pid = d.id;
      if (pid) { const r = await q`update products set name=${d.nome}, description=${d.descricao ?? ""}, price_kz=${d.preco ?? null}, stock=${d.stock}, category_id=${d.categoria ?? null}, active=${d.ativo}, featured=${d.destaque}, updated_at=now() where id=${pid} returning id`; if (!r.length) throw new Aviso("Este produto já não existe."); }
      else { const s = slugificar(d.nome) || "produto", [n] = await q<{ n: number }>`select count(*) n from products where slug=${s} or slug like ${s + "-%"}`; [{ id: pid }] = await q<{ id: string }>`insert into products (slug, name, description, price_kz, stock, category_id, active, featured) values (${n.n ? `${s}-${Date.now().toString(36)}` : s}, ${d.nome}, ${d.descricao ?? ""}, ${d.preco ?? null}, ${d.stock}, ${d.categoria ?? null}, ${d.ativo}, ${d.destaque}) returning id`; }
      if (temFicheiro(d.imagem)) { const m = await guardar(d.imagem, "produto", null, q); await q`insert into product_images (product_id, media_id, sort) select ${pid}::uuid, ${m}::uuid, coalesce(max(sort)+1,0) from product_images where product_id=${pid}`; }
    });
    await auditar(u.id, d.id ? "alterar" : "criar", "produto", d.id, { nome: d.nome, preco: d.preco, stock: d.stock, ativo: d.ativo }); return pronto(d.id ? "Produto guardado." : "Produto criado.");
  });
}
export async function apagarProduto(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id }), f, async (d) => { await tx(async (q) => { await q`delete from media where id in (select media_id from product_images where product_id=${d.id}) and kind='produto'`; await q`delete from products where id=${d.id}`; }); await auditar(u.id, "apagar", "produto", d.id); return pronto("Produto apagado."); });
}
export async function apagarImagem(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id }), f, async (d) => { await q`delete from media where id=${d.id} and kind='produto'`; await auditar(u.id, "apagar", "imagem", d.id); return pronto("Imagem apagada."); });
}
export async function criarCategoria(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ nome: texto(60, 2) }), f, async (d) => { const r = await q`insert into categories (slug, name, sort) values (${slugificar(d.nome)}, ${d.nome}, 99) on conflict do nothing returning id`; if (!r.length) throw new Aviso("Essa categoria já existe."); await auditar(u.id, "criar", "categoria", null, { nome: d.nome }); return pronto("Categoria criada."); });
}
const PASSOS: Record<string, string[]> = { aguarda_pagamento: ["pago", "cancelado"], em_validacao: ["pago", "aguarda_pagamento", "cancelado"], pago: ["pronto", "cancelado"], pronto: ["entregue", "cancelado"] };
const MSG: Record<string, [string, string]> = { pago: ["Pagamento confirmado", "Estamos a preparar a tua encomenda."], pronto: ["Encomenda pronta", "Já a podes levantar."], entregue: ["Encomenda entregue", "Obrigado pela compra."], cancelado: ["Encomenda cancelada", "Se já pagaste, fala com a equipa para tratar da devolução."], aguarda_pagamento: ["Comprovativo não aceite", "Confirma o valor e envia o comprovativo outra vez."] };
export async function mudarEncomenda(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id, para: z.enum(["pago", "pronto", "entregue", "cancelado", "aguarda_pagamento"]) }), f, async (d) => {
    const o = await tx(async (q) => {
      const [o] = await q<{ id: string; number: number; status: string; user_id: string | null }>`select id, number, status, user_id from orders where id=${d.id} for update`;
      if (!o || !PASSOS[o.status]?.includes(d.para)) throw new Aviso("Essa mudança já não é possível. Atualiza a página.");
      await q`update orders set status=${d.para}, paid_at=case when ${d.para}='pago' then now() else paid_at end, updated_at=now() where id=${o.id}`;
      if (d.para === "cancelado") await q`update products p set stock=p.stock+i.qty from order_items i where i.order_id=${o.id} and i.product_id=p.id`;
      return o;
    });
    if (o.user_id) await notificar(o.user_id, `${MSG[d.para][0]}: n.º ${o.number}`, MSG[d.para][1], `/encomenda/${o.id}`, null);
    await auditar(u.id, "estado", "encomenda", o.id, { numero: o.number, de: o.status, para: d.para }); return pronto("Encomenda atualizada.");
  });
}
export async function mudarAdesao(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id, acao: z.enum(["ativar", "recusar", "cancelar"]), inicio: dia.optional() }), f, async (d) => {
    const m = await tx(async (q) => {
      const [m] = await q<{ id: string; user_id: string; plan_name: string; months: number; status: string }>`select * from memberships where id=${d.id} for update`;
      if (!m || !["pendente", "em_validacao"].includes(m.status)) throw new Aviso("Este pedido já foi tratado.");
      if (d.acao === "ativar") {
        const [a] = await q<{ ends_on: string }>`select ends_on from memberships where user_id=${m.user_id} and status='ativa' and ends_on>=current_date order by ends_on desc limit 1`;
        // se ainda há um plano ativo, o novo começa no dia seguinte ao fim
        const ini = d.inicio && diaValido(d.inicio) ? d.inicio : a ? somar(a.ends_on, 1) : hojeEm(), fim = somar(somarMeses(ini, m.months), -1);
        await q`update memberships set status='ativa', starts_on=${ini}, ends_on=${fim}, plan_name=replace(plan_name, ', a confirmar', '') where id=${m.id}`; return { ...m, msg: ["Plano ativo", `${m.plan_name.replace(", a confirmar", "")}: válido até ${fmtDia(fim, longo)}.`] };
      }
      await q`update memberships set status=${d.acao === "recusar" ? "pendente" : "cancelada"} where id=${m.id}`;
      return { ...m, msg: d.acao === "recusar" ? ["Comprovativo não aceite", "Confirma o valor e envia o comprovativo outra vez."] : ["Pedido de plano cancelado", "Se já pagaste, fala com a equipa."] };
    });
    await notificar(m.user_id, m.msg[0], m.msg[1], "/app/plano", null); await auditar(u.id, d.acao, "adesao", m.id, { plano: m.plan_name }); return pronto("Adesão atualizada.");
  });
}
/** Pagamento feito na receção, registado pela equipa. */
export async function registarAdesao(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ membro: z.string().min(1).max(64), plano: id, inicio: dia, valor: inteiro(0, 10_000_000), inscricao: inteiro(0, 1_000_000) }), f, async (d) => {
    const [p] = await q<{ id: string; name: string; months: number }>`select * from plans where id=${d.plano}`; if (!p) throw new Aviso("Plano inexistente.");
    const fim = somar(somarMeses(d.inicio, p.months), -1);
    const r = await q<{ id: string }>`insert into memberships (user_id, plan_id, plan_name, months, price_kz, fee_kz, payment_method, status, starts_on, ends_on) select id, ${p.id}::uuid, ${p.name}::text, ${p.months}::int, ${d.valor}::int, ${d.inscricao}::int, 'tpa', 'ativa', ${d.inicio}::date, ${fim}::date from "user" where id=${d.membro} returning id`;
    if (!r.length) throw new Aviso("Membro inexistente.");
    await notificar(d.membro, "Plano ativo", `${p.name}: válido até ${fmtDia(fim, longo)}.`, "/app/plano", null); await auditar(u.id, "registar", "adesao", r[0].id, { plano: p.name, valor: d.valor }); return pronto("Adesão registada.");
  });
}
export async function mudarPapel(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ membro: z.string().min(1).max(64), papel: z.enum(["membro", "treinador", "admin"]) }), f, async (d) => {
    if (d.membro === u.id) throw new Aviso("Não podes mudar o teu próprio papel.");
    const r = await q`update "user" set role=${d.papel} where id=${d.membro} returning id`; if (!r.length) throw new Aviso("Conta inexistente.");
    await auditar(u.id, "papel", "conta", d.membro, { papel: d.papel }); return pronto("Papel atualizado.");
  });
}
export async function guardarPlano(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id: id.optional(), nome: texto(80, 2), descricao: texto(200).optional(), preco: inteiro(1, 10_000_000), meses: inteiro(1, 24), poupanca: texto(60).optional(), familia: caixa, destaque: caixa, ativo: caixa, ordem: inteiro(0, 99) }), f, async (d) => {
    if (d.id) await q`update plans set name=${d.nome}, description=${d.descricao ?? ""}, price_kz=${d.preco}, months=${d.meses}, saving=${d.poupanca ?? null}, family_discount=${d.familia}, featured=${d.destaque}, active=${d.ativo}, sort=${d.ordem} where id=${d.id}`;
    else await q`insert into plans (name, description, price_kz, months, saving, family_discount, featured, active, sort) values (${d.nome}, ${d.descricao ?? ""}, ${d.preco}, ${d.meses}, ${d.poupanca ?? null}, ${d.familia}, ${d.destaque}, ${d.ativo}, ${d.ordem})`;
    await auditar(u.id, d.id ? "alterar" : "criar", "plano", d.id, { nome: d.nome, preco: d.preco }); return pronto("Plano guardado.");
  });
}
export async function guardarServico(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id, nome: texto(60, 2), resumo: texto(160), descricao: texto(1500), ativo: caixa, ordem: inteiro(0, 99) }), f, async (d) => { await q`update services set name=${d.nome}, summary=${d.resumo}, description=${d.descricao}, active=${d.ativo}, sort=${d.ordem} where id=${d.id}`; await auditar(u.id, "alterar", "modalidade", d.id, { nome: d.nome }); return pronto("Modalidade guardada."); });
}
export async function guardarDesafio(_: Estado, f: FormData) {
  const u = await exigirPapel("admin", "treinador");
  return executar(z.object({ id: id.optional(), titulo: texto(100, 3), descricao: texto(300), instrucoes: texto(1500), criterio: texto(300), categoria: z.enum(["atividade", "forca", "cardio", "hidratacao", "nutricao", "recuperacao", "habitos"]), dificuldade: z.enum(["facil", "medio", "dificil"]), minutos: inteiro(1, 240), ativo: caixa }), f, async (d) => {
    if (d.id) await q`update challenges set title=${d.titulo}, description=${d.descricao}, instructions=${d.instrucoes}, criteria=${d.criterio}, category=${d.categoria}, difficulty=${d.dificuldade}, minutes=${d.minutos}, active=${d.ativo} where id=${d.id}`;
    else await q`insert into challenges (title, description, instructions, criteria, category, difficulty, minutes, active) values (${d.titulo}, ${d.descricao}, ${d.instrucoes}, ${d.criterio}, ${d.categoria}, ${d.dificuldade}, ${d.minutos}, ${d.ativo})`;
    await auditar(u.id, d.id ? "alterar" : "criar", "desafio", d.id, { titulo: d.titulo }); return pronto("Desafio guardado.");
  });
}
export async function agendarDesafio(_: Estado, f: FormData) {
  const u = await exigirPapel("admin", "treinador");
  return executar(z.object({ dia, desafio: id, membro: z.string().max(64).optional() }), f, async (d) => {
    if (!diaValido(d.dia) || d.dia < hojeEm()) throw new Aviso("Escolhe hoje ou um dia futuro.");
    if (d.membro) await q`insert into challenge_schedule (day, challenge_id, user_id) values (${d.dia}, ${d.desafio}, ${d.membro}) on conflict (day, user_id) where user_id is not null do update set challenge_id=excluded.challenge_id`;
    else await q`insert into challenge_schedule (day, challenge_id) values (${d.dia}, ${d.desafio}) on conflict (day) where user_id is null do update set challenge_id=excluded.challenge_id`;
    if (d.membro) await notificar(d.membro, "Tens um desafio escolhido para ti", `Está marcado para ${fmtDia(d.dia, { weekday: "long", day: "numeric", month: "long" })}.`, "/app/desafios", `agenda:${d.dia}`);
    await auditar(u.id, "agendar", "desafio", d.desafio, { dia: d.dia, membro: d.membro ?? "todos" }); return pronto("Desafio agendado.");
  });
}
export async function retirarAgenda(_: Estado, f: FormData) {
  const u = await exigirPapel("admin", "treinador");
  return executar(z.object({ id }), f, async (d) => { await q`delete from challenge_schedule where id=${d.id}`; await auditar(u.id, "retirar", "agenda", d.id); return pronto("Agendamento retirado."); });
}
const CHAVES = ["telefone", "horario_manha", "horario_tarde", "inscricao_texto", "inscricao_kz", "familia", "banco1_nome", "banco1_iban", "banco1_titular", "banco2_nome", "banco2_iban", "banco2_titular"] as const;
const iban = (v: string) => { const s = v.replace(/\s/g, "").toUpperCase(); return /^AO\d{23}$/.test(s) && BigInt(s.slice(4) + "1024" + s.slice(2, 4)) % 97n === 1n; };
export async function guardarConteudo(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  const S = z.object(Object.fromEntries(CHAVES.map((k) => [k, k.endsWith("_iban") ? z.string().trim().refine(iban, "IBAN angolano inválido. Confirma os dígitos.").optional() : k === "inscricao_kz" ? z.string().regex(/^\d{1,7}$/, "Só números.") : texto(300).optional()])));
  return executar(S, f, async (d) => {
    const antes = Object.fromEntries((await q<{ key: string; value: string }>`select key, value from settings`).map((r) => [r.key, r.value])), mud: string[] = [];
    await tx(async (q) => { for (const k of CHAVES) { const v = String((d as Record<string, unknown>)[k] ?? ""); if (v !== (antes[k] ?? "")) { mud.push(k); await q`insert into settings (key, value) values (${k}, ${v}) on conflict (key) do update set value=excluded.value, updated_at=now()`; } } });
    await auditar(u.id, "alterar", "conteudo", null, { campos: mud }); return pronto("Conteúdo guardado.");
  });
}
export async function guardarFaq(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id: id.optional(), pergunta: texto(200, 5), resposta: texto(2000, 2), ordem: inteiro(0, 99), apagar: z.literal("1").optional() }), f, async (d) => {
    if (d.id && d.apagar) await q`delete from faqs where id=${d.id}`; else if (d.id) await q`update faqs set question=${d.pergunta}, answer=${d.resposta}, sort=${d.ordem} where id=${d.id}`; else await q`insert into faqs (question, answer, sort) values (${d.pergunta}, ${d.resposta}, ${d.ordem})`;
    await auditar(u.id, d.apagar ? "apagar" : "alterar", "pergunta", d.id); return pronto(d.apagar ? "Pergunta apagada." : "Pergunta guardada.");
  });
}
export async function tratarMensagem(_: Estado, f: FormData) {
  const u = await exigirPapel("admin");
  return executar(z.object({ id }), f, async (d) => { await q`update contact_messages set handled=not handled where id=${d.id}`; await auditar(u.id, "tratar", "mensagem", d.id); return pronto("Mensagem atualizada."); });
}
