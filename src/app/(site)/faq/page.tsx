import { Plus } from "lucide-react";
import { Topo } from "@/components/Topo";
import { q } from "@/lib/db";
export const metadata = { title: "Perguntas frequentes" };
export default async function Faq() {
  const f = await q<{ id: string; question: string; answer: string }>`select * from faqs order by sort`;
  return <><Topo titulo="Perguntas frequentes" /><div className="faixa max-w-4xl py-14">{f.map((x) => <details key={x.id} className="group border-b border-linha"><summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-lg font-bold">{x.question}<Plus aria-hidden className="shrink-0 transition-transform group-open:rotate-45" /></summary><p className="prosa pb-6 whitespace-pre-line">{x.answer}</p></details>)}</div></>;
}
