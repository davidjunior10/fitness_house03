export type Objetivo = "ganhar_massa" | "perder_gordura" | "manter_peso" | "condicao_geral";
export type Atividade = "sedentario" | "leve" | "moderado" | "alto" | "muito_alto";
export type Perfil = {
  user_id: string; birth_date: string; sex: "f" | "m" | null; height_cm: number; start_weight_kg: number; target_weight_kg: number;
  goal: Objetivo; activity: Atividade; experience: string; timezone: string; phone: string | null;
  kcal_target: number | null; protein_target: number | null; carbs_target: number | null; fat_target: number | null;
  targets_custom: boolean; photo_id: string | null; share_progress: boolean; reminders: boolean; created_at: Date;
};
export const OBJETIVOS: Record<Objetivo, string> = { ganhar_massa: "Ganhar massa muscular", perder_gordura: "Perder gordura", manter_peso: "Manter o peso", condicao_geral: "Condição física geral" };
export const ATIVIDADES: Record<Atividade, string> = { sedentario: "Sedentária: sentado quase todo o dia", leve: "Leve: 1 a 3 treinos por semana", moderado: "Moderada: 3 a 5 treinos por semana", alto: "Alta: 6 a 7 treinos por semana", muito_alto: "Muito alta: trabalho físico e treino diário" };
export const EXPERIENCIAS = { iniciante: "Iniciante", intermedio: "Intermédio", avancado: "Avançado" };
const FATOR: Record<Atividade, number> = { sedentario: 1.2, leve: 1.375, moderado: 1.55, alto: 1.725, muito_alto: 1.9 };

/**
 * Sugestão de metas: Mifflin-St Jeor × fator de atividade, ajustada ao objetivo.
 * Sem sexo indicado usa o ponto médio das duas constantes (+5 e −161).
 * Nunca sugere menos do que o metabolismo em repouso estimado.
 */
export function sugerirMetas(i: { peso: number; altura: number; idade: number; sexo: "f" | "m" | null; atividade: Atividade; objetivo: Objetivo }) {
  const c = i.sexo === "m" ? 5 : i.sexo === "f" ? -161 : -78;
  const repouso = 10 * i.peso + 6.25 * i.altura - 5 * i.idade + c;
  const manutencao = repouso * FATOR[i.atividade];
  const imc = i.peso / (i.altura / 100) ** 2;
  // sem défice para quem já está abaixo do intervalo de referência de IMC
  const ajuste = i.objetivo === "ganhar_massa" ? 1.1 : i.objetivo === "perder_gordura" && imc >= 18.5 ? 0.85 : 1;
  const kcal = Math.max(1200, repouso, manutencao * ajuste);
  // acima de IMC 30 a proteína é calculada sobre o peso a IMC 30, para não inflacionar a meta
  const ref = Math.min(i.peso, 30 * (i.altura / 100) ** 2);
  const proteina = ref * { ganhar_massa: 1.8, perder_gordura: 1.8, manter_peso: 1.4, condicao_geral: 1.4 }[i.objetivo];
  const gordura = (kcal * 0.28) / 9;
  const hidratos = Math.max(0, (kcal - proteina * 4 - gordura * 9) / 4);
  return { repouso: Math.round(repouso), manutencao: Math.round(manutencao), kcal: Math.round(kcal / 10) * 10, proteina: Math.round(proteina), gordura: Math.round(gordura), hidratos: Math.round(hidratos) };
}
/** O peso-alvo tem de fazer sentido para o objetivo. */
export function validarAlvo(objetivo: Objetivo, atual: number, alvo: number, altura: number): string | null {
  const imc = alvo / (altura / 100) ** 2;
  if (objetivo === "ganhar_massa" && alvo <= atual) return "Para ganhar massa, o peso-alvo tem de ser maior do que o atual.";
  if (objetivo === "perder_gordura" && alvo >= atual) return "Para perder gordura, o peso-alvo tem de ser menor do que o atual.";
  if (imc < 18.5 && alvo < atual) return "Este peso-alvo fica abaixo do intervalo de referência para a tua altura. Escolhe um valor mais alto ou fala com um profissional de saúde.";
  if (imc > 45) return "Confirma o peso-alvo: o valor parece demasiado alto para a tua altura.";
  return null;
}
export function progresso(inicial: number, atual: number, alvo: number, objetivo: Objetivo) {
  const variacao = Math.round((atual - inicial) * 10) / 10;
  if (objetivo === "manter_peso" || objetivo === "condicao_geral" || inicial === alvo) return { variacao, pct: null as number | null, falta: Math.round(Math.abs(alvo - atual) * 10) / 10 };
  const pct = Math.round(((atual - inicial) / (alvo - inicial)) * 100);
  return { variacao, pct: Math.max(0, Math.min(100, pct)), falta: pct >= 100 ? 0 : Math.round(Math.abs(alvo - atual) * 10) / 10 };
}
