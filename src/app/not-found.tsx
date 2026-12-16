import Link from "next/link";
export const metadata = { title: "Página não encontrada" };
export default function N() { return <main id="conteudo" className="escuro grid min-h-dvh content-center bg-borracha text-white"><div className="faixa"><h1 className="titulao text-[clamp(2.4rem,7vw,6rem)]">Esta página não existe.</h1><p className="mt-5 text-lg">O endereço pode ter mudado.</p><Link href="/" className="btn btn-fh mt-7">Voltar ao início</Link></div></main>; }
