import Link from "next/link";
import { Topo } from "@/components/Topo";
import { Foto } from "@/components/Foto";
import { Movimento } from "@/components/Movimento";
export const metadata = { title: "O ginásio", description: "Conhece a Fitness House: duas unidades, no Huambo e na Caála." };
const TRES = [["treinador", "Treinador acompanha um exercício com halteres", ""], ["amigas", "Três membros sorriem depois do treino", "md:translate-y-8"], ["aerobica-passo", "Aula de aeróbica em movimento", ""]];
export default function Sobre() {
  return (
    <>
      <Topo titulo="A casa de quem não desiste.">Musculação, fitness e performance em duas unidades: Huambo e Caála.</Topo>
      <section className="faixa grid gap-8 py-12 md:grid-cols-2 md:gap-10 md:py-16 lg:py-24">
        <Movimento tipo="cortina"><Foto nome="supino" logo alt="Dois atletas fazem supino com ajuda de um parceiro" sizes="(max-width: 767px) 92vw, 46vw" className="w-full rounded-md max-md:aspect-[4/5] max-md:object-cover" /></Movimento>
        <div className="prosa self-center md:text-lg"><h2 className="titulo !mt-0 !text-2xl md:!text-3xl">O que encontras na sala</h2><p>Barras e discos, halteres, máquinas de pernas, polias, bancos de supino, racks e barras para elevações. Há também saco de boxe e tatami.</p><p>As aulas de grupo têm salas próprias, com espaço para turmas grandes.</p><h2 className="titulo !text-2xl md:!text-3xl">Quem treina aqui</h2><p>Gente que está a começar e gente que treina há anos. Uns ajudam os outros na última repetição. É isso que chamamos Fitness House Family.</p></div>
      </section>
      <section className="escuro bg-borracha py-14 text-white md:py-16"><div className="faixa grid items-center gap-8 md:grid-cols-[1.2fr_.8fr] md:gap-10"><blockquote className="titulao text-[clamp(1.7rem,7.4vw,2.5rem)] md:text-[clamp(1.8rem,4vw,3.4rem)]">“Leve a sério o compromisso que assumiu com você mesmo. Vá treinar!”<footer className="mt-5 text-base font-normal leading-snug tracking-normal text-prata [font-stretch:100%]">Aviso pintado na parede da sala de musculação</footer></blockquote><Foto nome="supino-parede" alt="Supino em frente à parede pintada do ginásio" sizes="(max-width: 767px) 92vw, 36vw" className="w-full rounded-md max-md:aspect-square max-md:object-cover" /></div></section>
      <section className="py-12 md:py-16"><ul tabIndex={0} aria-label="Fotografias do ginásio" className="faixa sem-barra flex snap-x snap-mandatory scroll-px-(--margem) gap-3 overflow-x-auto md:grid md:grid-cols-3 md:gap-4 md:overflow-visible">{TRES.map(([n, a, c]) => <li key={n} className={`w-[76%] shrink-0 snap-start md:w-auto ${c}`}><Foto nome={n} alt={a} sizes="(max-width: 767px) 72vw, 31vw" className="aspect-[3/4] w-full rounded-md object-cover" /></li>)}</ul></section>
      <div className="faixa flex flex-wrap gap-3 pb-14 max-sm:grid md:pb-20 md:pt-8"><Link href="/planos" className="btn btn-fh">Ver planos</Link><Link href="/contacto" className="btn btn-linha">Vir conhecer</Link></div>
    </>
  );
}
