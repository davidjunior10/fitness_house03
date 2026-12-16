# Design
**Ideia:** a barra. Cada dia obrigatório cumprido põe um disco; cinco discos são uma semana. Aparece no vídeo, na página inicial e na área de membro.
**Cor:** vermelho `#d50f18`, preto borracha, cinza parede e prata, tirados das paredes e das máquinas do ginásio. Os valores estão em `src/app/globals.css`. Vermelho é ação ou progresso, nunca enfeite.
**Letra:** Archivo variável. Títulos a 112 % de largura e peso 740, no máximo 3,9 rem na entrada e 2,65 rem nas secções, com uma palavra ou frase a vermelho. Texto a 1,06 rem e no máximo 46 caracteres por linha nas secções.
**Estrutura da página inicial:** segue o modelo indicado pelo ginásio: vídeo em ecrã inteiro com texto por cima, faixa de factos, modalidades, fotografia ao lado das vantagens, desafios, planos, loja, desfile de fotografias e fecho.
**Botões:** em cápsula, com seta nas ações principais. Botões só com ícone são redondos.
**Público:** escuro e cinematográfico. **Membro e painel:** claro e calmo, uma tarefa por cartão.
**Evitar:** texto por cima dos títulos, gradientes em texto, vidro decorativo, emojis como ícones.
**Mínimos:** contraste 4,5:1, alvos de 40 px ou mais, foco visível, movimento reduzido respeitado, tabela ao lado de cada gráfico.

## Ecrãs
| Formato | O que muda |
|---|---|
| Até 767 px | Menu em ecrã inteiro, filtros numa folha que sobe do fundo, galeria que desliza, barra de compra presa ao fundo, tabelas em cartões |
| Telemóvel deitado (`baixo:`) | Cabeçalho baixo, texto mais curto sobre o vídeo, produto em duas colunas |
| 768 a 1023 px | Navegação completa no cabeçalho, duas colunas em quase todas as páginas, barra lateral de ícones na área de membro |
| 1024 px ou mais | Filtros fixos ao lado do catálogo, menu lateral completo na área de membro e no painel |
| 1800 e 2400 px | Tudo cresce em proporção (112,5 % e 137,5 %) |

- Botões e ligações isoladas têm 44 px de altura ao toque. Os efeitos de rato só existem em aparelhos com rato.
- Em ecrãs táteis e aparelhos modestos não há paralaxe e as entradas são mais curtas. Com movimento reduzido não há animação.
- **Vídeo da entrada:** ao alto usa o original. Deitado usa `largo.mp4`, o mesmo vídeo com o fundo prolongado à esquerda (`scripts/video-largo.sh`).
- **Desfile:** as fotografias escolhem-se em `scripts/desfile.mjs` e os textos em `src/lib/desfile.ts`. Com movimento reduzido é uma fila normal.
- **Rato:** as imagens com a classe `viva` deslocam-se um pouco e recebem uma luz vermelha sob o ponteiro.
- Fotografias novas em `public/img`: corre `node scripts/imagens.mjs` para criar os tamanhos pequenos. As da loja são reduzidas pelo servidor.
