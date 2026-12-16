"use client";
export default function E({ reset }: { reset: () => void }) { return <main id="conteudo" className="faixa py-24"><h1 className="titulo text-4xl">Algo falhou do nosso lado.</h1><p className="mt-3 max-w-[55ch] text-lg">Tenta outra vez. Se continuar, liga 924 391 615.</p><button className="btn btn-fh mt-6" onClick={reset}>Tentar de novo</button></main>; }
