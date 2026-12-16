# Integrações

| Função | Estado | Falta |
|---|---|---|
| Contas, sessões e papéis | Pronto | Nada |
| Transferência com comprovativo validado pela equipa | Pronto | Confirmar os titulares das contas |
| TPA na receção | Pronto: a equipa confirma no painel | Nada |
| Referência Multicaixa (ProxyPay) | Escrito e testado com um serviço simulado. Nunca falou com o serviço real | Contrato e as quatro variáveis `PROXYPAY_*` |
| Scanner de refeições (Claude) | Escrito e testado com respostas simuladas. Nunca analisou uma fotografia real | `ANTHROPIC_API_KEY` |
| Email (Resend) | Escrito, nunca enviou um email real | `RESEND_API_KEY`, `EMAIL_FROM` e domínio verificado |
| Tabela de alimentos USDA | 2000 alimentos carregados | `FDC_API_KEY`, para os restantes |
| Lembretes | Avisos dentro da aplicação | `CRON_SECRET` em produção. Não há notificações push |

Sem a credencial, cada função fica desligada e diz porquê no ecrã. Nenhuma finge funcionar.

## Scanner
A fotografia é reduzida no telemóvel, recodificada no servidor sem metadados e enviada à Anthropic a partir do servidor. O modelo só identifica alimentos e estima gramas. As calorias e os nutrientes vêm da tabela USDA. Se não houver correspondência completa, ou se a confiança for baixa, a pessoa tem de escolher o alimento. Nada é guardado sem confirmação.

Há um limite de 20 análises por pessoa e por dia, e de 500 no total (`SCANNER_LIMITE_DIARIO`). Está ativa a opção `fallbacks: "default"`: se o modelo principal recusar um pedido, a Anthropic encaminha-o para outro modelo.

## ProxyPay
Depois de preencher as variáveis, regista no ProxyPay o endereço `https://DOMINIO/api/pagamentos/proxypay`. Começa pelo ambiente de testes deles. O pagamento só é confirmado com assinatura válida, referência conhecida e valor exato. Um valor diferente fica registado em `payment_events` e não confirma nada.

## Tabela de alimentos
Os 2000 alimentos são uma parte da tabela USDA SR Legacy. Faltam muitos dos mais comuns, como arroz, frango, ovo, peixe e mandioca. Até completar, o membro pode criar o alimento com os valores do rótulo. A chave é gratuita em https://fdc.nal.usda.gov/api-key-signup. Pratos angolanos como a muamba não existem na tabela da USDA.
