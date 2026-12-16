import { Topo } from "@/components/Topo";
import { Campo, Enviar, Form } from "@/components/Form";
import { contactar } from "@/acoes/publico";
import { definicoes, FACEBOOK, mapa } from "@/lib/site";
export const metadata = { title: "Contacto" };
export default async function Contacto() {
  const d = await definicoes();
  return (
    <>
      <Topo titulo="Vem conhecer a casa." />
      <div className="faixa grid gap-10 py-9 md:grid-cols-[.8fr_1.2fr] md:gap-12 md:py-14 lg:grid-cols-2 lg:gap-14 lg:py-24">
        <div className="grid content-start gap-x-6 gap-y-6 max-md:grid-cols-2 md:gap-8 md:text-lg">
          <div><h2 className="text-xl md:text-2xl">Huambo</h2><p>Largo Angola/Cuba</p><a className="ligacao font-semibold" href={mapa("huambo")} target="_blank" rel="noopener noreferrer">Abrir no mapa</a></div>
          <div><h2 className="text-xl md:text-2xl">Caála</h2><p>Centralidade, Quadra 55</p><a className="ligacao font-semibold" href={mapa("caala")} target="_blank" rel="noopener noreferrer">Abrir no mapa</a></div>
          <div className="max-md:col-span-2"><h2 className="text-xl md:text-2xl">Horário</h2><p>Manhã: {d.horario_manha}<br />Tarde: {d.horario_tarde}</p></div>
          <div className="flex flex-wrap gap-3 max-md:col-span-2 max-sm:grid max-sm:w-full"><a className="btn btn-fh" href={`tel:+244${d.telefone?.replace(/\s/g, "")}`}>Ligar {d.telefone}</a><a className="btn btn-linha" href={FACEBOOK} target="_blank" rel="noopener noreferrer">Facebook</a></div>
        </div>
        <section className="painel"><h2 className="mb-5 text-2xl">Deixa uma mensagem</h2>
          <Form acao={contactar} limpar><Campo nome="nome" rotulo="Nome" autoComplete="name" maxLength={100} /><Campo nome="contacto" rotulo="Telefone ou email" maxLength={120} /><Campo nome="mensagem" rotulo="Mensagem" area maxLength={1500} /><div className="sr-only" aria-hidden="true"><input name="site" tabIndex={-1} autoComplete="off" /></div><Enviar>Enviar mensagem</Enviar></Form>
        </section>
      </div>
    </>
  );
}
