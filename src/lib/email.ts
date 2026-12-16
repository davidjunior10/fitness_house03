import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
export const emailAtivo = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
/** Envia por Resend quando configurado. Em desenvolvimento grava em .correio-local. Nunca finge um envio. */
export async function enviarEmail(para: string, assunto: string, texto: string) {
  if (emailAtivo()) {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(10000),
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [para], subject: assunto, text: texto }) });
    if (!r.ok) console.error("[email] falhou", r.status);
    return r.ok;
  }
  if (process.env.NODE_ENV !== "production") {
    await mkdir(".correio-local", { recursive: true });
    await writeFile(`.correio-local/${Date.now()}.txt`, `Para: ${para}\nAssunto: ${assunto}\n\n${texto}\n`);
    return true;
  }
  return false;
}
