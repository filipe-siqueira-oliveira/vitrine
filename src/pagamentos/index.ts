import 'server-only';
import { ambienteServidor } from '@/config/servidor';
import { provedorAsaas } from './provedores/asaas';
import { provedorManual } from './provedores/manual';
import { provedorMercadoPago } from './provedores/mercadopago';
import type { NomeProvedor, ProvedorPagamento } from './tipos';

const PROVEDORES: Record<NomeProvedor, ProvedorPagamento> = {
  manual: provedorManual,
  asaas: provedorAsaas,
  mercadopago: provedorMercadoPago,
};

/** Provedor em uso (definido por PROVEDOR_PAGAMENTO no .env; padrão: manual). */
export function provedorAtual(): ProvedorPagamento {
  return PROVEDORES[ambienteServidor.provedorPagamento] ?? provedorManual;
}

export function provedorPorNome(nome: string): ProvedorPagamento | null {
  return nome in PROVEDORES ? PROVEDORES[nome as NomeProvedor] : null;
}

export * from './tipos';
