import Link from "next/link";
import { Medidor, Titulo } from "@/components/App";
import { Editor } from "@/components/Editor";
import { Campo, Enviar, Form } from "@/components/Form";
import { alterarItem } from "@/acoes/nutricao";
import { diaValido, fmtDia, somar } from "@/lib/datas";
import { num } from "@/lib/formato";
import { itensDoDia, MICROS, REFEICOES, somarItens } from "@/lib/nutricao";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Diário alimentar" };
export default async function Diario({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const { u, p, hoje } = await exigirMembro(), s = (await searchParams).dia, dia = typeof s === "string" && diaValido(s) && s <= hoje ? s : hoje, it = await itensDoDia(u.id, dia), t = somarItens(it);
  return (
    <>
      <Titulo texto={fmtDia(dia, { weekday: "long", day: "numeric", month: "long" })} accao={<nav aria-label="Dias" className="flex gap-2 max-sm:w-full max-sm:[&>*]:flex-1"><Link className="btn btn-linha btn-p" href={`/app/diario?dia=${somar(dia, -1)}`}>Dia anterior</Link>{dia < hoje && <Link className="btn btn-linha btn-p" href={`/app/diario?dia=${somar(dia, 1)}`}>Dia seguinte</Link>}</nav>}>Diário alimentar</Titulo>
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr] [&>*]:min-w-0">
        <div className="grid gap-5">
          <section className="painel">{it.length ? Object.entries(REFEICOES).filter(([k]) => it.some((i) => i.type === k)).map(([k, n]) => { const l = it.filter((i) => i.type === k), x = somarItens(l), f = [...new Set(l.map((i) => i.photo_id).filter(Boolean))]; return (
            <div key={k} className="mb-6 last:mb-0"><h2 className="flex justify-between gap-3 text-lg"><span>{n}</span><span className="num font-normal">{Math.round(x.kcal)} kcal, {Math.round(x.protein)} g proteína</span></h2>
              {f.length > 0 && <div className="mt-2 flex gap-2">{f.map((m) => /* eslint-disable-next-line @next/next/no-img-element */ <img key={m} src={`/media/${m}`} alt={`Fotografia: ${n}`} className="size-20 rounded object-cover" />)}</div>}
              <ul>{l.map((i) => <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-linha py-3"><div className="min-w-48 flex-1"><p className="font-semibold">{i.name}</p><p className="num dica">{Math.round(i.kcal * i.grams / 100)} kcal, {num(i.protein * i.grams / 100, 1)} g proteína{i.ai_estimated && ". Porção estimada por fotografia"}</p></div>
                <Form acao={alterarItem} className="flex flex-wrap items-end gap-2" key={i.grams}><input type="hidden" name="id" value={i.id} /><Campo nome="gramas" rotulo="Gramas" inputMode="decimal" defaultValue={num(i.grams, 1).replace(/\s/g, "")} className="w-24" /><Enviar className="btn btn-linha btn-p">Corrigir</Enviar></Form>
                <Form acao={alterarItem} className=""><input type="hidden" name="id" value={i.id} /><input type="hidden" name="gramas" value="0" /><Enviar className="btn btn-p underline">Retirar</Enviar></Form></li>)}</ul></div>); }) : <div><h2 className="text-lg">Nada registado neste dia.</h2><p className="mt-1 text-tinta2">Procura um alimento abaixo ou <Link className="underline" href="/app/scanner">fotografa a refeição</Link>.</p></div>}</section>
          <section className="painel"><h2 className="mb-4 text-xl">Juntar alimentos</h2><Editor key={dia} dia={dia} hoje={hoje} refeicoes={Object.entries(REFEICOES)} /></section>
        </div>
        <section className="painel lg:sticky lg:top-6"><h2 className="text-xl">Totais do dia</h2><div className="mt-4 grid gap-4 md:max-lg:grid-cols-2 md:max-lg:gap-x-8"><Medidor rotulo="Calorias" valor={t.kcal} meta={p.kcal_target} unidade="kcal" /><Medidor rotulo="Proteína" valor={t.protein} meta={p.protein_target} unidade="g" /><Medidor rotulo="Hidratos" valor={t.carbs} meta={p.carbs_target} unidade="g" /><Medidor rotulo="Gordura" valor={t.fat} meta={p.fat_target} unidade="g" /></div>
          <p className="num mt-4">Fibra: {num(t.fiber, 1)} g{t.fibraParcial && " ou mais"}</p>
          {it.length > 0 && <details className="mt-3 border-t border-linha"><summary className="flex min-h-12 items-center font-semibold">Vitaminas e minerais</summary><dl className="num grid gap-1.5 pb-2">{Object.entries(MICROS).map(([k, [n, un]]) => <div key={k} className="flex justify-between gap-3"><dt>{n}</dt><dd>{num(t.micros[k].v, t.micros[k].v < 10 ? 1 : 0)} {un}{t.micros[k].parcial && "*"}</dd></div>)}</dl><p className="dica">* Falta este valor em pelo menos um alimento, por isso o total real pode ser maior.</p></details>}
          <p className="dica mt-4">Valores por 100 g da tabela USDA SR Legacy, ou dos rótulos que registaste. São estimativas.</p></section>
      </div>
    </>
  );
}
