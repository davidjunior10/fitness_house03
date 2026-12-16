import Link from "next/link";
import type { Plano } from "@/lib/site";
import { kz } from "@/lib/formato";
const DUR = (m: number) => (m === 1 ? "por mês" : m === 12 ? "por ano" : `por ${m} meses`);
/** As tiras vermelhas e brancas vêm da tabela afixada no ginásio. */
export function Tiras({ lista }: { lista: Plano[] }) {
  return (
    <ul className="grid gap-3">
      {lista.map((p) => (
        <li key={p.id}>
          <Link href={`/app/plano?plano=${p.id}`} className="group grid overflow-hidden rounded-xl bg-white text-tinta transition-transform duration-300 ease-sai hover:translate-x-2 sm:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
            <span className="bg-fh px-5 py-4 text-white"><span className="block text-lg font-bold [font-stretch:108%]">{p.name}</span><span className="block">{p.description}</span></span>
            <span className="flex flex-wrap items-center gap-x-4 px-5 py-4"><span className="num text-xl font-bold">{kz(p.price_kz)}</span><span className="text-tinta2">{DUR(p.months)}</span>{p.saving && <span className="etiqueta ok">{p.saving}</span>}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
