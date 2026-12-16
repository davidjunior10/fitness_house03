import { NavAdmin } from "@/components/NavAdmin";
import { q } from "@/lib/db";
import { exigirPapel } from "@/lib/sessao";
export const metadata = { title: { default: "Painel", template: "%s | Painel" }, robots: { index: false } };
export default async function Admin({ children }: { children: React.ReactNode }) {
  const u = await exigirPapel("admin", "treinador"), ad = u.role === "admin";
  const [n] = ad ? await q<{ e: number; a: number; m: number }>`select (select count(*) from orders where status='em_validacao') e, (select count(*) from memberships where status in ('pendente','em_validacao')) a, (select count(*) from contact_messages where not handled) m` : [{ e: 0, a: 0, m: 0 }];
  return <div className="lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)]"><NavAdmin admin={ad} porTratar={{ "/admin/encomendas": n.e, "/admin/adesoes": n.a, "/admin/conteudo": n.m }} /><main id="conteudo" tabIndex={-1} className="mx-auto w-full max-w-7xl min-w-0 px-4 py-5 outline-none sm:px-6 lg:px-7 lg:py-7">{children}</main></div>;
}
