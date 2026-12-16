import { Titulo, Vazio } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { apagarRegisto, registarMedidas } from "@/acoes/membro";
import { fmtDia } from "@/lib/datas";
import { q } from "@/lib/db";
import { num, sinal } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Medidas corporais" };
const C = [["waist_cm", "cintura", "Cintura", "cm"], ["hip_cm", "anca", "Anca", "cm"], ["chest_cm", "peito", "Peito", "cm"], ["arm_cm", "braco", "Braço", "cm"], ["thigh_cm", "coxa", "Coxa", "cm"], ["body_fat_pct", "gordura", "Gordura corporal", "%"]] as const;
type M = { id: string; day: string } & Record<(typeof C)[number][0], number | null>;
export default async function Medidas() {
  const { u, hoje } = await exigirMembro(), m = await q<M>`select * from measurements where user_id=${u.id} order by day desc limit 120`;
  return (
    <>
      <Titulo texto="Cintura a descer e braço ou coxa a subir sugerem mudanças que a balança não mostra. Mede sempre no mesmo ponto, sem apertar a fita.">Medidas corporais</Titulo>
      <div className="grid items-start gap-5 md:grid-cols-2 [&>*]:min-w-0">
        <section className="painel"><h2 className="mb-4 text-xl">Registar medidas</h2><Form acao={registarMedidas} limpar className="grid grid-cols-2 gap-4"><Campo nome="dia" rotulo="Dia" type="date" defaultValue={hoje} max={hoje} className="col-span-2" />{C.map(([, n, r, un]) => <Campo key={n} nome={n} rotulo={`${r} (${un})`} inputMode="decimal" />)}<div className="col-span-2"><Enviar>Guardar medidas</Enviar></div></Form><p className="dica mt-4">A gordura corporal das balanças domésticas é aproximada. Usa-a para ver a tendência.</p></section>
        <section className="painel"><h2 className="mb-3 text-xl">Mudança desde o primeiro registo</h2>{m.length ? <dl className="num">{C.map(([k, , r, un]) => { const v = m.filter((x) => x[k] != null); if (!v.length) return null; const a = v[0][k]!, z = v.at(-1)![k]!; return <div key={k} className="flex justify-between gap-3 border-b border-linha py-2.5"><dt>{r}</dt><dd><strong>{num(a, 1)} {un}</strong> <span className="text-tinta2">{v.length > 1 ? `(${sinal(a - z) || "sem mudança"}${a - z ? ` ${un}` : ""})` : "(primeiro registo)"}</span></dd></div>; })}</dl> : <Vazio titulo="Ainda sem medidas.">Regista a primeira para teres um ponto de comparação.</Vazio>}</section>
      </div>
      {m.length > 0 && <section className="painel mt-5 overflow-x-auto"><h2 className="mb-2 text-xl">Registos</h2><table className="tabela pilha"><thead><tr><th>Dia</th>{C.map(([k, , r]) => <th key={k}>{r}</th>)}<th><span className="sr-only">Ações</span></th></tr></thead><tbody>{m.map((x) => <tr key={x.id}><td className="whitespace-nowrap" data-r="Dia">{fmtDia(x.day)}</td>{C.map(([k, , r, un]) => <td key={k} data-r={r}>{x[k] == null ? "" : `${num(x[k]!, 1)} ${un}`}</td>)}<td><Form acao={apagarRegisto} confirmar="Apagar estas medidas?" className=""><input type="hidden" name="tipo" value="medida" /><input type="hidden" name="id" value={x.id} /><Enviar className="btn btn-p underline">Apagar</Enviar></Form></td></tr>)}</tbody></table></section>}
    </>
  );
}
