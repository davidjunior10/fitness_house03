import { produtos } from "@/lib/loja";
export const dynamic = "force-dynamic";
export default async function S() { const b = process.env.BETTER_AUTH_URL ?? "http://localhost:3000"; return [...["", "/sobre", "/treinos", "/planos", "/loja", "/contacto", "/faq", "/privacidade", "/termos"].map((p) => ({ url: b + p })), ...(await produtos()).map((p) => ({ url: `${b}/loja/${p.slug}` }))]; }
