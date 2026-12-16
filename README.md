# Fitness House

Site público, loja e área de membro do ginásio Fitness House (Huambo e Caála), com painel para a equipa.

Next.js 16, React 19, PostgreSQL, Better Auth, Tailwind 4 e GSAP. O dinheiro está em kwanzas inteiros e as datas seguem o fuso de cada membro.

## Correr no computador

Precisa de Node.js 22 ou mais recente. Não precisa de instalar PostgreSQL.

1. `npm install`
2. Copiar `.env.example` para `.env.local` e preencher as obrigatórias.
**Atalho:** depois do passo 2 e de `npm run build`, `npm run local` abre a base de dados e o site em http://localhost:3000. `npm run catalogo` cria a lista inicial da loja, sem preços.

3. `npm run db` e deixar essa janela aberta. É a base de dados local.
4. `npm run db:migrate` e depois `npm run db:seed`.
5. `npm run dev` e abrir http://localhost:3000.

Para entrar no painel, cria uma conta no site e corre `npm run admin -- o-email-da-conta`. O papel `treinador` só vê desafios e participação.

`npm run demo` abre uma versão com dados fictícios em http://localhost:3107, numa base à parte. Precisa de `npm run build` antes.

## Comandos

| Comando | Faz |
|---|---|
| `npm run build` e `npm start` | Versão de produção |
| `npm test` | 45 testes, contra a versão compilada e a base `_teste` |
| `npm run typecheck` | Verifica os tipos |
| `npm run db:seed` | Planos, modalidades, perguntas, desafios e alimentos. Pode repetir-se |
| `npm run alimentos -- --baixar` | Completa a tabela USDA. Precisa de `FDC_API_KEY` |

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `src/app/(site)` | Páginas públicas, loja e checkout |
| `src/app/app` | Área de membro |
| `src/app/admin` | Painel da equipa |
| `src/acoes` | Tudo o que altera dados, com validação e verificação de papel |
| `src/lib` | Regras: desafios, metas, nutrição, sessão, pagamentos |
| `db` | Esquema, em SQL |
| `docs` | [Integrações](docs/INTEGRACOES.md), [publicar](docs/PUBLICAR.md), [segurança](docs/SEGURANCA.md), [testes](docs/TESTES.md) |

Se a build falhar com `EPERM` em `.next`, é o OneDrive a sincronizar a pasta. Repete o comando, ou move o projeto para fora do OneDrive.
