import sharp from "sharp";
import { q } from "@/lib/db";
import { utilizador } from "@/lib/sessao";
import { configurado } from "@/lib/ambiente";
import V from "@/lib/vitrine.json";
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const nada = () => new Response("Não encontrado", { status: 404 });
  if (!/^[0-9a-f-]{36}$/i.test(id)) return nada();
  if (!configurado) { const p = V.produtos.find((x) => x.images.includes(id)); return p ? new Response(null, { status: 307, headers: { location: `/img/loja/${p.slug}.webp`, "cache-control": "public, max-age=300" } }) : nada(); }
  const [m] = await q<{ owner_id: string | null; kind: string; mime: string }>`select owner_id, kind, mime from media where id=${id}`;
  if (!m) return nada();
  const publico = m.kind === "produto" || m.kind === "conteudo";
  if (!publico) {
    const u = await utilizador();
    // a equipa só abre comprovativos; fotos de refeições e de perfil são apenas do próprio
    if (!u || (u.id !== m.owner_id && !(u.role === "admin" && m.kind === "comprovativo"))) return nada();
  }
  const [{ bytes }] = await q<{ bytes: Buffer }>`select bytes from media where id=${id}`;
  // só três larguras e só fotografias da loja: não dá para pedir trabalho infinito ao servidor
  const l = Number(new URL(req.url).searchParams.get("l"));
  if (publico && [320, 640, 960].includes(l) && m.mime.startsWith("image/")) return new Response(new Uint8Array(await sharp(bytes).resize({ width: l, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer()), { headers: { "content-type": "image/webp", "x-content-type-options": "nosniff", "cache-control": "public, max-age=31536000, immutable", "content-security-policy": "default-src 'none'; sandbox" } });
  return new Response(new Uint8Array(bytes), { headers: {
    "content-type": m.mime, "x-content-type-options": "nosniff",
    "content-disposition": m.mime === "application/pdf" ? `attachment; filename="comprovativo.pdf"` : "inline",
    "cache-control": publico ? "public, max-age=31536000, immutable" : "private, no-store",
    "content-security-policy": "default-src 'none'; sandbox" } });
}
