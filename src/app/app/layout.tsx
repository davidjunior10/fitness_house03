import { NavApp } from "@/components/NavApp";
import { porLer } from "@/lib/notificacoes";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: { default: "A minha área", template: "%s | Fitness House" }, robots: { index: false } };
export default async function Membro({ children }: { children: React.ReactNode }) {
  const { u } = await exigirMembro();
  return <div className="lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]"><NavApp avisos={await porLer(u.id)} equipa={u.role !== "membro"} /><main id="conteudo" tabIndex={-1} className="min-w-0 outline-none md:max-lg:pl-[calc(5.25rem+env(safe-area-inset-left))]"><div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-7 lg:pb-14 lg:pt-9">{children}</div></main></div>;
}
