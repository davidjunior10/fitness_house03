import Link from "next/link";
import { Titulo, Vazio } from "@/components/App";
import { Enviar, Form } from "@/components/Form";
import { lerNotificacoes } from "@/acoes/membro";
import { fmtDataHora } from "@/lib/datas";
import { q } from "@/lib/db";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Notificações" };
export default async function N() {
  const { u } = await exigirMembro(), n = await q<{ id: string; title: string; body: string; href: string | null; read_at: Date | null; created_at: Date }>`select * from notifications where user_id=${u.id} order by created_at desc limit 100`;
  return <><Titulo accao={n.some((x) => !x.read_at) && <Form acao={lerNotificacoes} className=""><Enviar className="btn btn-linha btn-p">Marcar tudo como lido</Enviar></Form>}>Notificações</Titulo><section className="painel">{n.length ? <ul>{n.map((x) => <li key={x.id} className="border-b border-linha py-4"><p className="flex flex-wrap items-center gap-2"><strong>{x.title}</strong>{!x.read_at && <span className="etiqueta mau">Nova</span>}</p><p>{x.body}</p><p className="dica">{fmtDataHora(x.created_at)}{x.href?.startsWith("/") && <> <Link className="underline" href={x.href}>Abrir</Link></>}</p></li>)}</ul> : <Vazio titulo="Nada por aqui.">Avisamos-te aqui sobre desafios, pagamentos, encomendas e o fim do teu plano.</Vazio>}</section></>;
}
