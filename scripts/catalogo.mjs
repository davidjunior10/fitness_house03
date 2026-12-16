// Catálogo inicial da loja:  node scripts/catalogo.mjs
// São tipos de produto, sem marcas nem preços: o ginásio define-os no painel. As imagens são ilustrações, a trocar por fotografias.
// Pode correr-se várias vezes: só cria o que falta e nunca altera o que a equipa já editou.
import { ligacao } from "./env.mjs"; import pg from "pg"; import sharp from "sharp";
const V = "#d50f18", P = "#1d2024", C = "#8c95a2", B = "#f1f3f5";
const cor = { [V]: ["#8f0810", "#e62a32", "#a50a12"], [P]: ["#0c0d0f", "#3a3f47", "#131518"], [C]: ["#6a727e", "#c3c9d1", "#7b838f"], [B]: ["#c9ced5", "#ffffff", "#d4d9df"] };
const g = (c) => `url(#g${c.slice(1)})`, gv = (c) => `url(#v${c.slice(1)})`;
const defs = Object.entries(cor).map(([k, [a, b, c]]) => `<linearGradient id="g${k.slice(1)}"><stop offset="0" stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><linearGradient id="v${k.slice(1)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>`).join("");
const R = (x, y, w, h, r, f, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const E = (x, y, a, b, f, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
const D = (d, f, e = "") => `<path d="${d}" fill="${f}" ${e}/>`;
const L = (d, c, w, e = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const T = (x, y, s, t, c = "#fff", e = "") => `<text x="${x}" y="${y}" font-family="Arial" font-weight="bold" font-size="${s}" fill="${c}" text-anchor="middle" ${e}>${t}</text>`;
const sombra = (w = 300, y = 830) => `<ellipse cx="500" cy="${y}" rx="${w}" ry="26" fill="#000" opacity=".22" filter="url(#f)"/>`;
// embalagens
const pote = (l, a, t, w, h, sub = "") => { const x = 500 - w / 2, y = 830 - h, s = Math.min(86, (w - 40) / (t.length * 0.68)); return sombra(w * .6) + R(x, y + 70, w, h - 70, 34, g(l)) + R(x + 26, y, w - 52, 84, 18, g(a)) + Array.from({ length: Math.floor((w - 90) / 22) }, (_, i) => R(x + 48 + i * 22, y + 14, 5, 56, 2, "#000", 'opacity=".18"')).join("") + R(x, y + h * .34, w, h * .44, 0, g(a)) + T(500, y + h * .34 + h * .22 + s * .16, s, t, a === B ? P : "#fff") + (sub ? T(500, y + h * .34 + h * .22 + s * .16 + 44, 28, sub, a === B ? "#515863" : "#fff", 'opacity=".9"') : "") + R(x + w * .12, y + 90, w * .05, h - 120, 10, "#fff", 'opacity=".13"'); };
const saco = (l, a, t, sub) => sombra(250) + D("M290 250 Q500 225 710 250 L740 800 Q500 845 260 800Z", g(l)) + D("M290 250 Q500 225 710 250 L713 305 Q500 280 287 305Z", g(a)) + D("M276 480 Q500 460 724 480 L733 660 Q500 685 267 660Z", g(a)) + T(500, 590, t.length > 9 ? 47 : 76, t) + T(500, 636, 28, sub, "#fff", 'opacity=".9"');
const garrafa = (c, t) => sombra(150) + R(430, 190, 140, 70, 18, g(t)) + R(460, 140, 80, 66, 16, g(t)) + D("M405 270 h190 q45 60 45 130 v370 q0 60 -60 60 h-160 q-60 0 -60 -60 v-370 q0 -70 45 -130Z", g(c)) + R(360, 480, 280, 150, 0, g(t)) + R(392, 300, 18, 480, 9, "#fff", 'opacity=".2"');
const shaker = () => sombra(170) + D("M345 330 h310 l-38 470 q-4 30 -34 30 h-166 q-30 0 -34 -30Z", g(C), 'opacity=".9"') + D("M358 490 h284 l-25 310 q-4 30 -34 30 h-166 q-30 0 -34 -30Z", g(B)) + R(330, 250, 340, 92, 22, g(V)) + R(520, 180, 120, 84, 20, g(P)) + L("M380 250 q-10 -90 90 -84", P, 20) + [400, 460, 520, 580, 640, 700].map((y) => R(590, y, 34, 6, 3, P, 'opacity=".5"')).join("");
// pesos
const halter = (y, s = 1) => `<g transform="translate(500 ${y}) scale(${s})">` + R(-150, -22, 300, 44, 12, gv(C)) + [-1, 1].map((k) => R(k > 0 ? 130 : -290, -110, 160, 220, 34, gv(P)) + R(k > 0 ? 150 : -270, -110, 14, 220, 0, V) + R(k > 0 ? 256 : -270, -110, 14, 220, 0, V)).join("") + "</g>";
const anilha = (x, y, r, c = P) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${gv(c)}"/><circle cx="${x}" cy="${y}" r="${r * .86}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="6"/><circle cx="${x}" cy="${y}" r="${r * .36}" fill="${gv(C)}"/><circle cx="${x}" cy="${y}" r="${r * .13}" fill="#fff"/>`;
const kettle = () => sombra(230) + L("M395 420 Q360 190 500 190 Q640 190 605 420", P, 62) + `<circle cx="500" cy="610" r="215" fill="${gv(P)}"/>` + R(390, 795, 220, 35, 12, P) + `<circle cx="500" cy="610" r="104" fill="${gv(V)}"/>` + T(500, 634, 66, "KG") + E(420, 490, 50, 26, "#fff", 'opacity=".16" transform="rotate(-35 420 490)"');
const luva = (x, e, boxe) => `<g transform="translate(${x} 0) scale(${e} 1)">` + (boxe ? D("M-120 330 Q-120 200 10 200 Q150 200 150 350 L140 560 Q135 610 80 610 H-70 Q-120 600 -125 540Z", gv(V)) + D("M-120 400 Q-190 380 -185 470 Q-178 560 -90 560 Q-50 550 -60 490Z", gv(V)) + R(-96, 600, 200, 170, 24, gv(P)) + R(-96, 650, 200, 46, 0, "#fff", 'opacity=".9"') + L("M-60 350 Q10 320 90 345", "#fff", 8, 'opacity=".25"')
  : [[-92, 300, 150], [-32, 250, 190], [28, 262, 180], [86, 310, 150]].map(([a, b, h]) => R(a, b, 52, h, 24, gv(P))).join("") + D("M-98 400 H144 V640 Q140 690 90 690 H-50 Q-98 690 -98 640Z", gv(P)) + D("M-98 520 Q-180 440 -192 500 Q-190 580 -98 640Z", gv(P)) + R(-60, 440, 160, 110, 30, gv(V)) + R(-106, 690, 258, 90, 20, gv(V)) + R(-106, 722, 130, 30, 8, "#fff", 'opacity=".85"')) + "</g>";
// roupa
const camisola = (c, d, regata) => sombra(240, 850) + D(regata ? "M370 190 Q390 330 330 400 V820 Q500 845 670 820 V400 Q610 330 630 190 L580 180 Q570 310 500 315 Q430 310 420 180Z" : "M385 190 L250 250 L170 430 L290 480 L320 420 V820 Q500 845 680 820 V420 L710 480 L830 430 L750 250 L615 190 Q570 262 500 262 Q430 262 385 190Z", gv(c)) + (regata ? "" : L("M385 190 Q430 268 500 268 Q570 268 615 190", d, 14)) + L("M350 780 Q500 800 650 780", "#000", 5, 'opacity=".2"');
const calcoes = () => sombra(250, 800) + D("M300 260 H700 L770 740 Q660 775 545 750 L500 480 L455 750 Q340 775 230 740Z", gv(P)) + R(300, 240, 400, 60, 14, gv(V)) + L("M480 290 v90 M520 290 v80", "#fff", 8) + D("M300 320 L262 745 L232 738 L292 300Z", V) + D("M700 320 L738 745 L768 738 L708 300Z", V);
const leggings = () => sombra(190, 870) + D("M360 170 H640 L668 480 L620 860 H535 L500 420 L465 860 H380 L332 480Z", gv(P)) + R(356, 160, 288, 74, 16, gv(V)) + L("M352 300 L350 480 L392 850 M648 300 L650 480 L608 850", V, 10);
const mochila = () => sombra(340, 770) + L("M330 400 Q350 210 500 210 Q650 210 670 400", P, 28) + D("M180 420 Q190 370 250 370 H750 Q810 370 820 420 L850 690 Q850 760 780 760 H220 Q150 760 150 690Z", gv(P)) + R(330, 370, 30, 390, 0, V) + R(640, 370, 30, 390, 0, V) + R(390, 500, 220, 150, 16, "#fff", 'opacity=".08"') + L("M240 420 H760", C, 9);
const toalha = () => sombra(250) + R(270, 260, 460, 560, 26, gv(B)) + R(270, 620, 460, 34, 0, V) + R(270, 676, 460, 14, 0, V) + R(270, 250, 460, 60, 28, g(B)) + [350, 430, 510, 590].map((y) => L(`M300 ${y} H700`, "#b9c0c9", 3, 'opacity=".6"')).join("");
// acessórios
const cinto = () => sombra(330, 720) + L("M190 560 Q170 380 500 370 Q830 380 810 560", "#0c0d0f", 120) + D("M130 500 Q500 700 870 500 V650 Q500 860 130 650Z", gv(V)) + D("M130 520 Q500 720 870 520 M130 630 Q500 835 870 630", "none", 'stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-dasharray="14 10"') + R(430, 625, 140, 155, 14, gv(C)) + R(460, 655, 80, 95, 8, V) + R(492, 640, 16, 125, 5, "#fff");
const fitas = () => sombra(260) + [340, 660].map((x) => L(`M${x} 250 V760`, P, 70) + R(x - 35, 420, 70, 18, 0, V) + `<circle cx="${x}" cy="300" r="74" fill="none" stroke="${P}" stroke-width="44"/>` + R(x - 44, 560, 88, 110, 12, gv(V))).join("");
const corda = () => sombra(300) + L("M300 700 Q170 250 500 240 Q830 250 700 700", P, 14) + L("M300 640 Q260 330 500 320 Q740 330 700 640", P, 14, 'opacity=".75"') + [300, 700].map((x) => R(x - 30, 600, 60, 220, 28, gv(V)) + R(x - 30, 660, 60, 20, 0, "#fff", 'opacity=".6"')).join("");
const tapete = () => sombra(330, 800) + D("M330 640 L840 560 L900 780 L360 830Z", gv(V)) + R(160, 480, 620, 170, 85, gv(V)) + `<circle cx="245" cy="565" r="85" fill="${P}"/>` + [66, 48, 30, 12].map((r) => `<circle cx="245" cy="565" r="${r}" fill="none" stroke="${V}" stroke-width="8"/>`).join("") + R(420, 480, 34, 170, 0, P) + R(640, 480, 34, 170, 0, P);
const elasticos = () => sombra(270, 800) + [[V, 34], [P, 50], [C, 68]].map(([c, w], i) => `<rect x="${250 + i * 60}" y="${220 + i * 50}" width="${360}" height="${500}" rx="180" fill="none" stroke="${c}" stroke-width="${w}"/>`).join("");
const bola = () => sombra(250, 850) + `<circle cx="500" cy="540" r="300" fill="${gv(V)}"/>` + [-180, -90, 0, 90, 180].map((y) => { const r = Math.sqrt(300 ** 2 - y ** 2); return L(`M${500 - r} ${540 + y} Q500 ${540 + y + 60} ${500 + r} ${540 + y}`, "#000", 5, 'opacity=".2"'); }).join("") + E(400, 390, 70, 40, "#fff", 'opacity=".25" transform="rotate(-35 400 390)"');
const roda = () => sombra(250) + R(160, 515, 680, 50, 24, gv(C)) + R(130, 495, 190, 90, 40, gv(V)) + R(680, 495, 190, 90, 40, gv(V)) + anilha(500, 540, 230) + `<circle cx="500" cy="540" r="196" fill="none" stroke="${V}" stroke-width="16"/>`;
const rolo = () => sombra(340, 760) + R(160, 420, 680, 320, 150, gv(P)) + [280, 400, 520, 640].map((x) => [470, 570, 660].map((y) => R(x, y, 78, 52, 16, "#000", 'opacity=".35"')).join("")).join("") + E(250, 580, 92, 158, V) + E(250, 580, 58, 108, P);
const caneleira = () => sombra(330, 780) + [300, 560].map((y, i) => R(190 + i * 40, y, 580, 170, 40, gv(i ? V : P)) + [0, 1, 2, 3].map((k) => R(230 + i * 40 + k * 120, y + 24, 98, 122, 18, "#fff", 'opacity=".1"')).join("") + R(700 + i * 40, y + 40, 110, 90, 14, gv(C))).join("");
const banco = () => sombra(360, 830) + L("M300 610 L230 815 M300 610 L390 815 M690 610 L650 815 M690 610 L780 815", P, 34) + R(200, 800, 220, 28, 12, P) + R(620, 800, 190, 28, 12, P) + `<g transform="rotate(-38 420 540)">${R(400, 500, 440, 84, 30, gv(V))}</g>` + R(170, 540, 300, 84, 30, gv(V)) + R(180, 610, 560, 30, 8, gv(C));
const barra = () => sombra(400, 790) + R(60, 520, 880, 26, 12, gv(C)) + [190, 235].map((x) => R(x, 320, 38, 426, 14, gv(x > 200 ? P : V))).join("") + [765, 720].map((x) => R(x, 320, 38, 426, 14, gv(x < 740 ? P : V))).join("") + R(285, 505, 22, 56, 6, gv(C)) + R(690, 505, 22, 56, 6, gv(C));
const ligaduras = () => sombra(290, 780) + [[360, V], [640, P]].map(([x, c]) => `<circle cx="${x}" cy="560" r="170" fill="${gv(c)}"/>` + [140, 110, 80, 50, 22].map((r) => `<circle cx="${x}" cy="560" r="${r}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5"/>`).join("")).join("") + D("M500 690 Q640 760 800 730 L812 786 Q640 820 480 730Z", gv(P));
const step = () => sombra(380, 760) + D("M190 470 H810 L880 590 H120Z", gv(V)) + R(120, 590, 760, 60, 14, gv(P)) + R(170, 650, 150, 90, 12, gv(P)) + R(680, 650, 150, 90, 12, gv(P)) + [260, 400, 540, 680].map((x) => L(`M${x} 500 l-14 60`, "#000", 10, 'opacity=".25"')).join("");
const barraP = () => sombra(330, 700) + [[-9, 420, P, V, "PROTEÍNA"], [7, 560, V, P, "CACAU"]].map(([a, y, c, d, t]) => `<g transform="rotate(${a} 500 ${y})">` + D(`M170 ${y - 70} l24 14 l-24 14 l24 14 l-24 14 l24 14 l-24 14 l24 14 l-24 14 l24 14 l-24 14 H830 l-24 -14 l24 -14 l-24 -14 l24 -14 l-24 -14 l24 -14 l-24 -14 l24 -14 l-24 -14 l24 -14Z`, gv(c)) + R(270, y - 70, 460, 140, 0, gv(d)) + T(500, y + 22, 62, t) + "</g>").join("");

const aviso = "Lê sempre o rótulo. Se estás grávida, tomas medicação ou tens algum problema de saúde, fala primeiro com um médico.";
const LISTA = [
  ["suplementos", "Proteína whey", `Proteína de soro de leite em pó, para juntar a água ou leite. Ajuda a completar a proteína do dia. Contém leite. ${aviso}`, pote(P, V, "WHEY", 420, 600, "PROTEÍNA DE SORO"), 1],
  ["suplementos", "Proteína vegetal", `Proteína em pó de origem vegetal, para quem não consome leite. Mistura-se com água ou bebida vegetal. ${aviso}`, pote(B, P, "VEGETAL", 420, 600, "PROTEÍNA EM PÓ")],
  ["suplementos", "Hipercalórico", `Pó com hidratos de carbono e proteína, para quem precisa de comer mais e tem pouco apetite. ${aviso}`, saco(P, V, "HIPERCALÓRICO", "MASSA MUSCULAR")],
  ["suplementos", "Creatina mono-hidratada", `Creatina em pó, sem sabor, para misturar com água. Usa-se em treinos de força e de esforço curto. ${aviso}`, pote(B, V, "CREATINA", 360, 440, "MONO-HIDRATADA"), 1],
  ["suplementos", "BCAA", `Aminoácidos de cadeia ramificada em pó, para beber antes, durante ou depois do treino. ${aviso}`, pote(P, C, "BCAA", 350, 460, "AMINOÁCIDOS")],
  ["suplementos", "Pré-treino", `Bebida em pó para antes do treino. Costuma ter cafeína: evita ao fim do dia e não juntes a outras fontes. ${aviso}`, pote(V, P, "PRÉ-TREINO", 360, 440, "COM CAFEÍNA")],
  ["suplementos", "Barras de proteína", "Barra para levar no saco e comer depois do treino ou entre refeições. Confirma os alergénios no rótulo.", barraP()],
  ["roupa", "T-shirt de treino", "Camisola leve de manga curta, para treinar com liberdade de movimentos. Pergunta pelos tamanhos na receção.", camisola(P, V)],
  ["roupa", "T-shirt vermelha", "Camisola de manga curta para o treino e para o dia a dia. Pergunta pelos tamanhos na receção.", camisola(V, "#ffffff"), 1],
  ["roupa", "Camisola sem mangas", "Regata larga nos ombros, boa para treinos de força. Pergunta pelos tamanhos na receção.", camisola(P, V, true)],
  ["roupa", "Calções de treino", "Calções leves com cordão na cintura. Pergunta pelos tamanhos na receção.", calcoes()],
  ["roupa", "Leggings", "Leggings de cintura subida para musculação, aeróbica e funcional. Pergunta pelos tamanhos na receção.", leggings()],
  ["equipamento", "Par de halteres", "Dois halteres para treinar em casa. Diz à equipa o peso que procuras.", sombra(330) + halter(360, .92) + halter(680, .98), 1],
  ["equipamento", "Kettlebell", "Peso com pega para balanços, agachamentos e remadas. Diz à equipa o peso que procuras.", kettle()],
  ["equipamento", "Anilhas", "Discos para carregar barras. Confirma o diâmetro do furo da tua barra antes de escolher.", sombra(330) + anilha(380, 560, 270) + anilha(660, 620, 210, V)],
  ["equipamento", "Barra com discos", "Conjunto de barra e discos para agachamento, supino e peso morto em casa.", barra()],
  ["equipamento", "Banco ajustável", "Banco com encosto regulável para supino, remada e ombros.", banco()],
  ["equipamento", "Step de aeróbica", "Plataforma para aulas de step e treinos de cardio em casa.", step()],
  ["equipamento", "Tapete de treino", "Tapete enrolável para abdominais, alongamentos e treino no chão.", tapete()],
  ["equipamento", "Bola de pilates", "Bola insuflável para equilíbrio, abdominais e mobilidade. Escolhe o tamanho pela tua altura.", bola()],
  ["equipamento", "Roda abdominal", "Roda com duas pegas para treinar o abdómen. Começa de joelhos.", roda()],
  ["equipamento", "Rolo de massagem", "Rolo texturado para soltar os músculos antes ou depois do treino.", rolo()],
  ["equipamento", "Caneleiras com peso", "Par de pesos de velcro para tornozelos, usado em exercícios de pernas e glúteos.", caneleira()],
  ["acessorios", "Luvas de treino", "Luvas sem dedos para proteger as mãos nas barras e nos halteres. Pergunta pelos tamanhos na receção.", sombra(330) + luva(300, 1) + luva(700, -1)],
  ["acessorios", "Luvas de boxe", "Par de luvas para saco e treino a dois. A equipa ajuda-te a escolher o peso certo.", sombra(330) + luva(310, 1, true) + luva(690, -1, true)],
  ["acessorios", "Ligaduras de boxe", "Par de ligaduras para proteger os punhos e os dedos por baixo das luvas.", ligaduras()],
  ["acessorios", "Cinto de musculação", "Cinto para dar apoio ao tronco em agachamentos e levantamentos pesados. Pergunta pelos tamanhos na receção.", cinto()],
  ["acessorios", "Fitas de pulso", "Fitas que prendem a mão à barra quando a pega falha antes das costas.", fitas()],
  ["acessorios", "Corda de saltar", "Corda com pegas para aquecer ou fazer cardio em pouco espaço.", corda()],
  ["acessorios", "Bandas elásticas", "Três bandas com resistências diferentes para aquecer, alongar e treinar em casa.", elasticos()],
  ["acessorios", "Shaker", "Copo com tampa para misturar proteína e outros pós sem grumos.", shaker()],
  ["acessorios", "Garrafa de água", "Garrafa reutilizável para teres água à mão durante todo o treino.", garrafa(P, V)],
  ["acessorios", "Toalha de treino", "Toalha para pôr no banco e limpar o suor. Na sala, usa sempre a tua.", toalha()],
  ["acessorios", "Saco de desporto", "Saco com espaço para a roupa, os ténis e a garrafa.", mochila()],
];
const desenho = (d) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><defs>${defs}<filter id="f" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="14"/></filter></defs><rect width="1000" height="1000" fill="#fff"/>${d}</svg>`)).webp({ quality: 84 }).toBuffer();
const slug = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
if (process.argv[2] === "--ver") { // folha de contacto, para rever os desenhos sem tocar na base de dados
  const t = 250, c = await Promise.all(LISTA.map(async (p, i) => ({ input: await sharp(await desenho(p[3])).resize(t).toBuffer(), left: (i % 9) * t, top: Math.floor(i / 9) * t })));
  await sharp({ create: { width: 9 * t, height: Math.ceil(LISTA.length / 9) * t, channels: 3, background: "#fff" } }).composite(c).jpeg().toFile(process.argv[3]); process.exit(0);
}
const c = new pg.Client(ligacao); await c.connect(); let n = 0;
// numa publicação só corre da primeira vez: um produto que a equipa apagou não volta a aparecer
if (process.argv.includes("--uma-vez") && (await c.query("select 1 from settings where key='catalogo_criado' union all select 1 from products limit 1")).rowCount) { await c.end(); console.log("Catálogo já criado."); process.exit(0); }
for (const [cat, nome, desc, svg, dest] of [...LISTA].reverse()) {
  const b = await desenho(svg);
  await c.query("begin");
  const r = await c.query("insert into products (slug, name, description, price_kz, stock, category_id, active, featured) values ($1,$2,$3,null,0,(select id from categories where slug=$4),true,$5) on conflict (slug) do nothing returning id", [slug(nome), nome, `${desc}\n\nImagem ilustrativa.`, cat, Boolean(dest)]);
  if (r.rowCount) { const m = await c.query("insert into media (kind, mime, bytes) values ('produto','image/webp',$1) returning id", [b]); await c.query("insert into product_images (product_id, media_id, sort) values ($1,$2,0)", [r.rows[0].id, m.rows[0].id]); n++; }
  await c.query("commit");
}
await c.query("insert into settings (key, value) values ('catalogo_criado','sim') on conflict do nothing");
await c.end(); console.log(`Catálogo em dia: ${n} produtos novos, ${LISTA.length - n} já existiam.`);
