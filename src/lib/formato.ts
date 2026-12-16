export const kz = (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")} Kz`;
/** Um produto pode ainda não ter preço definido pela equipa. */
export const preco = (n: number | null) => (n == null ? "Preço na receção" : kz(n));
export const num = (n: number, d = 0) => n.toLocaleString("pt-PT", { minimumFractionDigits: 0, maximumFractionDigits: d });
export const sinal = (n: number, d = 1) => (n > 0 ? "+" : n < 0 ? "−" : "") + num(Math.abs(n), d);
export const slugificar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
export const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim();
export const ESTADOS_ENCOMENDA: Record<string, string> = { aguarda_pagamento: "Aguarda pagamento", em_validacao: "Comprovativo em validação", pago: "Pago", pronto: "Pronto a levantar", entregue: "Entregue", cancelado: "Cancelada" };
export const ESTADOS_ADESAO: Record<string, string> = { pendente: "Aguarda pagamento", em_validacao: "Comprovativo em validação", ativa: "Ativa", cancelada: "Cancelada" };
export const UNIDADES: Record<string, string> = { huambo: "Huambo, Largo Angola/Cuba", caala: "Caála, Centralidade, Quadra 55" };
