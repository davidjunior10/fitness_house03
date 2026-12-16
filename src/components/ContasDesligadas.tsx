import Link from "next/link";
/** Aparece no lugar dos formulários de conta enquanto o site não tem base de dados. */
export function ContasDesligadas() {
  return <div className="faixa py-16 md:py-24"><h1 className="titulo text-3xl md:text-4xl">As contas abrem em breve.</h1><p className="mt-4 max-w-[52ch] text-lg">Ainda não é possível criar conta nem entrar no site. Para te inscreveres já, passa por uma das unidades ou liga para a receção.</p><div className="mt-7 flex flex-wrap gap-3 max-sm:grid"><a href="tel:+244924391615" className="btn btn-fh">Ligar 924 391 615</a><Link href="/contacto" className="btn btn-linha">Ver moradas e horário</Link></div></div>;
}
