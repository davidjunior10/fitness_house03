# Relatório de testes

16 de dezembro de 2026, Windows 11, versão de produção. `npm test`: **46 passaram, 0 falharam**.

## Automáticos
- **16 de regras:** dias obrigatórios e opcionais, percentagem, sequência, fusos horários, fim de mês, idade, metas calculadas à mão, peso-alvo e progresso.
- **30 de fluxos:** registo, entrada, perfil, peso, medidas, treinos, metas, desafios, agendamento, nutrição, correções, scanner, carrinho, encomendas, pagamentos, adesões, painel, privacidade e limites.

## No browser (Microsoft Edge)
- 42 páginas em 1360 px e 375 px: sem deslocamento lateral, sem erros de consola, com rótulos em todos os campos.
- **Responsivo:** 38 páginas em 15 ecrãs, de 320×568 a 2560×1440, ao alto e deitados. Sem deslocamento lateral, sem texto cortado e com pelo menos 40 px de altura em botões e ligações isoladas.
- **Percurso de compra com toque** em telemóvel ao alto, telemóvel deitado e tablet, e com rato no computador: menu, filtros, galeria, quantidade, carrinho, entrada, checkout com e sem erros, encomenda e cancelamento.
- Entrada do site em 14 formatos: o título, os botões e a barra de progresso não se tapam.
- Vídeo do scroll em 1440, 820 e 390 px, para baixo e para cima. O instante do vídeo acompanhou a posição. Enquanto o vídeo ainda carrega, ou logo a seguir a um salto grande, chega ao sítio um pouco depois.
- O título e os botões da entrada aparecem com movimento reduzido e sem JavaScript. O movimento reduzido mostra a imagem final. Sem o ficheiro de vídeo, a página funciona com a imagem inicial.
- Percurso completo em telemóvel: criar conta, perfil, desafio, câmara da frente e de trás, repetir, analisar, corrigir e guardar.
- Câmara recusada: mensagem clara e alternativa.
- Telemóvel com rede de 1,6 Mbit/s e processador 4 vezes mais lento: o título aparece entre 3,0 e 4,2 s, em quatro medições. Metade desse tempo foi o servidor a responder neste computador, por isso deve repetir-se a medição no alojamento definitivo. O objetivo é ficar abaixo de 2,5 s.

- **Depois do novo desenho:** entrada em vídeo em 14 formatos, 12 páginas em 15 ecrãs, percurso de compra em 4 formatos, efeito do rato, setas e textos do desfile. As outras páginas usam os mesmos componentes e não foram repetidas.

## Não testado
- iPhone, Safari e Firefox.
- Câmara de um telemóvel real. Foi usada uma simulada.
- Fotografias reais no scanner, ProxyPay real e envio de email.
- Muitos utilizadores em simultâneo e o alojamento definitivo.
- Leitor de ecrã, com uma pessoa que o use.
