'use server';
/**
 * Ações do /controle (rodam no servidor, com a sessão do administrador).
 * As permissões são garantidas pelo RLS: só quem está em `administradores` consegue gravar.
 */
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { sessaoAdmin } from '@/data/repositorios/controle';

export type ResultadoAcao = { ok: true } | { ok: false; erro: string };

const esquemaPagamento = z.object({
  loja: z.string().regex(/^[a-z0-9-]+$/),
  valor: z.number().positive('O valor precisa ser maior que zero.').max(100000),
  pagoEm: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.'),
  mesReferencia: z.string().regex(/^\d{4}-\d{2}-01$/, 'Mês inválido.'),
  forma: z.enum(['pix', 'dinheiro', 'cartao', 'outro']),
  observacao: z.string().max(300).optional(),
});

export async function registrarPagamento(entrada: z.input<typeof esquemaPagamento>): Promise<ResultadoAcao> {
  const dados = esquemaPagamento.safeParse(entrada);
  if (!dados.success) return { ok: false, erro: dados.error.issues[0]?.message ?? 'Dados inválidos.' };
  const { supabase, admin } = await sessaoAdmin();
  if (!admin) return { ok: false, erro: 'Sua sessão expirou. Entre de novo.' };

  const { error } = await supabase.from('pagamentos').insert({
    loja: dados.data.loja,
    valor: dados.data.valor,
    pago_em: dados.data.pagoEm,
    mes_referencia: dados.data.mesReferencia,
    forma: dados.data.forma,
    observacao: dados.data.observacao?.trim() || null,
    origem: 'manual',
  });
  if (error) return { ok: false, erro: `Não foi possível registrar: ${error.message}` };
  revalidatePath('/controle');
  return { ok: true };
}

export async function alterarAtivo(loja: string, ativo: boolean): Promise<ResultadoAcao> {
  if (!/^[a-z0-9-]+$/.test(loja)) return { ok: false, erro: 'Loja inválida.' };
  const { supabase, admin } = await sessaoAdmin();
  if (!admin) return { ok: false, erro: 'Sua sessão expirou. Entre de novo.' };

  const { error } = await supabase.from('clientes').update({ ativo }).eq('loja', loja);
  if (error) return { ok: false, erro: `Não foi possível alterar: ${error.message}` };
  revalidatePath('/controle');
  revalidatePath(`/${loja}`); // a página da loja muda na hora
  return { ok: true };
}

/** Liga/desliga "gratuita para sempre" (sem mensalidade, nunca atrasada). */
export async function alterarGratuita(loja: string, gratuita: boolean): Promise<ResultadoAcao> {
  if (!/^[a-z0-9-]+$/.test(loja)) return { ok: false, erro: 'Loja inválida.' };
  const { supabase, admin } = await sessaoAdmin();
  if (!admin) return { ok: false, erro: 'Sua sessão expirou. Entre de novo.' };

  const { error } = await supabase.from('clientes').update({ gratuita }).eq('loja', loja);
  if (error) return { ok: false, erro: `Não foi possível alterar: ${error.message}` };
  revalidatePath('/controle');
  return { ok: true };
}

export async function sair() {
  const { supabase } = await sessaoAdmin();
  await supabase.auth.signOut();
  redirect('/entrar');
}
