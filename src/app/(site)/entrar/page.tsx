import { Conta } from "@/components/Conta";
import { emailAtivo } from "@/lib/email";
export const metadata = { title: "Entrar" };
export default async function P({ searchParams }: { searchParams: Promise<{ para?: string }> }) { const { para } = await searchParams; return <Conta modo="entrar" para={typeof para === "string" ? para : undefined} email={emailAtivo() || process.env.NODE_ENV !== "production"} />; }
