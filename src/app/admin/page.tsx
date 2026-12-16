import Link from "next/link";
import { Titulo } from "@/components/App";
import { q } from "@/lib/db";
import { segunda, hojeEm } from "@/lib/datas";
import { kz, num } from "@/lib/formato";
import { exigirPapel } from "@/lib/sessao";
export default async function Resumo() {
  const u = await exigirPapel("admin", "treinador"), h = hojeEm(), s = segunda(h);
  const [p] = await q<{ f: number; t: number }>`select count(*) filter (where completed_at is not null) f, count(*) t from member_challenges where mandatory and day between ${s} and ${h}`;
  const linhas: [string, string, string][] = [["Desafios obrigatórios cumpridos esta semana", p.t ? `${Math.round((p.f / p.t) * 100)}% (${p.f} de ${p.t})` : "Sem registos", "/admin/participacao"]];
  if (u.role === "admin") {
    const [a] = await q<{ membros: number; ativos: number; fim: number; validar: number; levantar: number; vendas: number; adesoes: number; baixo: number; msg: number }>`select (select count(*) from profiles) membros, (select count(distinct user_id) from memberships where status='ativa' and ${h}::date between starts_on and ends_on) ativos,
      (select count(*) from memberships where status='ativa' and ends_on between ${h}::date and ${h}::date+7) fim, (select count(*) from orders where status='em_validacao')+(select count(*) from memberships where status='em_validacao') validar, (select count(*) from orders where status='pago') levantar,
      (select coalesce(sum(total_kz),0) from orders where paid_at>=date_trunc('month',now()) and status<>'cancelado') vendas, (select coalesce(sum(price_kz+fee_kz),0) from memberships where status='ativa' and starts_on>=date_trunc('month',${h}::date)) adesoes, (select count(*) from products where active and stock<5) baixo, (select count(*) from contact_messages where not handled) msg`;
    linhas.unshift(["Comprovativos por validar", num(a.validar), "/admin/encomendas"], ["Encomendas pagas por preparar", num(a.levantar), "/admin/encomendas"], ["Mensagens por responder", num(a.msg), "/admin/conteudo"], ["Planos que acabam em 7 dias", num(a.fim), "/admin/adesoes"], ["Produtos com menos de 5 em stock", num(a.baixo), "/admin/produtos"]);
    linhas.push(["Membros com perfil", num(a.membros), "/admin/membros"], ["Membros com plano ativo", num(a.ativos), "/admin/membros"], ["Loja: pagamentos confirmados este mês", kz(a.vendas), "/admin/encomendas"], ["Adesões iniciadas este mês", kz(a.adesoes), "/admin/adesoes"]);
  }
  return <><Titulo texto="O que precisa de atenção hoje.">Resumo</Titulo><section className="painel"><ul className="md:grid md:grid-cols-2 md:gap-x-10">{linhas.map(([n, v, l]) => <li key={n} className="border-b border-linha last:border-0"><Link href={l} className="flex min-h-14 items-center justify-between gap-4 py-2 hover:underline"><span>{n}</span><strong className="num whitespace-nowrap text-lg">{v}</strong></Link></li>)}</ul></section></>;
}
