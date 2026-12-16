import Link from "next/link";
import { Topo } from "@/components/Topo";
import { Foto } from "@/components/Foto";
import { servicos } from "@/lib/site";
export const metadata = { title: "Treinos", description: "Musculação, aeróbica, funcional, boxe e artes marciais na Fitness House." };
export default async function Treinos() {
  const sv = await servicos();
  return (
    <>
      <Topo titulo="Treinos para cada objetivo.">Confirma os horários das turmas na receção ou por telefone.</Topo>
      <nav aria-label="Modalidades" className="sem-barra faixa flex gap-2 overflow-x-auto pt-5 md:hidden">{sv.map((s) => <a key={s.id} href={`#${s.slug}`} className="btn btn-linha btn-p shrink-0 !bg-white">{s.name}</a>)}</nav>
      <div className="faixa grid gap-12 py-8 md:gap-16 md:py-16 lg:gap-24 lg:py-24">
        {sv.map((s, i) => (
          <section key={s.id} id={s.slug} className={`grid scroll-mt-20 items-center gap-5 md:scroll-mt-24 md:gap-9 lg:gap-14 ${i % 2 ? "md:grid-cols-[1fr_1.15fr] lg:grid-cols-[1fr_1.3fr]" : "md:grid-cols-[1.15fr_1fr] lg:grid-cols-[1.3fr_1fr]"}`}>
            <Foto nome={s.image} alt={s.name} altura={720} logo={!i} sizes="(max-width: 767px) 92vw, 50vw" className={`aspect-[4/3] w-full rounded-md object-cover object-[50%_25%] ${i % 2 ? "md:order-2" : ""}`} />
            <div><h2 className="titulo text-[1.8rem] md:text-4xl">{s.name}</h2><p className="mt-3 max-w-[52ch] md:mt-4 md:text-lg">{s.description}</p><Link href="/planos" className="btn btn-linha mt-5 max-sm:w-full md:mt-6">Ver planos</Link></div>
          </section>
        ))}
      </div>
    </>
  );
}
