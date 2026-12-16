# Publicar (Supabase e Vercel)

Nada foi criado nem publicado. Os dois serviços têm planos pagos: confirma os preços antes.

1. **Supabase.** Cria um projeto só para o Fitness House. Em Connect, copia duas ligações: *Session pooler* (porta 5432) para os comandos abaixo e *Transaction pooler* (porta 6543) para a aplicação. Descarrega o certificado em Database Settings, SSL. Tira qualquer `?sslmode=` do endereço.
2. **Preparar a base**, no teu computador, com `DATABASE_URL` (Session pooler) e `DATABASE_CA_CERT` num `.env.local` temporário: `npm run db:migrate` e `npm run db:seed`.
3. **Vercel.** Cria o projeto a partir desta pasta e preenche as variáveis do `.env.example`. Gera segredos novos. Não uses os do computador. `BETTER_AUTH_URL` é o endereço final, com `https://`. Escolhe a região mais próxima da base.
4. **Tarefa diária.** O `vercel.json` já chama `/api/cron/lembretes` às 04h00 UTC, 05h00 em Angola. Precisa de `CRON_SECRET`.
5. **Primeira conta.** Regista-te no site publicado e corre `npm run admin -- o-teu-email` com a ligação de produção.
6. **Depois.** Repõe o `.env.local` para a base local. Ativa as cópias de segurança no Supabase e experimenta repor uma.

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
