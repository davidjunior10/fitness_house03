import Link from "next/link";
export function Titulo({ children, texto, accao }: { children: React.ReactNode; texto?: React.ReactNode; accao?: React.ReactNode }) {
  return <header className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6"><div><h1 className="text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold">{children}</h1>{texto && <p className="mt-1 max-w-[65ch] text-tinta2">{texto}</p>}</div>{accao}</header>;
}
export function Vazio({ titulo, children, href, acao }: { titulo: string; children?: React.ReactNode; href?: string; acao?: string }) {
  return <div className="py-6"><h3 className="text-lg">{titulo}</h3>{children && <p className="mt-1 max-w-[55ch] text-tinta2">{children}</p>}{href && <Link href={href} className="btn btn-fh mt-4">{acao}</Link>}</div>;
}
export function Medidor({ rotulo, valor, meta, unidade }: { rotulo: string; valor: number; meta: number | null; unidade: string }) {
  const f = (n: number) => Math.round(n).toLocaleString("pt-PT"), pct = meta ? Math.min(100, (valor / meta) * 100) : 0;
  return <div><p className="flex justify-between gap-3"><span className="font-semibold">{rotulo}</span><span className="num">{f(valor)}{meta ? ` de ${f(meta)}` : ""} {unidade}</span></p><div className="barra mt-1.5" role="progressbar" aria-label={rotulo} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div></div>;
}
