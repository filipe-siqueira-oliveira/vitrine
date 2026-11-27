import 'server-only';

/** Variáveis de ambiente que SÓ existem no servidor. Nunca importe isto num componente 'use client'. */
export const ambienteServidor = {
  segredoRevalidacao: process.env.REVALIDATE_SECRET ?? '',
  provedorPagamento: (process.env.PROVEDOR_PAGAMENTO ?? 'manual') as 'manual' | 'asaas' | 'mercadopago',
};
