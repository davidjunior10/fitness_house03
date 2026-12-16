import Link from "next/link";
import { ArrowRight, Boxes, CalendarCheck, Camera, Clock, Dumbbell, HandFist, HeartPulse, MapPin, Ruler, Shield, UsersRound, Wallet, Zap } from "lucide-react";
import { ScrollVideo } from "@/components/ScrollVideo";
import { Palco } from "@/components/Palco";
import { Desfile } from "@/components/Desfile";
import { Semana } from "@/components/Semana";
import { Tiras } from "@/components/Planos";
import { CartaoProduto } from "@/components/CartaoProduto";
import { Foto } from "@/components/Foto";
import { kz } from "@/lib/formato";
import { definicoes, mapa, planos, servicos } from "@/lib/site";
import { produtos } from "@/lib/loja";
const ICONES: Record<string, typeof Dumbbell> = { musculacao: Dumbbell, aerobica: HeartPulse, funcional: Zap, boxe: HandFist, "artes-marciais": Shield };
const CASA = [[UsersRound, "Equipa na sala para ajudar"], [HeartPulse, "Turmas de grupo com ritmo"], [CalendarCheck, "Desafios de segunda a sexta"], [Ruler, "Registo de peso e medidas"], [Camera, "Refeições por fotografia"], [Wallet, "Desconto para famílias"]] as const;
export default async function Inicio() {
  const [d, pl, sv, dest] = await Promise.all([definicoes(), planos(), servicos(), produtos({ destaque: true })]);
  const minimo = pl.length ? Math.min(...pl.map((p) => p.price_kz)) : null, hora = (t: string | undefined, i: number) => t?.split(" às ")[i];
  const factos = [[MapPin, "2 unidades", "Huambo e Caála"], [Clock, `Desde as ${hora(d.horario_manha, 0) ?? "05h00"}`, `À noite, até às ${hora(d.horario_tarde, 1) ?? "21h00"}`], [Boxes, `${sv.length} modalidades`, "Da musculação ao boxe"], ...(minimo ? [[Wallet, kz(minimo), "Plano mensal"] as const] : [])] as const;
  return (
    <Palco>
      <ScrollVideo />

      <section aria-label="O essencial" className="border-y border-risco bg-noite">
        <ul data-surge="fila" className="faixa grid grid-cols-2 gap-x-3 gap-y-7 py-8 lg:gap-x-0 md:py-9 lg:grid-cols-4 lg:divide-x lg:divide-risco">
          {factos.map(([I, t, s]) => <li key={t} className="flex min-w-0 items-center gap-3 sm:gap-3.5 lg:justify-center lg:px-4"><I size={27} strokeWidth={1.7} className="shrink-0 text-viva" aria-hidden /><p className="leading-tight"><strong className="block text-[1.02rem] sm:whitespace-nowrap font-bold md:text-xl">{t}</strong><span className="mt-1 block text-sm text-prata">{s}</span></p></li>)}
        </ul>
      </section>

      <section className="faixa secao grid gap-9 lg:grid-cols-[18.5rem_minmax(0,1fr)] lg:items-center lg:gap-10">
        <div data-surge="texto" className="md:max-lg:grid md:max-lg:grid-cols-[1fr_auto] md:max-lg:items-end md:max-lg:gap-x-10">
          <h2 className="t2">Como queres <span className="text-viva">treinar?</span></h2>
          <p className="corpo mt-4 md:max-lg:col-start-1">Ganhar força, perder peso ou aprender a defender-te. Escolhe uma modalidade e começa pelo que consegues.</p>
          <Link href="/treinos" className="btn btn-linha mt-6 md:max-lg:col-start-2 md:max-lg:row-span-2 md:max-lg:row-start-1 max-sm:w-full">Ver todos os treinos<ArrowRight size={17} aria-hidden /></Link>
        </div>
        <ul data-surge="fila" className="modalidades sem-barra">
          {sv.map((s) => { const I = ICONES[s.slug] ?? Dumbbell; return (
            <li key={s.id}><Link href={`/treinos#${s.slug}`} className="modalidade group">
              <span className="viva block"><Foto nome={s.image} alt="" altura={1385} sizes="(max-width: 767px) 62vw, (max-width: 1023px) 34vw, 220px" className="aspect-[4/5] w-full object-cover object-[50%_25%]" /></span>
              <span className="relative flex grow flex-col px-4 pb-4 pt-7"><I size={25} strokeWidth={1.8} className="absolute -top-3.5 left-4 text-viva" aria-hidden /><strong className="text-lg font-bold leading-tight">{s.name}</strong><span className="mb-4 mt-1.5 text-[.92rem] leading-snug text-prata">{s.summary}</span><span className="seta mt-auto" aria-hidden="true"><ArrowRight size={16} /></span></span>
            </Link></li>); })}
        </ul>
      </section>

      <section className="grid border-y border-risco bg-noite md:grid-cols-2">
        <div data-surge="foto" className="viva min-h-[19rem] md:min-h-[30rem]"><Foto nome="supino-parede" alt="Supino em frente à parede pintada do ginásio" sizes="(max-width: 767px) 100vw, 50vw" className="absolute inset-0 size-full object-cover object-[50%_30%]" /></div>
        <div data-surge="texto" className="self-center px-(--margem) py-12 md:py-16 md:pl-10 md:pr-(--lado) lg:pl-16">
          <h2 className="t2">Mais do que <span className="text-viva">um ginásio.</span></h2>
          <p className="corpo mt-4">Está escrito na nossa parede: a prática de exercício deve ser encarada como um investimento, e não como um sacrifício. Aqui treinas acompanhado, do primeiro dia ao último disco.</p>
          <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-3">{CASA.map(([I, t]) => <li key={t} className="flex items-start gap-3"><I size={23} strokeWidth={1.7} className="mt-0.5 shrink-0 text-viva" aria-hidden /><span className="text-[.95rem] leading-snug">{t}</span></li>)}</ul>
          <Link href="/sobre" className="btn btn-linha mt-9 justify-self-start max-sm:w-full">Conhecer o ginásio<ArrowRight size={17} aria-hidden /></Link>
        </div>
      </section>

      <section className="faixa secao grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div data-surge="texto">
          <h2 className="t2">Cinco dias. <span className="text-viva">Cinco discos.</span></h2>
          <p className="corpo mt-4">Com a conta de membro recebes um desafio por dia. De segunda a sexta contam para a semana. Sábado e domingo são opcionais e nunca contam como falta.</p>
          <ul className="mt-5 grid gap-2.5 text-parede"><li>Regista o peso e as medidas e acompanha a evolução.</li><li>Fotografa a refeição e recebe uma estimativa para rever.</li><li>Define as tuas metas de calorias e proteína.</li></ul>
          <Link href="/registar" className="btn btn-fh mt-7 max-sm:w-full">Criar a minha conta<ArrowRight size={17} aria-hidden /></Link>
        </div>
        <div className="rounded-2xl border border-risco bg-cartao p-5 sm:p-8"><Semana /></div>
      </section>

      <section className="border-t border-risco bg-noite"><div className="faixa secao grid gap-9 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-14">
        <div data-surge="texto" className="lg:sticky lg:top-28 lg:self-start"><h2 className="t2">Planos para <span className="text-viva">começar já.</span></h2><p className="corpo mt-4">Inscrição: {d.inscricao_texto}, paga uma vez. {d.familia}</p><Link href="/planos" className="btn btn-linha mt-6 max-sm:w-full">Ver condições<ArrowRight size={17} aria-hidden /></Link></div>
        <div className="min-w-0"><Tiras lista={pl} /></div>
      </div></section>

      {dest.length > 0 && <section className="faixa secao"><div data-surge="texto" className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-9"><h2 className="t2">Equipa-te <span className="text-viva">na nossa loja.</span></h2><Link href="/loja" className="ligacao gap-2 font-semibold !no-underline hover:!underline">Ver toda a loja<ArrowRight size={17} aria-hidden /></Link></div><div data-surge="fila" className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">{dest.slice(0, 4).map((p) => <CartaoProduto key={p.id} p={p} />)}</div></section>}

      <Desfile />

      <section data-luz className="fecho">
        <div className="viva absolute inset-0"><Foto nome="turma-quadro" altura={576} alt="" sizes="100vw" className="size-full object-cover object-[50%_35%]" /></div>
        <div className="faixa relative py-16 md:py-20 lg:py-24"><div data-surge="texto" className="max-w-xl">
          <h2 className="t2 !text-[clamp(1.95rem,3.8vw,3.3rem)]">Começa hoje a tua <span className="text-viva">transformação.</span></h2>
          <p className="corpo mt-4 !text-parede">Cria a conta, escolhe o plano e passa por uma das nossas unidades. O primeiro treino é o que custa mais.</p>
          <div className="mt-7 flex flex-wrap gap-3 max-sm:grid"><Link href="/registar" className="btn btn-fh">Criar conta<ArrowRight size={17} aria-hidden /></Link><a href={`tel:+244${d.telefone?.replace(/\s/g, "")}`} className="btn btn-linha">Ligar {d.telefone}</a></div>
          <ul className="mt-8 flex flex-wrap gap-x-8">{([["huambo", "Huambo, Largo Angola/Cuba"], ["caala", "Caála, Centralidade, Quadra 55"]] as const).map(([u, t]) => <li key={u}><a className="ligacao gap-2" href={mapa(u)} target="_blank" rel="noopener noreferrer"><MapPin size={17} className="text-viva" aria-hidden />{t}<span className="sr-only"> (abre o mapa)</span></a></li>)}</ul>
        </div></div>
      </section>
    </Palco>
  );
}
