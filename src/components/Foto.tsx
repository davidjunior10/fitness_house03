/* eslint-disable @next/next/no-img-element */
type P = { nome: string; alt: string; sizes: string; className?: string; altura?: number; logo?: boolean };
/** Fotografia do ginásio em três tamanhos. `sizes` diz quanto ocupa em cada ecrã; `logo` é para a que abre a página. */
export function Foto({ nome, alt, sizes, className, altura = 1385, logo }: P) {
  return <img src={`/img/${nome}.webp`} srcSet={`/img/480/${nome}.webp 480w, /img/800/${nome}.webp 800w, /img/${nome}.webp 1080w`} sizes={sizes} alt={alt} width={1080} height={altura} loading={logo ? "eager" : "lazy"} decoding="async" className={className} />;
}
/** Fotografia de produto, servida pela base de dados em tamanhos reduzidos. */
export function FotoProduto({ id, alt, sizes, className, logo }: { id: string; alt: string; sizes: string; className?: string; logo?: boolean }) {
  return <img src={`/media/${id}?l=960`} srcSet={`/media/${id}?l=320 320w, /media/${id}?l=640 640w, /media/${id}?l=960 960w, /media/${id} 1600w`} sizes={sizes} alt={alt} loading={logo ? "eager" : "lazy"} decoding="async" className={className} />;
}
