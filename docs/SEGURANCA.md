# Revisão de segurança

Revisão feita sobre o código e com pedidos reais à versão compilada, a 16 de dezembro de 2026. Não substitui um teste de intrusão independente.

| Tema | O que existe | Testado |
|---|---|---|
| Papéis | Cada página e ação do painel confirma o papel na base. Quem não tem recebe 404 | Todas as páginas e ações de administração, como membro, treinador e visitante |
| Dados de outros membros | Todas as consultas filtram pelo dono | Encomendas, refeições, ficheiros, adesões e exportação |
| Palavras-passe | Guardadas com hash pelo Better Auth, mínimo de 10 caracteres | Sim |
| Tentativas de entrada | Limite por IP e por conta | 12 tentativas com IP diferentes |
| Sessões | Cookies HttpOnly. Mudar a palavra-passe termina as outras | Despromoção com efeito imediato |
| SQL | Só consultas com parâmetros | Texto hostil na pesquisa e nos formulários |
| XSS | React, CSP com nonce, sem HTML injetado | Sim |
| CSRF | Verificação de origem nas ações e no scanner | Pedidos de outra origem |
| Ficheiros | Imagens recodificadas sem metadados, PDF só como transferência, privados por dono | SVG, executável disfarçado, acesso alheio |
| Pagamentos | Preço e stock calculados no servidor, sem dados de cartões | Preço alterado, duplo envio, última unidade, assinatura falsa |
| Segredos | Só em variáveis de ambiente | Procurados em todo o JavaScript enviado |
| Registo | Alterações da equipa guardadas dois anos | Sim |
| Dependências | `npm audit` sem vulnerabilidades conhecidas | Sim |

## Dados sensíveis
O consentimento é pedido antes de guardar dados do corpo e, em separado, antes de enviar a primeira fotografia. A equipa só vê peso e metas com autorização do membro. Cada pessoa descarrega e apaga os seus dados sozinha. Ao apagar a conta, as encomendas ficam sem nome, telefone nem nota.

## Corrigido durante a revisão
- A ligação do sistema de contas à base não era reconhecida. Ninguém conseguiria entrar.
- Comprovativos substituídos ficavam guardados sem uso.
- Os comandos de base de dados não obrigavam a ligação cifrada.
- O scanner podia pré-escolher um alimento parecido mas errado.

## Riscos que ficam
- Sem email configurado, uma conta pode ser criada com um email alheio, porque não há confirmação.
- Não há segundo fator. Recomenda-se antes de dar acesso de administração a várias pessoas.
- Um comprovativo pode ser falsificado. A equipa tem de ver o dinheiro na conta antes de confirmar.
- As fotografias estão na base de dados. Com muitos membros, convém passá-las para um armazenamento próprio.
- A hora do dia vem do fuso do perfil, que o membro pode mudar. Só afeta os seus próprios desafios.
