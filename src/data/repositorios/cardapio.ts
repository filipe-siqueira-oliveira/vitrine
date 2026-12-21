import 'server-only';
import { cache } from 'react';
import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { clientePublico } from '@/data/supabase/publico';
import type { Cardapio, ProblemaDados } from '@/domain/tipos';

export type ResultadoLoja =
  | { situacao: 'ativa'; cardapio: Cardapio; problemas: ProblemaDados[] }
  | { situacao: 'indisponivel' }
  | { situacao: 'inexistente' }
  | { situacao: 'erro'; problemas: ProblemaDados[] };

export const SLUG_VALIDO = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// Os nomes das relações deixam claro ao Supabase qual ligação usar
// (itens também se liga a categorias, o que geraria ambiguidade).
const CONSULTA_CARDAPIO =
  '*, categorias:categorias!categorias_loja_fkey(id, nome, ordem), itens:itens!itens_loja_fkey(id, nome, categoria, descricao, preco, preco_promocional, promocao, foto, ordem, disponivel, opcoes)';

/**
 * A linha da loja como vem do banco (com categorias e itens visíveis), ou a situação se ela
 * não está no ar. A prévia do painel usa a linha crua para juntar o rascunho antes de montar.
 */
export const carregarLinhaLoja = cache(
  async (slug: string): Promise<{ situacao: 'ativa'; linha: Record<string, unknown> } | { situacao: 'indisponivel' | 'inexistente' }> => {
    if (!SLUG_VALIDO.test(slug)) return { situacao: 'inexistente' };
    const supabase = clientePublico();

    const { data, error } = await supabase.from('lojas').select(CONSULTA_CARDAPIO).eq('slug', slug).maybeSingle();
    if (error) throw new Error(`Não foi possível carregar a loja "${slug}": ${error.message}`);
    if (data) return { situacao: 'ativa', linha: data as unknown as Record<string, unknown> };

    // O RLS esconde lojas desativadas: perguntamos só a situação, sem dados.
    const situacao = await supabase.rpc('situacao_loja', { p_slug: slug });
    if (situacao.error) throw new Error(`Não foi possível verificar a loja "${slug}": ${situacao.error.message}`);
    return { situacao: situacao.data === 'indisponivel' ? 'indisponivel' : 'inexistente' };
  },
);

/**
 * Busca tudo que a página pública de uma loja precisa.
 * `cache` evita buscar duas vezes na mesma renderização (metadados + página).
 */
export const carregarLoja = cache(async (slug: string): Promise<ResultadoLoja> => {
  const r = await carregarLinhaLoja(slug);
  if (r.situacao !== 'ativa') return r;

  const { cardapio, problemas } = validarCardapio(r.linha);
  if (problemas.length) {
    console.warn(`[cardápio ${slug}] dados com problema:\n` + problemas.map((p) => `- ${p.tabela} "${p.nome}": ${p.problemas.join('; ')}`).join('\n'));
  }
  if (!cardapio) return { situacao: 'erro', problemas };
  return { situacao: 'ativa', cardapio, problemas };
});
