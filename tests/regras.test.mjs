import test from "node:test"; import assert from "node:assert/strict";
import { semanaDe, sequencia, podeConcluir } from "../src/lib/desafios-regras.ts";
import { diaSemana, hojeEm, idade, obrigatorio, segunda, somar, somarMeses, diaValido } from "../src/lib/datas.ts";
import { progresso, sugerirMetas, validarAlvo } from "../src/lib/fitness.ts";
// 2026-12-14 é segunda-feira
const SEG = "2026-12-14", d = (n) => somar(SEG, n), dias = (de, ate, feitos) => Array.from({ length: ate - de + 1 }, (_, i) => ({ day: d(de + i), feito: feitos.includes(de + i) }));
test("segunda a sexta é obrigatório, sábado e domingo não", () => { assert.equal(diaSemana(SEG), 1); assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((n) => obrigatorio(d(n))), [true, true, true, true, true, false, false]); assert.equal(segunda(d(6)), SEG); });
test("fim de semana por fazer nunca é falhado nem baixa a percentagem", () => { const s = semanaDe(dias(0, 6, [0, 1, 2, 3, 4]), d(6), d(-30)); assert.equal(s.pct, 100); assert.equal(s.total, 5); assert.ok(!s.dias.some((x) => x.estado === "falhado")); assert.equal(s.dias[5].estado, "futuro"); });
test("dia útil por fazer conta como falhado só depois de passar", () => { const s = semanaDe(dias(0, 2, [0]), d(2), d(-30)); assert.deepEqual(s.dias.map((x) => x.estado), ["feito", "falhado", "hoje", "futuro", "futuro", "futuro", "futuro"]); assert.equal(s.pct, 20); });
test("quem entra a meio da semana não falha os dias anteriores", () => { const s = semanaDe(dias(2, 3, [2]), d(3), d(2)); assert.equal(s.total, 3); assert.equal(s.dias[0].estado, "futuro"); });
test("quem entra ao fim de semana não tem percentagem", () => assert.equal(semanaDe(dias(5, 5, []), d(5), d(5)).pct, null));
test("a sequência atravessa o fim de semana sem quebrar", () => { assert.equal(sequencia(dias(-3, 0, [-3, 0]), SEG), 2); assert.equal(sequencia(dias(-5, 1, [-5, -3, 0]), d(1)), 2); });
test("hoje por fazer não quebra a sequência; ontem quebra", () => { assert.equal(sequencia(dias(0, 2, [0, 1]), d(2)), 2); assert.equal(sequencia(dias(0, 2, [0]), d(2)), 0); });
test("fim de semana feito não infla a sequência obrigatória", () => assert.equal(sequencia(dias(4, 6, [4, 5, 6]), d(6)), 1));
test("só se conclui hoje ou dias passados desta semana", () => { assert.ok(podeConcluir(d(1), d(3), d(-9))); assert.ok(!podeConcluir(d(4), d(3), d(-9))); assert.ok(!podeConcluir(d(-1), d(3), d(-9))); assert.ok(!podeConcluir(d(0), d(3), d(2))); });
test("o dia segue o fuso do membro", () => { const t = new Date("2026-12-14T23:30:00Z"); assert.equal(hojeEm("Africa/Luanda", t), "2026-12-15"); assert.equal(hojeEm("America/Sao_Paulo", t), "2026-12-14"); assert.equal(hojeEm("Fuso/Falso", t), "2026-12-15"); });
test("meses do plano respeitam o fim do mês", () => { assert.equal(somarMeses("2026-01-31", 1), "2026-02-28"); assert.equal(somarMeses("2026-11-30", 3), "2027-02-28"); assert.ok(!diaValido("2026-02-30")); });
test("idade no dia exato dos 18 anos", () => { assert.equal(idade("2008-12-16", "2026-12-15"), 17); assert.equal(idade("2008-12-16", "2026-12-16"), 18); });
test("metas: Mifflin-St Jeor calculado à mão", () => {
  // 80 kg, 180 cm, 30 anos, homem: 800 + 1125 - 150 + 5 = 1780; × 1,55 = 2759; × 1,1 = 3034,9
  const m = sugerirMetas({ peso: 80, altura: 180, idade: 30, sexo: "m", atividade: "moderado", objetivo: "ganhar_massa" }); assert.equal(m.repouso, 1780); assert.equal(m.manutencao, 2759); assert.equal(m.kcal, 3030); assert.equal(m.proteina, 144);
  // 60 kg, 165 cm, 25 anos, mulher: 600 + 1031,25 - 125 - 161 = 1345,25
  assert.equal(sugerirMetas({ peso: 60, altura: 165, idade: 25, sexo: "f", atividade: "leve", objetivo: "manter_peso" }).repouso, 1345);
});
test("metas nunca descem abaixo do repouso nem criam défice em baixo peso", () => { const m = sugerirMetas({ peso: 60, altura: 165, idade: 25, sexo: "f", atividade: "sedentario", objetivo: "perder_gordura" }); assert.ok(m.kcal >= 1345); const b = sugerirMetas({ peso: 48, altura: 170, idade: 25, sexo: "f", atividade: "leve", objetivo: "perder_gordura" }); assert.ok(Math.abs(b.kcal - b.manutencao) <= 10); });
test("peso-alvo incoerente ou inseguro é recusado", () => { assert.ok(validarAlvo("ganhar_massa", 80, 75, 180)); assert.ok(validarAlvo("perder_gordura", 80, 85, 180)); assert.ok(validarAlvo("perder_gordura", 60, 45, 170)); assert.equal(validarAlvo("perder_gordura", 90, 80, 180), null); });
test("progresso nos dois sentidos e limitado a 0–100", () => { assert.equal(progresso(90, 85, 80, "perder_gordura").pct, 50); assert.equal(progresso(60, 63, 70, "ganhar_massa").pct, 30); assert.equal(progresso(90, 95, 80, "perder_gordura").pct, 0); assert.equal(progresso(90, 78, 80, "perder_gordura").pct, 100); assert.equal(progresso(70, 71, 70, "manter_peso").pct, null); });
