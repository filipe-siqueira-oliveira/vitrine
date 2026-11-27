# Pagamentos recorrentes (preparado, não implementado)

Hoje a cobrança é **manual**: você recebe o Pix e registra em `/controle`.

## O que já está pronto

| Peça | Onde |
|---|---|
| Contrato que todo provedor implementa | `tipos.ts` (`ProvedorPagamento`) |
| Provedor manual (atual) | `provedores/manual.ts` |
| Esqueletos com as rotas de cada API | `provedores/asaas.ts`, `provedores/mercadopago.ts` |
| Escolha do provedor | variável `PROVEDOR_PAGAMENTO` (`manual`, `asaas`, `mercadopago`) |
| Rota que recebe os avisos (webhooks) | `src/app/api/webhooks/pagamentos/[provedor]/route.ts` |
| Tabelas | `assinaturas` (IDs no provedor e status), `eventos_pagamento` (histórico bruto dos webhooks), `pagamentos.origem` e `pagamentos.id_no_provedor` |
| Decisão de "loja no ar" | função `public.loja_esta_ativa()` no banco (um único lugar) |

## Passos para ligar a cobrança automática

1. Implementar as funções do provedor escolhido (`provedores/asaas.ts` ou `provedores/mercadopago.ts`).
2. Adicionar as chaves do provedor como variáveis **só do servidor** na Vercel.
3. Implementar `processarEvento()` em `processarEvento.ts`, que grava o evento em
   `eventos_pagamento`, cria o registro em `pagamentos` (com `origem` e `id_no_provedor`, o que evita
   duplicar) e atualiza `assinaturas.status`. Isso exige a chave secreta no servidor, só nessa rota.
4. Trocar o corpo de `loja_esta_ativa()` (nova migration) para também considerar `assinaturas.status`.
5. Cadastrar a URL do webhook no painel do provedor:
   `https://meucardapiofacil.vercel.app/api/webhooks/pagamentos/asaas` (ou `/mercadopago`).
