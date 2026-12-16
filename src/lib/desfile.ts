// Fotografias do desfile da página inicial: [ficheiro, largura, altura, descrição]. Criadas por `node scripts/desfile.mjs`.
import medidas from "./desfile.json";
const M = medidas as Record<string, number[]>;
const f = (n: string, alt: string): [string, number, number, string] => [n, M[n][0], M[n][1], alt];
export const DESFILE: { nome: string; texto: string; fotos: [string, number, number, string][] }[] = [
  { nome: "Musculação", texto: "Barras, halteres, polias e máquinas. Uns ajudam os outros na última repetição.", fotos: [f("m1", "Atleta no supino com ajuda de um parceiro"), f("m2", "Atleta de pé com a barra nas mãos"), f("m3", "Três membros mostram os braços depois do treino"), f("m4", "Membro empurra a prensa de pernas"), f("m5", "Elevações na barra"), f("m6", "Treinador acompanha um exercício com halteres"), f("m7", "Atleta com cinto de treino junto às polias")] },
  { nome: "Aeróbica", texto: "Turmas cheias, com passos e saltos do início ao fim da aula.", fotos: [f("a1", "Turma de aeróbica com os braços no ar"), f("a2", "Membro em movimento na aula de aeróbica"), f("a3", "Membro de braços cruzados durante a aula"), f("a4", "Passo lateral na aula de aeróbica")] },
  { nome: "Funcional", texto: "O corpo inteiro a trabalhar: agachar, puxar, empurrar e saltar.", fotos: [f("f1", "Alongamento lateral na sala de treino funcional"), f("f2", "Treino funcional em frente ao quadro"), f("f3", "Dois membros agacham em conjunto")] },
  { nome: "Boxe e artes marciais", texto: "Técnica, fôlego e respeito, também para os mais novos.", fotos: [f("b1", "Atleta dá um soco no saco de boxe"), f("b2", "Dois alunos de artes marciais treinam a pega"), f("b3", "Atleta de costas no saco de boxe")] },
  { nome: "Fitness House Family", texto: "Gente que está a começar e gente que treina há anos. Desistir nunca.", fotos: [f("g1", "Turma reunida em frente ao quadro"), f("g2", "Quatro amigas abraçadas depois da aula"), f("g3", "Três membros sorriem no ginásio"), f("g4", "Grupo abraçado na sala de aulas"), f("g5", "Turma de aeróbica junta para a fotografia")] },
];
