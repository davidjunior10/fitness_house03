import { Conta } from "@/components/Conta";
import { ContasDesligadas } from "@/components/ContasDesligadas";
import { configurado } from "@/lib/ambiente";
import { emailAtivo } from "@/lib/email";
export const metadata = { title: "Repor a palavra-passe" };
export default async function P({ searchParams }: { searchParams: Promise<{ para?: string }> }) { if (!configurado) return <ContasDesligadas />; const { para } = await searchParams; return <Conta modo="recuperar" para={typeof para === "string" ? para : undefined} email={emailAtivo() || process.env.NODE_ENV !== "production"} />; }
