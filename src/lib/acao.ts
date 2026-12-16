import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { configurado, DESLIGADO } from "./ambiente";
export type Estado = { ok?: string; erro?: string; campos?: Record<string, string>; dados?: unknown };
/** Erro com mensagem segura para mostrar ao utilizador. */
export class Aviso extends Error {}
/** Valida (descartando chaves desconhecidas), executa e devolve erros opacos. */
export async function executar<S extends z.ZodType>(esquema: S, form: FormData, fn: (d: z.infer<S>) => Promise<Estado | void>): Promise<Estado> {
  if (!configurado) return { erro: DESLIGADO };
  const cru: Record<string, unknown> = {};
  for (const [k, v] of form) if (!k.startsWith("$")) cru[k] = v === "" ? undefined : v;
  const r = esquema.safeParse(cru);
  if (!r.success) {
    const campos: Record<string, string> = {};
    for (const i of r.error.issues) campos[String(i.path[0] ?? "")] ??= i.code === "invalid_type" ? "Preenche este campo." : i.message;
    return { erro: "Revê os campos assinalados.", campos };
  }
  try { return (await fn(r.data)) ?? { ok: "Guardado." }; }
  catch (e) {
    unstable_rethrow(e);
    if (e instanceof Aviso) return { erro: e.message };
    console.error("[acao]", e);
    return { erro: "Não foi possível concluir. Tenta novamente." };
  }
}
// peças de validação reutilizadas; aceitam vírgula decimal
export const decimal = (min: number, max: number, nome = "valor") => z.preprocess((v) => (typeof v === "string" ? Number(v.replace(",", ".")) : v), z.number({ error: "Escreve um número." }).min(min, `O ${nome} mínimo é ${min}.`).max(max, `O ${nome} máximo é ${max}.`));
export const inteiro = (min: number, max: number) => z.preprocess((v) => (typeof v === "string" ? Number(v.replace(/[.\s](?=\d{3}\b)/g, "")) : v), z.number({ error: "Escreve um número." }).int("Usa um número inteiro.").min(min, `O mínimo é ${min}.`).max(max, `O máximo é ${max}.`));
export const texto = (max: number, min = 1) => z.string().trim().min(min, min > 1 ? `Escreve pelo menos ${min} caracteres.` : "Preenche este campo.").max(max, `Máximo de ${max} caracteres.`);
export const dia = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.").refine((d) => !Number.isNaN(Date.parse(d)), "Data inválida.");
export const id = z.uuid("Pedido inválido.");
export const caixa = z.preprocess((v) => v === "on" || v === "true", z.boolean());
export const telefone = z.string().trim().regex(/^(\+244\s?)?9[\d\s]{8,11}$/, "Escreve um número angolano, por exemplo 924 391 615.");
