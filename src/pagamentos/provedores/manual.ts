import { ProvedorNaoImplementado, type ProvedorPagamento } from '../tipos';

/**
 * Cobrança MANUAL (o modo atual): você recebe o Pix e registra no /controle.
 * Não existe assinatura automática, então as operações abaixo não se aplicam.
 */
export const provedorManual: ProvedorPagamento = {
  nome: 'manual',
  async criarCliente() {
    throw new ProvedorNaoImplementado('manual', 'criarCliente (cobrança manual: use o /controle)');
  },
  async criarAssinatura() {
    throw new ProvedorNaoImplementado('manual', 'criarAssinatura (cobrança manual: use o /controle)');
  },
  async cancelarAssinatura() {
    throw new ProvedorNaoImplementado('manual', 'cancelarAssinatura');
  },
  async consultarAssinatura() {
    throw new ProvedorNaoImplementado('manual', 'consultarAssinatura');
  },
  async tratarWebhook() {
    return null;
  },
};
