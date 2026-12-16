import { Ficheiro } from "@/components/Ficheiro";
import { Copiar } from "@/components/Copiar";
import { definicoes } from "@/lib/site";
import { Enviar, Form } from "./Form";
import { enviarComprovativo } from "@/acoes/loja";
import { kz } from "@/lib/formato";
export async function Transferencia({ tipo, alvo, total, descritivo, enviado }: { tipo: "encomenda" | "adesao"; alvo: string; total: number; descritivo: string; enviado: boolean }) {
  const d = await definicoes();
  return (
    <section className="painel"><h2 className="text-xl">{enviado ? "Comprovativo em validação" : `Transfere ${kz(total)}`}</h2>
      {enviado ? <p className="mt-2">Recebemos o teu comprovativo. Podes substituí-lo se te enganaste no ficheiro.</p> : <>
        <p className="mt-2">Escreve <strong>{descritivo}</strong> no descritivo da transferência.</p>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">{[1, 2].filter((i) => d[`banco${i}_iban`]).map((i) => <div key={i}><dt className="font-bold">{d[`banco${i}_nome`]}</dt><dd className="num">{d[`banco${i}_iban`]}</dd><dd>{d[`banco${i}_titular`]}</dd><dd><Copiar texto={d[`banco${i}_iban`]!.replace(/\s/g, "")} rotulo="Copiar IBAN" /></dd></div>)}</dl></>}
      <Form acao={enviarComprovativo} className="mt-5 grid justify-items-start gap-3"><input type="hidden" name="tipo" value={tipo} /><input type="hidden" name="alvo" value={alvo} /><Ficheiro nome="ficheiro" rotulo="Comprovativo (foto ou PDF, até 4 MB)" pdf /><Enviar className="btn btn-fh max-sm:w-full">{enviado ? "Substituir comprovativo" : "Enviar comprovativo"}</Enviar></Form>
    </section>
  );
}
