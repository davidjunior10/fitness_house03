import { redirect } from "next/navigation";
import { Campo, Caixa, Enviar, Form } from "@/components/Form";
import { Ficheiro } from "@/components/Ficheiro";
import { Fuso } from "@/components/Cliente";
import { comecar } from "@/acoes/membro";
import { ATIVIDADES, EXPERIENCIAS, OBJETIVOS } from "@/lib/fitness";
import { exigirLogin, perfilDe } from "@/lib/sessao";
export const metadata = { title: "Começar" };
const op = (o: Record<string, string>, v: string) => [["", v], ...Object.entries(o)] as [string, string][];
export default async function Comecar() {
  const u = await exigirLogin("/comecar"); if (await perfilDe(u.id)) redirect("/app");
  return (
    <div className="faixa max-w-4xl py-12 lg:py-16"><h1 className="titulo text-[clamp(2rem,4.5vw,3.4rem)]">O teu ponto de partida</h1><p className="mt-3 max-w-[60ch] text-lg">Com estes dados calculamos as tuas metas e medimos o progresso. Podes mudá-los quando quiseres.</p>
      <Form acao={comecar} className="mt-9 grid gap-9"><Fuso />
        <fieldset className="grid gap-5 sm:grid-cols-2"><legend className="mb-4 text-2xl font-extrabold">Sobre ti</legend>
          <Campo nome="nascimento" rotulo="Data de nascimento" type="date" autoComplete="bday" dica="A área de treino é para maiores de 18 anos." />
          <Campo nome="sexo" rotulo="Sexo (opcional)" opcoes={[["", "Prefiro não indicar"], ["f", "Feminino"], ["m", "Masculino"]]} dica="Só entra na fórmula das calorias." />
          <Campo nome="altura" rotulo="Altura (cm)" inputMode="decimal" placeholder="172" /><Campo nome="peso" rotulo="Peso atual (kg)" inputMode="decimal" placeholder="70,5" />
          <Campo nome="telefone" rotulo="Telefone (opcional)" type="tel" autoComplete="tel" /><Ficheiro nome="foto" rotulo="Fotografia de perfil (opcional)" /></fieldset>
        <fieldset className="grid gap-5 sm:grid-cols-2"><legend className="mb-4 text-2xl font-extrabold">O teu objetivo</legend>
          <Campo nome="objetivo" rotulo="Objetivo" opcoes={op(OBJETIVOS, "Escolhe o objetivo")} /><Campo nome="alvo" rotulo="Peso que queres atingir (kg)" inputMode="decimal" dica="Opcional se queres manter o peso ou a condição física." />
          <Campo nome="atividade" rotulo="Atividade no dia a dia" opcoes={op(ATIVIDADES, "Escolhe o nível")} /><Campo nome="experiencia" rotulo="Experiência de treino" opcoes={op(EXPERIENCIAS, "Escolhe a experiência")} /></fieldset>
        <details className="border-y border-linha"><summary className="flex min-h-14 items-center text-lg font-bold">Medidas corporais (opcional)</summary><div className="grid gap-4 pb-5 sm:grid-cols-5">{[["cintura", "Cintura"], ["anca", "Anca"], ["peito", "Peito"], ["braco", "Braço"], ["coxa", "Coxa"]].map(([n, r]) => <Campo key={n} nome={n} rotulo={`${r} (cm)`} inputMode="decimal" />)}</div></details>
        <div><Caixa nome="consentimento">Autorizo a Fitness House a guardar estes dados sobre o meu corpo e o meu treino, só para me mostrar o meu progresso. Posso descarregá-los ou apagá-los nas Definições.</Caixa><p className="dica mt-2 max-w-[70ch]">As metas são estimativas para adultos saudáveis. Se estás grávida, tens uma doença ou tomas medicação, fala com um profissional de saúde antes de começar.</p></div>
        <div><Enviar>Criar o meu plano</Enviar></div></Form></div>
  );
}
