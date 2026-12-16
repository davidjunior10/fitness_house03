import { Topo } from "@/components/Topo";
import { Tiras } from "@/components/Planos";
import { definicoes, planos } from "@/lib/site";
export const metadata = { title: "Planos e preços", description: "Mensal 8.000 Kz, trimestral 21.000 Kz, semestral 40.000 Kz e anual 80.000 Kz." };
export default async function Pagina() {
  const [p, d] = await Promise.all([planos(), definicoes()]);
  return (
    <>
      <Topo titulo="Planos de acesso geral">Escolhe o plano, paga por transferência ou no TPA do ginásio. A equipa confirma e o acesso fica ativo.</Topo>
      <div className="faixa py-8 md:py-14 lg:py-24"><Tiras lista={p} />
        <div className="mt-10 grid gap-7 md:mt-14 md:grid-cols-3 md:gap-8 lg:gap-10">
          <div><h2 className="text-xl lg:text-2xl">Inscrição</h2><p className="mt-2">{d.inscricao_texto}, paga uma vez, na primeira adesão.</p></div>
          <div><h2 className="text-xl lg:text-2xl">Família da mesma casa</h2><p className="mt-2">{d.familia} Pede o desconto ao escolher o plano; a equipa confirma na receção.</p></div>
          <div><h2 className="text-xl lg:text-2xl">Pagamento</h2><p className="mt-2">Só por TPA no ginásio ou transferência bancária. Os dados para a transferência aparecem depois de escolheres o plano.</p></div>
        </div>
      </div>
    </>
  );
}
