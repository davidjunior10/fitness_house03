import { Topo } from "@/components/Topo";
export const metadata = { title: "Termos" };
export default function P() {
  return <><Topo titulo="Termos de utilização" /><div className="faixa prosa !max-w-[72ch] py-14">
    <h2>Adesões</h2><p>O plano fica ativo quando a equipa confirma o pagamento. Os preços apresentados são os que estão em vigor no momento do pedido.</p>
    <h2>Loja</h2><p>As encomendas são levantadas na unidade escolhida. O stock fica reservado quando confirmas a encomenda. O ginásio pode cancelar encomendas sem pagamento e devolver os artigos ao stock.</p>
    <h2>Acompanhamento e nutrição</h2><p>As metas e recomendações são informativas. Não são diagnóstico nem substituem um profissional de saúde. Os valores do scanner são estimativas feitas a partir de uma fotografia e devem ser revistos por ti. A aplicação destina-se a maiores de 18 anos.</p>
    <h2>Conta</h2><p>És responsável por manter a palavra-passe em segredo. Se suspeitares de acesso indevido, altera-a e termina as outras sessões nas definições.</p></div></>;
}
