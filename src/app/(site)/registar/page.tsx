import { Conta } from "@/components/Conta";
import { ContasDesligadas } from "@/components/ContasDesligadas";
import { configurado } from "@/lib/ambiente";
import { emailAtivo } from "@/lib/email";
export const metadata = { title: "Criar conta" };
export default async function P({ searchParams }: { searchParams: Promise<{ para?: string }> }) { if (!configurado) return <ContasDesligadas />; const { para } = await searchParams; return <Conta modo="registar" para={typeof para === "string" ? para : undefined} email={emailAtivo() || process.env.NODE_ENV !== "production"} />; }
