export function Topo({ titulo, children }: { titulo: string; children?: React.ReactNode }) {
  return <div className="escuro bg-borracha text-white"><div className="faixa pb-9 pt-8 baixo:!pb-6 baixo:!pt-4 md:pb-12 md:pt-14 lg:pb-14 lg:pt-16"><h1 className="titulao max-w-[22ch] text-[clamp(1.9rem,7.8vw,2.6rem)] baixo:!text-[1.8rem] md:text-[clamp(2.4rem,4vw,3.6rem)]">{titulo}</h1>{children && <div className="mt-4 max-w-[58ch] text-parede md:mt-5 md:text-lg">{children}</div>}</div></div>;
}
