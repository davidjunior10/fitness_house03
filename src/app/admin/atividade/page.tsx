import { Titulo, Vazio } from "@/components/App";
import { fmtDataHora } from "@/lib/datas";
import { q } from "@/lib/db";
import { exigirPapel } from "@/lib/sessao";
export const metadata = { title: "Atividade" };
export default async function P() {
  await exigirPapel("admin"); const a = await q<{ id: string; at: Date; action: string; entity: string; detail: Record<string, unknown>; name: string | null }>`select l.*, u.name from audit_log l left join "user" u on u.id=l.actor_id order by l.at desc limit 300`;
  return <><Titulo texto="Tudo o que a equipa mudou. Guardamos dois anos.">Atividade</Titulo><section className="painel overflow-x-auto">{a.length ? <table className="tabela pilha"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Detalhe</th></tr></thead><tbody>{a.map((x) => <tr key={x.id}><td className="whitespace-nowrap" data-r="Quando">{fmtDataHora(x.at)}</td><td data-r="Quem">{x.name ?? "Sistema"}</td><td data-r="O quê">{x.action} {x.entity}</td><td className="break-words" data-r="Detalhe">{Object.entries(x.detail).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join("; ")}</td></tr>)}</tbody></table> : <Vazio titulo="Sem atividade." />}</section></>;
}
