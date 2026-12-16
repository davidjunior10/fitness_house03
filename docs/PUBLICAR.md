# Publicar na Vercel

Cada envio para o ramo `main` do GitHub publica o site.

## Sem base de dados: modo vitrine
Se faltar `DATABASE_URL` ou `BETTER_AUTH_SECRET`, o site mostra as páginas públicas com `src/lib/vitrine.json`. Contas, encomendas, mensagens e painel ficam desligados e dizem-no. O conteúdo refaz-se com `node scripts/vitrine.mjs`, a partir da base local.

## Ligar tudo
1. **Base de dados.** No projeto da Vercel, abre Storage, cria uma base Neon (Postgres) na região de Frankfurt e liga-a ao projeto, só ao ambiente Production. A Vercel preenche `DATABASE_URL` e `DATABASE_URL_UNPOOLED`. Confirma o plano e o preço antes de aceitar.
2. **Segredos.** Em Settings, Environment Variables, cria `BETTER_AUTH_SECRET` e `CRON_SECRET`, cada um com um valor diferente gerado por `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Não uses os do computador. Com domínio próprio, junta `BETTER_AUTH_URL` com o endereço final.
3. **Publicar de novo.** Em Deployments, escolhe Redeploy. Antes de compilar, `scripts/preparar.mjs` cria as tabelas, os dados iniciais e o catálogo. Pode repetir-se: não altera o que a equipa editou.
4. **Região.** Em Settings, Functions, escolhe a região da base (Frankfurt, fra1). Longe dela, cada página demora mais.
5. **Primeira conta de administração.** Regista-te no site publicado. Depois corre `npm run admin -- o-teu-email` com a ligação de produção num `.env.local` temporário, e repõe a ligação local a seguir.

A tarefa diária de `vercel.json` corre às 04h00 UTC, 05h00 em Angola, e precisa de `CRON_SECRET`.
Com Supabase em vez de Neon, usa o *Transaction pooler* em `DATABASE_URL`, o *Session pooler* em `DATABASE_URL_UNPOOLED`, sem `?sslmode=`, e o certificado em `DATABASE_CA_CERT`.

## Antes de abrir ao público
- [ ] Titulares e IBAN confirmados com o banco
- [ ] Dias de abertura confirmados
- [ ] Email configurado. Sem ele não há confirmação de conta nem recuperação da palavra-passe
- [ ] Tabela de alimentos completa
- [ ] Scanner experimentado com fotografias reais
- [ ] Política de privacidade e termos revistos por um jurista, incluindo a Lei n.º 22/11 de proteção de dados
- [ ] Autorização escrita para as fotografias com menores
- [ ] Fotografias e preços dos produtos inseridos no painel

## Outros alojamentos
Se não for a Vercel, o servidor à frente da aplicação tem de substituir o cabeçalho `X-Forwarded-For`. Os limites por IP dependem dele.
