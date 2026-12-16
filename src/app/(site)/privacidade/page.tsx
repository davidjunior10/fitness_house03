import Link from "next/link";
import { Topo } from "@/components/Topo";
export const metadata = { title: "Privacidade" };
export default function P() {
  return <><Topo titulo="Os teus dados são teus." /><div className="faixa prosa !max-w-[72ch] py-14">
    <h2>O que guardamos</h2><p>Nome e email para a conta. Se usares a área de membro: data de nascimento, altura, peso, medidas, metas, treinos, desafios e refeições. Na loja e nas adesões: telefone, encomendas e comprovativos de pagamento. Não recebemos nem guardamos dados de cartões.</p>
    <h2>Dados de saúde e condição física</h2><p>Só os guardamos com o teu consentimento, pedido no início. Servem apenas para te mostrar o teu progresso. A equipa do ginásio vê a tua participação nos desafios, mas só vê o teu peso e as tuas metas se ativares essa partilha nas definições.</p>
    <h2>Fotografias de refeições</h2><p>Quando usas o scanner, a fotografia é enviada ao fornecedor de inteligência artificial para identificar os alimentos. Retiramos antes a localização e os outros metadados. Se não quiseres enviar fotografias, regista as refeições manualmente.</p>
    <h2>Durante quanto tempo</h2><p>Enquanto tiveres conta. Ao apagares a conta, apagamos o perfil, as medições, as refeições, as fotografias e as adesões. As encomendas ficam sem ligação ao teu nome de conta, nem telefone, para registo contabilístico do ginásio.</p><p>As notificações são apagadas ao fim de 180 dias, as mensagens enviadas pelo formulário de contacto ao fim de um ano e o registo das alterações feitas pela equipa ao fim de dois anos.</p>
    <h2>Os teus controlos</h2><p>Em Definições podes descarregar todos os teus dados, desligar a partilha e apagar a conta. Para outros pedidos, usa a página de <Link className="underline" href="/contacto">contacto</Link>.</p>
    <h2>Cookies</h2><p>Usamos só os necessários: sessão iniciada e carrinho. Não há cookies de publicidade.</p></div></>;
}
