import { Titulo, Vazio } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { Grafico } from "@/components/Grafico";
import { apagarRegisto, registarTreino } from "@/acoes/membro";
import { fmtDia, somar } from "@/lib/datas";
import { q } from "@/lib/db";
import { exigirMembro } from "@/lib/sessao";
import { servicos } from "@/lib/site";
export const metadata = { title: "Treinos" };
export default async function Treinos() {
  const { u, hoje } = await exigirMembro(), [t, sv] = await Promise.all([q<{ id: string; day: string; kind: string; minutes: number; note: string | null }>`select * from workouts where user_id=${u.id} order by day desc, created_at desc limit 200`, servicos()]), de = somar(hoje, -29), m = new Map<string, number>();
  for (const x of t) m.set(x.day, (m.get(x.day) ?? 0) + x.minutes);
  return (
    <>
      <Titulo texto="Regista o que treinaste, no ginásio ou fora dele.">Treinos</Titulo>
      <div className="grid items-start gap-5 md:grid-cols-[1fr_1.35fr] lg:grid-cols-[1fr_1.7fr] [&>*]:min-w-0">
        <section className="painel"><h2 className="mb-4 text-xl">Registar treino</h2><Form acao={registarTreino} limpar><Campo nome="tipo" rotulo="Treino" opcoes={[["", "Escolhe o treino"], ...[...sv.map((s) => s.name), "Corrida", "Caminhada", "Futebol", "Outro"].map((x) => [x, x] as [string, string])] as [string, string][]} /><Campo nome="minutos" rotulo="Duração (minutos)" inputMode="numeric" /><Campo nome="dia" rotulo="Dia" type="date" defaultValue={hoje} max={hoje} /><Campo nome="nota" rotulo="Nota (opcional)" area maxLength={300} placeholder="Cargas, séries, como correu" /><div><Enviar>Guardar treino</Enviar></div></Form></section>
        <section className="painel"><h2 className="mb-3 text-xl">Minutos por dia, últimos 30 dias</h2>{[...m.keys()].some((d) => d >= de) ? <Grafico tipo="colunas" titulo="Treino" unidade="min" casas={0} dados={Array.from({ length: 30 }, (_, i) => somar(de, i)).map((day) => ({ day, v: m.get(day) ?? null }))} /> : <Vazio titulo="Sem treinos neste período." />}
          {t.length > 0 && <ul className="mt-4">{t.slice(0, 40).map((x) => <li key={x.id} className="flex items-center justify-between gap-3 border-t border-linha py-3"><div><p><strong>{x.kind}</strong>, {x.minutes} min</p><p className="dica">{fmtDia(x.day, { weekday: "short", day: "numeric", month: "short" })}{x.note && `. ${x.note}`}</p></div><Form acao={apagarRegisto} confirmar="Apagar este treino?" className=""><input type="hidden" name="tipo" value="treino" /><input type="hidden" name="id" value={x.id} /><Enviar className="btn btn-p underline">Apagar</Enviar></Form></li>)}</ul>}</section>
      </div>
    </>
  );
}
