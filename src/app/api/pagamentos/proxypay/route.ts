import { z } from "zod";
import { assinaturaValida, proxypayAtivo, registarPagamento } from "@/lib/proxypay";
const Corpo = z.object({ id: z.union([z.string(), z.number()]).transform(String), reference_id: z.union([z.string(), z.number()]).transform(String), amount: z.union([z.string(), z.number()]).transform(Number).pipe(z.number().positive()) });
export async function POST(req: Request) {
  if (!proxypayAtivo()) return new Response(null, { status: 404 });
  const cru = Buffer.from(await req.arrayBuffer());
  if (cru.length > 20000 || !assinaturaValida(cru, req.headers.get("x-signature"))) return new Response(null, { status: 401 });
  let j: unknown; try { j = JSON.parse(cru.toString()); } catch { return new Response(null, { status: 400 }); }
  const p = Corpo.safeParse(j); if (!p.success) return new Response(null, { status: 400 });
  await registarPagamento({ id: p.data.id, referencia: p.data.reference_id, valor: p.data.amount });
  return new Response(null, { status: 200 });
}
