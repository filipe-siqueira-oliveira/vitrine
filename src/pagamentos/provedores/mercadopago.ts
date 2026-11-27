import { ProvedorNaoImplementado, type ProvedorPagamento } from '../tipos';

/**
 * ESQUELETO do adaptador Mercado Pago (não implementado).
 *
 * Quando for implementar:
 *   - API: https://api.mercadopago.com
 *   - Autenticação: `Authorization: Bearer <MERCADOPAGO_ACCESS_TOKEN>` (só no servidor)
 *   - Assinaturas ("preapproval"): POST /preapproval, PUT /preapproval/{id} (status: cancelled),
 *     GET /preapproval/{id}
 *   - criarCliente: o Mercado Pago identifica o pagador pelo e-mail na própria assinatura;
 *     pode devolver o próprio e-mail como idClienteProvedor.
 *   - Webhook: validar o cabeçalho `x-signature` com MERCADOPAGO_WEBHOOK_SECRET; buscar o
 *     recurso notificado (payment / subscription_preapproval) e traduzir para EventoPagamento.
 */
const nao = (op: string) => () => Promise.reject(new ProvedorNaoImplementado('mercadopago', op));

export const provedorMercadoPago: ProvedorPagamento = {
  nome: 'mercadopago',
  criarCliente: nao('criarCliente'),
  criarAssinatura: nao('criarAssinatura'),
  cancelarAssinatura: nao('cancelarAssinatura'),
  consultarAssinatura: nao('consultarAssinatura'),
  tratarWebhook: nao('tratarWebhook'),
};
