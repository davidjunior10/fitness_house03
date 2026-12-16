import { Titulo } from "@/components/App";
import { ApagarConta, MudarSenha, Sessoes } from "@/components/Conta2";
import { Caixa, Enviar, Form } from "@/components/Form";
import { guardarDefinicoes } from "@/acoes/membro";
import { q } from "@/lib/db";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Definições" };
export default async function D() {
  const { u, p } = await exigirMembro(), [c] = await q<{ ai_consent_at: Date | null }>`select ai_consent_at from profiles where user_id=${u.id}`;
  return <><Titulo>Definições</Titulo><div className="grid gap-5">
    <section className="painel"><h2 className="mb-2 text-xl">Privacidade e avisos</h2><Form acao={guardarDefinicoes} className="grid gap-1"><Caixa nome="partilhar" defaultChecked={p.share_progress}>Deixar a equipa ver o meu peso, objetivo e metas, para me acompanhar.</Caixa><Caixa nome="lembretes" defaultChecked={p.reminders}>Receber na aplicação um lembrete do desafio do dia.</Caixa><Caixa nome="ia" defaultChecked={!!c.ai_consent_at}>Autorizar a análise das fotografias de refeições pelo serviço de inteligência artificial.</Caixa><div className="mt-3"><Enviar>Guardar</Enviar></div></Form></section>
    <section className="painel grid gap-8 md:grid-cols-2"><div><h2 className="mb-4 text-xl">Palavra-passe</h2><MudarSenha /></div><div><h2 className="text-xl">Sessões</h2><p className="mb-4 mt-1">Se entraste noutro telemóvel ou computador, podes terminar essas sessões.</p><Sessoes /></div></section>
    <section className="painel"><h2 className="text-xl">Os meus dados</h2><p className="mb-4 mt-1 max-w-[60ch]">Descarrega tudo o que guardamos sobre ti, num ficheiro JSON.</p><a href="/api/exportar" className="btn btn-linha" download>Descarregar os meus dados</a></section>
    <section className="painel"><h2 className="text-xl">Apagar a conta</h2><p className="mb-4 mt-1 max-w-[60ch]">Apagamos o perfil, as medições, as refeições, as fotografias e as adesões. As encomendas ficam nas contas do ginásio, sem o teu nome nem o teu telefone.</p><ApagarConta /></section></div></>;
}
