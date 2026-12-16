import { Titulo } from "@/components/App";
import { Campo, Enviar, Form } from "@/components/Form";
import { Ficheiro } from "@/components/Ficheiro";
import { guardarPerfil } from "@/acoes/membro";
import { ATIVIDADES, EXPERIENCIAS } from "@/lib/fitness";
import { num } from "@/lib/formato";
import { exigirMembro } from "@/lib/sessao";
export const metadata = { title: "Perfil" };
export default async function Perfil() {
  const { u, p } = await exigirMembro(), fusos = [...new Set([p.timezone, "Africa/Luanda", "Africa/Windhoek", "Africa/Johannesburg", "Europe/Lisbon", "America/Sao_Paulo"])];
  return <><Titulo texto={u.email}>Perfil</Titulo><section className="painel"><Form acao={guardarPerfil} className="grid gap-5 sm:grid-cols-2">
    <div className="flex items-center gap-4 sm:col-span-2">{/* eslint-disable-next-line @next/next/no-img-element */}
      {p.photo_id ? <img src={`/media/${p.photo_id}`} alt="A tua fotografia" className="size-20 rounded-full object-cover" /> : <span aria-hidden className="grid size-20 place-items-center rounded-full bg-parede text-2xl font-bold">{u.name[0]}</span>}<Ficheiro nome="foto" rotulo="Fotografia" /></div>
    <Campo nome="nome" rotulo="Nome" autoComplete="name" defaultValue={u.name} maxLength={100} /><Campo nome="telefone" rotulo="Telefone (opcional)" type="tel" autoComplete="tel" defaultValue={p.phone ?? ""} /><Campo nome="nascimento" rotulo="Data de nascimento" type="date" defaultValue={p.birth_date} /><Campo nome="sexo" rotulo="Sexo (opcional)" defaultValue={p.sex ?? ""} opcoes={[["", "Prefiro não indicar"], ["f", "Feminino"], ["m", "Masculino"]]} /><Campo nome="altura" rotulo="Altura (cm)" inputMode="decimal" defaultValue={num(p.height_cm, 1)} /><Campo nome="atividade" rotulo="Atividade" defaultValue={p.activity} opcoes={Object.entries(ATIVIDADES) as [string, string][]} /><Campo nome="experiencia" rotulo="Experiência" defaultValue={p.experience} opcoes={Object.entries(EXPERIENCIAS) as [string, string][]} /><Campo nome="fuso" rotulo="Fuso horário" defaultValue={p.timezone} opcoes={fusos.map((f) => [f, f.split("/")[1].replace("_", " ")])} dica="Define quando começa o teu dia." />
    <div className="sm:col-span-2"><Enviar>Guardar perfil</Enviar></div></Form></section></>;
}
