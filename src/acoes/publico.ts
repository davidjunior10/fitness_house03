"use server";
import { headers } from "next/headers";
import { z } from "zod";
import { Aviso, executar, texto, type Estado } from "@/lib/acao";
import { dentroDoLimite } from "@/lib/limite";
import { q } from "@/lib/db";
export async function contactar(_: Estado, f: FormData) {
  return executar(z.object({ nome: texto(100), contacto: texto(120, 5), mensagem: texto(1500, 5), site: z.string().optional() }), f, async (d) => {
    if (d.site) return { ok: "Recebemos a tua mensagem." }; // armadilha para robôs
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
    if (!(await dentroDoLimite(`contacto:${ip}`, 5, 3600))) throw new Aviso("Já enviaste várias mensagens. Liga para o ginásio ou tenta mais tarde.");
    await q`insert into contact_messages (name, contact, message) values (${d.nome}, ${d.contacto}, ${d.mensagem})`;
    return { ok: "Recebemos a tua mensagem. A equipa responde pelo contacto que deixaste." };
  });
}
