import Link from "next/link";
import { Cabecalho } from "@/components/Cabecalho";
import { contarCarrinho } from "@/lib/loja";
import { utilizador } from "@/lib/sessao";
import { definicoes, FACEBOOK } from "@/lib/site";
import { UNIDADES } from "@/lib/formato";
export default async function Site({ children }: { children: React.ReactNode }) {
  const [n, u, d] = await Promise.all([contarCarrinho(), utilizador(), definicoes()]);
  return (
    <div className="flex min-h-dvh flex-col">
      <Cabecalho itens={n} entrou={Boolean(u)} telefone={d.telefone} horario={[d.horario_manha, d.horario_tarde]} />
      <main id="conteudo" tabIndex={-1} className="grow outline-none">{children}</main>
      <footer className="escuro border-t border-risco bg-noite text-parede">
        <div className="faixa grid grid-cols-2 gap-x-6 gap-y-8 py-10 sm:grid-cols-3 md:py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10">
          <div className="col-span-full flex items-center gap-4 lg:col-span-1 lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/480/logo.webp" alt="Fitness House" width={110} height={110} loading="lazy" className="max-lg:size-20" />
            <p className="titulo text-2xl text-white lg:mt-4">Desistir nunca!</p>
          </div>
          <div className="max-sm:col-span-full"><h2 className="mb-2 text-base">Onde estamos</h2>{Object.values(UNIDADES).map((x) => <p key={x} className="mb-1">{x}</p>)}</div>
          <div><h2 className="mb-2 text-base">Contacto e horário</h2><p><a className="ligacao" href={`tel:+244${d.telefone?.replace(/\s/g, "")}`}>{d.telefone}</a></p><p><a className="ligacao" href={FACEBOOK} rel="noopener noreferrer" target="_blank">Facebook</a></p><p className="mt-2">Manhã: {d.horario_manha}</p><p>Tarde: {d.horario_tarde}</p></div>
          <nav aria-label="Rodapé"><h2 className="mb-2 text-base">Informação</h2><ul>{[["/faq", "Perguntas frequentes"], ["/privacidade", "Privacidade"], ["/termos", "Termos"], ["/contacto", "Fala connosco"]].map(([h, t]) => <li key={h}><Link className="flex min-h-11 items-center hover:underline lg:min-h-10" href={h}>{t}</Link></li>)}</ul></nav>
        </div>
      </footer>
    </div>
  );
}
