import 'server-only';
import type { EventoPagamento } from './tipos';

/**
 * FUTURO: aplica um evento de pagamento no banco.
 *
 * Passos previstos (todos idempotentes, pelo par provedor + idEvento):
 *   1. inserir em eventos_pagamento (on conflict do nothing)
 *   2. 'pagamento_confirmado' → inserir em pagamentos (origem = provedor, id_no_provedor = idPagamento)
 *   3. atualizar assinaturas.status / proximo_vencimento
 *   4. revalidar a página da loja (revalidatePath)
 * Precisa de um cliente Supabase com a chave secreta, usado SÓ nesta rota de servidor.
 */
export async function processarEvento(evento: EventoPagamento): Promise<never> {
  throw new Error(`processarEvento ainda não implementado (evento ${evento.tipo} de ${evento.provedor}).`);
}
