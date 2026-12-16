import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { q, tx } from "./db";
// Referências Multicaixa por ProxyPay (API v2). Inativo até existirem credenciais do ginásio.
// NÃO foi testado contra o serviço real: exige contrato. Ver docs/INTEGRACOES.md.
const env = () => ({ url: process.env.PROXYPAY_URL, token: process.env.PROXYPAY_TOKEN, segredo: process.env.PROXYPAY_WEBHOOK_SECRET, entidade: process.env.PROXYPAY_ENTITY });
export const proxypayAtivo = () => Object.values(env()).every(Boolean);
export const entidade = () => env().entidade;
async function pedir(m: string, caminho: string, corpo?: object) {
  const e = env();
  const r = await fetch(`${e.url}${caminho}`, { method: m, signal: AbortSignal.timeout(12000), redirect: "error", headers: { authorization: `Token ${e.token}`, accept: "application/vnd.proxypay.v2+json", ...(corpo ? { "content-type": "application/json" } : {}) }, body: corpo && JSON.stringify(corpo) });
  if (!r.ok) throw new Error(`ProxyPay ${m} ${caminho}: ${r.status}`);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
export async function criarReferencia(encomenda: string, total: number) {
  const ref = String(await pedir("POST", "/reference_ids")), fim = new Date(Date.now() + 3 * 864e5);
  await pedir("PUT", `/references/${encodeURIComponent(ref)}`, { amount: total.toFixed(2), end_datetime: fim.toISOString(), custom_fields: { order_id: encomenda } });
  await q`update orders set gateway_ref=${ref}, gateway_expires=${fim} where id=${encomenda}`;
}
export function assinaturaValida(corpo: Buffer, assinatura: string | null) {
  const s = env().segredo; if (!s || !assinatura) return false;
  const a = createHmac("sha256", s).update(corpo).digest(), b = Buffer.from(assinatura, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
/** Idempotente: o mesmo evento nunca marca o pagamento duas vezes. Só aceita o valor exato. */
export async function registarPagamento(e: { id: string; referencia: string; valor: number }) {
  return tx(async (q) => {
    const [o] = await q<{ id: string; total_kz: number; status: string }>`select id, total_kz, status from orders where gateway_ref=${e.referencia} for update`;
    const novo = await q`insert into payment_events (provider, event_id, order_id, amount_kz) values ('proxypay', ${e.id}, ${o?.id ?? null}, ${Math.round(e.valor)}) on conflict do nothing returning event_id`;
    if (!novo.length || !o) return false;
    if (o.total_kz !== e.valor || o.status !== "aguarda_pagamento") { console.error("[proxypay] pagamento por reconciliar", e.id); return false; }
    await q`update orders set status='pago', paid_at=now(), updated_at=now() where id=${o.id}`;
    return true;
  });
}
