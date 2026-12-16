import { Titulo, Vazio } from "@/components/App";
import { Caixa, Campo, Enviar, Form } from "@/components/Form";
import { Transferencia } from "@/components/Transferencia";
import { cancelarAdesao, pedirAdesao } from "@/acoes/membro";
import { fmtDataHora, fmtDia } from "@/lib/datas";
import { q } from "@/lib/db";
import { ESTADOS_ADESAO, kz } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
import { definicoes, planos } from "@/lib/site";
export const metadata = { title: "O meu plano" };
type A = { id: string; plan_name: string; price_kz: number; fee_kz: number; status: string; payment_method: string; starts_on: string | null; ends_on: string | null; created_at: Date };
const longo = { day: "numeric", month: "long", year: "numeric" } as const;
export default async function Plano({ searchParams }: { searchParams: Promise<{ plano?: string }> }) {
  const { u, hoje } = await exigirMembro(), [a, pl, d] = await Promise.all([q<A>`select * from memberships where user_id=${u.id} order by created_at desc`, planos(), definicoes()]), s = (await searchParams).plano;
  const ativa = a.filter((x) => x.status === "ativa" && x.ends_on! >= hoje).sort((x, y) => y.ends_on!.localeCompare(x.ends_on!))[0], ab = a.find((x) => ["pendente", "em_validacao"].includes(x.status)), primeira = !a.some((x) => x.status === "ativa");
  return (
    <>
      <Titulo>O meu plano</Titulo><div className="grid items-start gap-5 md:grid-cols-2 [&>*]:min-w-0">
        <section className="painel"><h2 className="text-xl">{ativa ? ativa.plan_name : "Sem plano ativo"}</h2>{ativa ? <p className="mt-2 text-lg">Válido de {fmtDia(ativa.starts_on!, longo)} a {fmtDia(ativa.ends_on!, longo)}.</p> : <p className="mt-2">{ab ? "O teu pedido fica ativo quando a equipa confirmar o pagamento." : "Escolhe um plano para começares a treinar. Se já pagaste na receção, pede à equipa para o registar aqui."}</p>}</section>
        {ab ? <div className="grid gap-5"><section className="painel"><p className="etiqueta aviso">{ESTADOS_ADESAO[ab.status]}</p><h2 className="mt-3 text-xl">{ab.plan_name}</h2><dl className="num mt-3 grid gap-1"><div className="flex justify-between"><dt>Plano</dt><dd>{kz(ab.price_kz)}</dd></div>{ab.fee_kz > 0 && <div className="flex justify-between"><dt>Inscrição</dt><dd>{kz(ab.fee_kz)}</dd></div>}<div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd>{kz(ab.price_kz + ab.fee_kz)}</dd></div></dl>{ab.payment_method === "tpa" && <p className="mt-4">Paga no TPA da receção. A equipa ativa o plano na hora.</p>}{ab.status === "pendente" && <Form acao={cancelarAdesao} confirmar="Cancelar este pedido?" className="mt-4"><input type="hidden" name="alvo" value={ab.id} /><Enviar className="btn btn-linha btn-p">Cancelar pedido</Enviar></Form>}</section>{ab.payment_method === "transferencia" && <Transferencia tipo="adesao" alvo={ab.id} total={ab.price_kz + ab.fee_kz} descritivo={`Plano ${u.name}`} enviado={ab.status === "em_validacao"} />}</div>
          : <section className="painel"><h2 className="mb-4 text-xl">{ativa ? "Renovar ou mudar" : "Escolher plano"}</h2><Form acao={pedirAdesao}><Campo nome="plano" rotulo="Plano" defaultValue={pl.some((x) => x.id === s) ? s : ""} opcoes={[["", "Escolhe o plano"], ...pl.map((x) => [x.id, `${x.name}: ${kz(x.price_kz)}`] as [string, string])] as [string, string][]} /><Campo nome="pagamento" rotulo="Como pagas" opcoes={[["", "Escolhe o pagamento"], ["transferencia", "Transferência bancária, com comprovativo"], ["tpa", "TPA na receção"]]} /><Caixa nome="familia">Somos 3 ou mais pessoas da mesma casa (10% de desconto, só no trimestral). A equipa confirma.</Caixa>{primeira && <p>Na primeira adesão acresce a inscrição de {d.inscricao_texto}.</p>}<div><Enviar>Pedir plano</Enviar></div></Form></section>}
      </div>
      <section className="painel mt-5 overflow-x-auto"><h2 className="mb-2 text-xl">Histórico</h2>{a.length ? <table className="tabela pilha"><thead><tr><th>Pedido</th><th>Plano</th><th>Valor</th><th>Estado</th></tr></thead><tbody>{a.map((x) => <tr key={x.id}><td className="whitespace-nowrap" data-r="Pedido">{fmtDataHora(x.created_at)}</td><td data-r="Plano">{x.plan_name}</td><td className="whitespace-nowrap" data-r="Valor">{kz(x.price_kz + x.fee_kz)}</td><td data-r="Estado">{x.status === "ativa" && x.ends_on! < hoje ? "Terminada" : ESTADOS_ADESAO[x.status]}</td></tr>)}</tbody></table> : <Vazio titulo="Ainda sem pedidos." />}</section>
    </>
  );
}
