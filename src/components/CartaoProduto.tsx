import Link from "next/link";
import { Package } from "lucide-react";
import type { Produto } from "@/lib/loja";
import { preco } from "@/lib/formato";
import { FotoProduto } from "./Foto";
export function CartaoProduto({ p }: { p: Produto }) {
  return (
    <Link href={`/loja/${p.slug}`} className="group block transition-transform active:scale-[.985]">
      <span className="relative grid aspect-[4/5] place-items-center overflow-hidden rounded-xl bg-white">
        {p.images[0] ? <FotoProduto id={p.images[0]} alt="" sizes="(max-width: 767px) 48vw, (max-width: 1023px) 31vw, 22vw" className="h-full w-full object-contain transition-transform duration-500 ease-sai group-hover:scale-105" /> : <Package size={44} className="text-tinta2" aria-label="Sem fotografia" />}
        {p.sample && <span className="etiqueta aviso absolute left-2 top-2 sm:left-3 sm:top-3">Amostra</span>}
        {p.stock < 1 && p.price_kz != null && <span className="etiqueta absolute bottom-2 left-2 sm:bottom-3 sm:left-3">Esgotado</span>}
      </span>
      <span className="mt-3 line-clamp-2 font-semibold leading-snug group-hover:underline">{p.name}</span><span className="num mt-0.5 block text-[.95rem] opacity-80">{preco(p.price_kz)}</span>
    </Link>
  );
}
