import { ProvedorNaoImplementado, type ProvedorPagamento } from '../tipos';

/**
 * ESQUELETO do adaptador Asaas (não implementado).
 *
 * Quando for implementar:
 *   - API: https://api.asaas.com/v3 (sandbox: https://api-sandbox.asaas.com/v3)
 *   - Autenticação: cabeçalho `access_token: <ASAAS_API_KEY>` (variável só no servidor)
 *   - criarCliente      → POST /customers
 *   - criarAssinatura   → POST /subscriptions  (billingType: PIX | BOLETO | CREDIT_CARD, cycle: MONTHLY)
 *   - cancelarAssinatura→ DELETE /subscriptions/{id}
 *   - consultarAssinatura → GET /subscriptions/{id}
 *   - Webhook: conferir o cabeçalho `asaas-access-token` com ASAAS_WEBHOOK_TOKEN;
 *     eventos PAYMENT_RECEIVED / PAYMENT_CONFIRMED → 'pagamento_confirmado',
 *     PAYMENT_OVERDUE → 'pagamento_atrasado', SUBSCRIPTION_DELETED → 'assinatura_cancelada'.
 */
const nao = (op: string) => () => Promise.reject(new ProvedorNaoImplementado('asaas', op));

export const provedorAsaas: ProvedorPagamento = {
  nome: 'asaas',
  criarCliente: nao('criarCliente'),
  criarAssinatura: nao('criarAssinatura'),
  cancelarAssinatura: nao('cancelarAssinatura'),
  consultarAssinatura: nao('consultarAssinatura'),
  tratarWebhook: nao('tratarWebhook'),
};
