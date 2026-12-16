import Link from "next/link";
import { Conta } from "@/components/Conta";
export const metadata = { title: "Nova palavra-passe", referrer: "no-referrer" };
export default async function P({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return typeof token === "string" && token ? <Conta modo="repor" token={token} /> : <div className="faixa py-20"><h1 className="titulo text-4xl">Este endereço já não é válido.</h1><Link href="/recuperar" className="btn btn-fh mt-6">Pedir um novo</Link></div>;
}
