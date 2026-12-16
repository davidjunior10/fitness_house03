import { q } from "@/lib/db";
import { Aviso } from "@/lib/acao";
import { tratarImagem } from "@/lib/ficheiros";
import { dentroDoLimite } from "@/lib/limite";
import { procurar } from "@/lib/nutricao";
import { lerRefeicao, scannerAtivo } from "@/lib/scanner";
import { perfilDe, utilizador } from "@/lib/sessao";
export const maxDuration = 120;
const erro = (status: number, m: string) => Response.json({ erro: m }, { status, headers: { "cache-control": "no-store" } });
export async function POST(req: Request) {
  // mesma origem: este endereço só aceita pedidos feitos pela própria aplicação
  const o = req.headers.get("origin"), sfs = req.headers.get("sec-fetch-site");
  if (!o || new URL(o).host !== req.headers.get("host") || (sfs && sfs !== "same-origin")) return erro(403, "Pedido recusado.");
  const u = await utilizador(); if (!u) return erro(401, "Entra na tua conta.");
  const p = await perfilDe(u.id); if (!p) return erro(403, "Completa primeiro o teu perfil.");
  if (!scannerAtivo()) return erro(503, "O reconhecimento por fotografia ainda não está ativo. Usa a pesquisa ou o registo manual.");
  if (Number(req.headers.get("content-length") ?? 0) > 4.4 * 1024 * 1024) return erro(413, "A imagem é demasiado grande.");
  let f: FormData; try { f = await req.formData(); } catch { return erro(400, "Pedido inválido."); }
  const img = f.get("foto");
  if (!(img instanceof File) || !img.size) return erro(400, "Falta a fotografia.");
  const [c] = await q<{ ai_consent_at: Date | null }>`select ai_consent_at from profiles where user_id=${u.id}`;
  if (!c.ai_consent_at) { if (f.get("consentimento") !== "sim") return erro(403, "Precisamos da tua autorização para analisar a fotografia."); await q`update profiles set ai_consent_at=now() where user_id=${u.id}`; }
  if (!(await dentroDoLimite(`ia:${u.id}`, 20, 86400))) return erro(429, "Chegaste ao limite de 20 análises por dia. Usa a pesquisa ou o registo manual.");
  if (!(await dentroDoLimite("ia:total", Number(process.env.SCANNER_LIMITE_DIARIO ?? 500), 86400))) return erro(429, "O scanner atingiu o limite de hoje. Usa a pesquisa ou o registo manual.");
  try {
    const l = await lerRefeicao(await tratarImagem(img, 1280));
    if (!l) return erro(502, "Não foi possível analisar esta fotografia. Tenta outra ou regista à mão.");
    if (!l.ha_comida || !l.alimentos.length) return Response.json({ itens: [], incertezas: "Não encontrámos comida nesta fotografia." });
    const itens = await Promise.all(l.alimentos.map(async (a) => {
      const pt = await procurar(a.nome_pt, u.id, false, 5), en = await procurar(a.termo_usda, u.id, true, 6);
      const vistos = new Set<string>(), candidatos = [...pt, ...en].filter((x) => !vistos.has(x.id) && vistos.add(x.id)).slice(0, 6);
      return { nome: a.nome_pt.slice(0, 120), gramas: a.gramas, min: a.gramas_min, max: a.gramas_max, confianca: a.confianca, candidatos };
    }));
    return Response.json({ itens, incertezas: l.incertezas.slice(0, 400) }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    if (e instanceof Aviso) return erro(400, e.message);
    console.error("[scanner]", e instanceof Error ? e.name + " " + e.message.slice(0, 200) : "erro");
    return erro(502, "O serviço de análise não respondeu. Tenta mais tarde ou regista à mão.");
  }
}
