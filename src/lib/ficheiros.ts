import "server-only";
import sharp from "sharp";
import { Aviso } from "./acao";
import { q, type Q } from "./db";
type Tipo = "avatar" | "refeicao" | "comprovativo" | "produto" | "conteudo";
const LADO: Record<Tipo, number> = { avatar: 400, refeicao: 900, comprovativo: 1600, produto: 1400, conteudo: 1600 };
/** Recodifica para WebP: elimina metadados (incluindo GPS) e qualquer conteúdo escondido. SVG não é aceite. */
export async function tratarImagem(f: File | Buffer, lado: number) {
  const buf = Buffer.isBuffer(f) ? f : Buffer.from(await f.arrayBuffer());
  if (buf.length > 4 * 1024 * 1024) throw new Aviso("A imagem passa de 4 MB. Escolhe uma mais pequena.");
  try {
    const img = sharp(buf, { limitInputPixels: 50_000_000, failOn: "error" });
    const m = await img.metadata();
    if (!["jpeg", "png", "webp", "heif"].includes(m.format ?? "")) throw 0;
    return await img.rotate().resize(lado, lado, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  } catch { throw new Aviso("Não foi possível ler a imagem. Usa JPG, PNG ou WebP."); }
}
export async function guardar(f: File, tipo: Tipo, dono: string | null, db: Q = q) {
  let bytes: Buffer, mime = "image/webp";
  if (f.size > 4 * 1024 * 1024) throw new Aviso("O ficheiro passa de 4 MB.");
  const cab = Buffer.from(await f.slice(0, 5).arrayBuffer()).toString("latin1");
  if (tipo === "comprovativo" && cab === "%PDF-") { bytes = Buffer.from(await f.arrayBuffer()); mime = "application/pdf"; }
  else bytes = await tratarImagem(f, LADO[tipo]);
  const [r] = await db<{ id: string }>`insert into media (owner_id, kind, mime, bytes) values (${dono}, ${tipo}, ${mime}, ${bytes}) returning id`;
  return r.id;
}
export const temFicheiro = (f: unknown): f is File => f instanceof File && f.size > 0;
