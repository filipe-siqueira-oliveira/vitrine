/**
 * CONTRATO DO PROVEDOR DE PAGAMENTO (cobrança recorrente).
 *
 * Hoje a cobrança é manual (Pix registrado no /controle). Quando você escolher entre
 * Asaas e Mercado Pago, basta implementar esta interface no arquivo do provedor
 * (provedores/asaas.ts ou provedores/mercadopago.ts) e trocar PROVEDOR_PAGAMENTO no .env.
 * O resto do sistema (tabelas assinaturas/eventos_pagamento, rota de webhook e a função
 * loja_esta_ativa no banco) já está preparado para isso.
 */

export type NomeProvedor = 'manual' | 'asaas' | 'mercadopago';

export type StatusAssinatura = 'pendente' | 'ativa' | 'atrasada' | 'cancelada';

export interface DadosClienteCobranca {
  /** slug da loja (nosso identificador) */
  loja: string;
  nome: string;
  email?: string;
  whatsapp?: string;
  cpfCnpj?: string;
}

export interface NovaAssinatura {
  idClienteProvedor: string;
  valor: number;
  /** Dia do mês do vencimento (1 a 28 é o mais seguro entre provedores) */
  diaVencimento: number;
  descricao: string;
  formas?: ('pix' | 'boleto' | 'cartao')[];
}

export interface AssinaturaProvedor {
  idAssinatura: string;
  status: StatusAssinatura;
  proximoVencimento: string | null;
  /** Link de pagamento para enviar ao cliente, se o provedor oferecer */
  linkPagamento?: string | null;
}

/** Evento de webhook já "traduzido" para o nosso formato, igual para qualquer provedor. */
export interface EventoPagamento {
  provedor: Exclude<NomeProvedor, 'manual'>;
  idEvento: string;
  tipo: 'pagamento_confirmado' | 'pagamento_atrasado' | 'pagamento_estornado' | 'assinatura_cancelada' | 'outro';
  idAssinatura?: string;
  idPagamento?: string;
  valor?: number;
  pagoEm?: string;
  /** Mês que o pagamento cobre (AAAA-MM-01) */
  mesReferencia?: string;
  /** Corpo original, guardado em eventos_pagamento.dados */
  dados: unknown;
}

export interface ProvedorPagamento {
  readonly nome: NomeProvedor;
  criarCliente(dados: DadosClienteCobranca): Promise<{ idClienteProvedor: string }>;
  criarAssinatura(dados: NovaAssinatura): Promise<AssinaturaProvedor>;
  cancelarAssinatura(idAssinatura: string): Promise<void>;
  consultarAssinatura(idAssinatura: string): Promise<AssinaturaProvedor>;
  /**
   * Valida a autenticidade do webhook (assinatura/token) e converte o corpo para
   * EventoPagamento. Retorna null para eventos que podem ser ignorados.
   */
  tratarWebhook(requisicao: Request): Promise<EventoPagamento | null>;
}

export class ProvedorNaoImplementado extends Error {
  constructor(provedor: NomeProvedor, operacao: string) {
    super(`O provedor "${provedor}" ainda não implementa "${operacao}". Veja src/pagamentos/README.md.`);
    this.name = 'ProvedorNaoImplementado';
  }
}
