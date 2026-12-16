// Dados iniciais. Pode correr-se várias vezes: só cria o que falta e nunca altera o que a equipa editou no painel.
import { ligacao } from "./env.mjs"; import pg from "pg";
const c = new pg.Client(ligacao); await c.connect();
const vazia = async (t) => !(await c.query(`select 1 from ${t} limit 1`)).rowCount;
// agrupa o número do cartaz e recusa-o se os dígitos de controlo não baterem certo
const iban = (n) => { if (BigInt(n + "102406") % 97n !== 1n) throw new Error("IBAN inválido: " + n); return ("AO06" + n).match(/.{1,4}/g).join(" "); };
// Tabela de preços, contas e horário: cartaz fornecido pelo ginásio.
const DEF = {
  telefone: "924 391 615", horario_manha: "05h00 às 10h00", horario_tarde: "14h30 às 21h00",
  inscricao_texto: "3.000 Kz", inscricao_kz: "3000",
  familia: "3 ou mais pessoas da mesma casa têm 10% de desconto por pessoa no plano trimestral.",
  banco1_nome: "Banco BAI", banco1_iban: iban("004000001229561210141"), banco1_titular: "V.C. CALEMBE COMERCIAL LIMITADA",
  banco2_nome: "Banco BFA", banco2_iban: iban("000600000403642530270"), banco2_titular: "V.C. CALEMBE LIMITADA",
};
for (const [k, v] of Object.entries(DEF)) await c.query("insert into settings (key, value) values ($1,$2) on conflict do nothing", [k, v]);
if (await vazia("plans")) for (const [i, p] of [
  ["Mensal de musculação", "Acesso à sala de musculação", 8000, 1, null, false, false],
  ["Mensal de aeróbica ou funcional", "Aeróbica, musculação ou funcional", 8000, 1, null, false, false],
  ["Trimestral", "Três meses de treino seguido", 21000, 3, "Poupa 3.000 Kz", true, true],
  ["Semestral", "Seis meses de treino seguido", 40000, 6, "Poupa 8.000 Kz", false, false],
  ["Anual", "Um ano inteiro de treino", 80000, 12, "Dois meses grátis", false, false],
].entries()) await c.query("insert into plans (name, description, price_kz, months, saving, family_discount, featured, sort) values ($1,$2,$3,$4,$5,$6,$7,$8)", [...p, i]);
if (await vazia("services")) for (const [i, s] of [
  ["musculacao", "Musculação", "Pesos livres, máquinas e barras para ganhar força.", "Supinos, prensa, polias, halteres e barras na mesma sala. Trabalhas ao teu ritmo e pedes ajuda à equipa quando precisares de corrigir um movimento.", "supino"],
  ["aerobica", "Aeróbica", "Treino em grupo, com ritmo do início ao fim.", "Passos, step e movimentos contínuos em grupo. Treinas a resistência com a turma a puxar por ti.", "aerobica"],
  ["funcional", "Funcional", "O corpo inteiro a trabalhar em conjunto.", "Agachar, empurrar, puxar e saltar em circuitos. É um treino que junta força, equilíbrio e resistência.", "funcional"],
  ["boxe", "Boxe", "Luvas, saco e muito trabalho de pernas.", "Técnica de golpes, deslocação e trabalho de saco. Cada assalto treina a coordenação e o fôlego.", "boxe"],
  ["artes-marciais", "Artes marciais", "Técnica, respeito e disciplina, também para os mais novos.", "Aprende-se a técnica com calma e repete-se até sair bem. Há turmas com crianças; confirma as idades e os horários na receção.", "artes-marciais"],
].entries()) await c.query("insert into services (slug, name, summary, description, image, sort) values ($1,$2,$3,$4,$5,$6)", [...s, i]);
if (await vazia("faqs")) for (const [i, f] of [
  ["Como posso pagar o plano?", "Por TPA no ginásio ou por transferência bancária. Se escolheres transferência, envias o comprovativo na tua área e a equipa valida."],
  ["Quanto custa a inscrição?", "3.000 Kz, pagos uma vez na primeira adesão."],
  ["Há desconto para famílias?", "Sim. Quando 3 ou mais pessoas da mesma casa aderem ao plano trimestral, cada uma tem 10% de desconto. A equipa confirma na receção."],
  ["Qual é o horário?", "De manhã, das 05h00 às 10h00. À tarde, das 14h30 às 21h00. Confirma os feriados por telefone."],
  ["Onde fica o ginásio?", "Temos duas unidades: no Huambo, no Largo Angola/Cuba, e na Caála, na Centralidade, Quadra 55."],
  ["Como recebo o que compro na loja?", "Escolhes a unidade e levantas lá a encomenda quando te avisarmos que está pronta."],
  ["Quem pode usar a área de membro?", "Maiores de 18 anos, com conta criada neste site. Serve para acompanhar o peso, os desafios e a alimentação."],
  ["Os valores da alimentação são exatos?", "São estimativas. Os nutrientes vêm de uma tabela oficial, mas as quantidades dependem do que registas. Não substituem um nutricionista ou um médico."],
].entries()) await c.query("insert into faqs (question, answer, sort) values ($1,$2,$3)", [...f, i]);
if (await vazia("categories")) for (const [i, n] of [["suplementos", "Suplementos"], ["roupa", "Roupa"], ["equipamento", "Equipamento"], ["acessorios", "Acessórios"]].entries()) await c.query("insert into categories (slug, name, sort) values ($1,$2,$3)", [...n, i]);
if (await vazia("challenges")) for (const d of [
  ["Caminhada de 30 minutos", "Anda a um passo que te deixe falar, mas não cantar.", "Escolhe um percurso seguro. Leva água e calçado confortável.", "30 minutos seguidos a andar.", "atividade", "facil", 30],
  ["Três séries de agachamentos", "Trabalha pernas e glúteos só com o peso do corpo.", "Faz 3 séries de 12 repetições. Descansa 60 segundos entre séries. Mantém os calcanhares no chão.", "36 agachamentos completos.", "forca", "facil", 10],
  ["Flexões até somar 30", "Divide como quiseres até chegar às 30.", "Se for difícil, apoia os joelhos ou usa um banco. Mantém o corpo direito.", "30 flexões no total do dia.", "forca", "medio", 12],
  ["Prancha de 3 minutos", "O abdómen a segurar o corpo todo.", "Soma 3 minutos em blocos de 20 a 60 segundos. Não deixes cair a anca.", "3 minutos somados em prancha.", "forca", "medio", 8],
  ["Corda ou saltos no lugar", "Dez minutos que põem o coração a trabalhar.", "Alterna 40 segundos de saltos com 20 de descanso. Se tiveres dores nos joelhos, marcha no lugar.", "10 blocos completos.", "cardio", "medio", 10],
  ["Subir escadas durante 15 minutos", "Cardio sem máquinas.", "Sobe a um ritmo constante e desce devagar, com a mão perto do corrimão.", "15 minutos a subir e descer.", "cardio", "medio", 15],
  ["Intervalos de corrida", "Curto e intenso.", "Aquece 5 minutos. Faz 8 vezes 30 segundos rápidos e 60 lentos. Termina a andar.", "8 intervalos completos.", "cardio", "dificil", 22],
  ["Garrafa sempre cheia", "Bebe água ao longo do dia, sem esperar pela sede.", "Anda com uma garrafa e enche-a de manhã, ao almoço e à tarde. Se tens indicação médica sobre líquidos, segue-a.", "Garrafa enchida e bebida em três momentos do dia.", "hidratacao", "facil", 5],
  ["Um dia sem refrigerantes", "Troca as bebidas açucaradas por água.", "Se quiseres sabor, junta limão ou hortelã à água.", "Nenhum refrigerante nem sumo com açúcar.", "hidratacao", "facil", 5],
  ["Proteína em três refeições", "Reparte a proteína pelo dia.", "Inclui ovos, peixe, carne, feijão ou leite em três refeições e regista-as no diário.", "Três refeições registadas com uma fonte de proteína.", "nutricao", "medio", 10],
  ["Legumes ao almoço e ao jantar", "Metade do trabalho faz-se no prato.", "Junta couve, quiabo, tomate, cenoura ou outros legumes às duas refeições.", "Legumes nas duas refeições principais.", "nutricao", "facil", 10],
  ["Regista o dia inteiro", "Vê com clareza o que comes.", "Regista todas as refeições no diário, incluindo lanches e bebidas.", "Pelo menos três refeições registadas hoje.", "nutricao", "facil", 10],
  ["Dez minutos de alongamentos", "Solta o que o treino prendeu.", "Alonga pernas, costas, peito e ombros. Mantém cada posição 30 segundos, sem dor.", "10 minutos de alongamentos.", "recuperacao", "facil", 10],
  ["Mobilidade de ancas e ombros", "Movimentos lentos, com amplitude.", "Faz círculos de ombros, rotações do tronco e aberturas de anca, 10 por lado.", "Duas voltas completas.", "recuperacao", "facil", 12],
  ["Sete horas de sono", "É a dormir que o corpo recupera.", "Define a hora de deitar e larga o telemóvel meia hora antes.", "Pelo menos 7 horas na última noite.", "recuperacao", "medio", 5],
  ["Saco de treino pronto", "Tira a desculpa do caminho.", "Prepara hoje a roupa, a toalha e a água para o próximo treino.", "Saco feito antes de dormir.", "habitos", "facil", 10],
  ["Treino na Fitness House", "Hoje o desafio é aparecer.", "Vem ao ginásio, completa o teu treino e regista-o na aplicação.", "Um treino registado hoje.", "atividade", "medio", 60],
  ["Levantar a cada hora", "Passa menos tempo sentado.", "Põe um alarme e anda 3 minutos em cada hora de trabalho, pelo menos seis vezes.", "Seis pausas a andar.", "habitos", "facil", 18],
  ["Treino de corpo inteiro", "Pernas, costas, peito e abdómen no mesmo dia.", "Faz 3 voltas: 12 agachamentos, 10 flexões, 12 remadas com peso e 30 segundos de prancha.", "Três voltas completas.", "forca", "dificil", 30],
].values()) await c.query("insert into challenges (title, description, instructions, criteria, category, difficulty, minutes) values ($1,$2,$3,$4,$5,$6,$7)", d);
await c.end(); console.log("Dados iniciais em dia."); await import("./alimentos.mjs");
