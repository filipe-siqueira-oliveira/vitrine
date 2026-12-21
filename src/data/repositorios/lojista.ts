import 'server-only';
import { cache } from 'react';
import { SLUG_VALIDO } from '@/data/repositorios/cardapio';
import { sessaoAdmin } from '@/data/repositorios/controle';
import type { Database } from '@/types/database';

/**
 * Dados do painel do lojista (/minha-loja). Tudo é lido com a sessão de quem está logado,
 * então o RLS garante que cada lojista só enxerga e altera a própria loja.
 */

type Tabelas = Database['public']['Tables'];

export const COLUNAS_LOJA =
  'slug, nome, descricao, logo, whatsapp, instagram, horario, endereco, modo_pedido, aceita_entrega, aceita_retirada, taxa_entrega, aceita_pix, aceita_dinheiro, aceita_cartao, chave_pix, pede_data, demonstracao, estilo, cor_principal, cor_destaque, msg_item, msg_pedido_inicio, msg_pedido_fim, msg_contato, textos' as const;
export type LojaEditavel = Pick<
  Tabelas['lojas']['Row'],
  | 'slug' | 'nome' | 'descricao' | 'logo' | 'whatsapp' | 'instagram' | 'horario' | 'endereco' | 'modo_pedido'
  | 'aceita_entrega' | 'aceita_retirada' | 'taxa_entrega' | 'aceita_pix' | 'aceita_dinheiro' | 'aceita_cartao'
  | 'chave_pix' | 'pede_data' | 'demonstracao' | 'estilo' | 'cor_principal' | 'cor_destaque'
  | 'msg_item' | 'msg_pedido_inicio' | 'msg_pedido_fim' | 'msg_contato' | 'textos'
>;
export type ItemEditavel = Pick<
  Tabelas['itens']['Row'],
  | 'id' | 'nome' | 'descricao' | 'preco' | 'categoria' | 'foto' | 'ordem' | 'disponivel' | 'visivel' | 'promocao'
  | 'preco_promocional' | 'opcoes'
>;
export type CategoriaEditavel = Pick<Tabelas['categorias']['Row'], 'id' | 'nome' | 'ordem' | 'visivel'>;

export interface PainelLoja {
  loja: LojaEditavel;
  categorias: CategoriaEditavel[];
  itens: ItemEditavel[];
  /** 'ativa' = no ar; 'indisponivel' = fora do ar (cliente desativado) */
  situacao: string;
  admin: boolean;
  email: string;
}

/** Quem está logado, se é administrador e quais lojas pode editar. */
export const minhasLojas = cache(async () => {
  const { supabase, usuario, admin } = await sessaoAdmin();
  if (!usuario) return { usuario: null, admin: false, lojas: [] as { slug: string; nome: string }[] };

  if (admin) {
    const { data } = await supabase.from('lojas').select('slug, nome').order('nome');
    return { usuario, admin, lojas: data ?? [] };
  }
  // Lojista: só as lojas em que ele está cadastrado (o RLS deixaria ver as outras lojas
  // públicas também, então filtramos pela tabela de membros).
  const { data: membros } = await supabase.from('membros_loja').select('loja').eq('user_id', usuario.id);
  const slugs = (membros ?? []).map((m) => m.loja);
  if (!slugs.length) return { usuario, admin, lojas: [] };
  const { data } = await supabase.from('lojas').select('slug, nome').in('slug', slugs).order('nome');
  return { usuario, admin, lojas: data ?? [] };
});

/** Tudo que o painel de uma loja precisa, ou null se a pessoa não pode editá-la. */
export const carregarPainelLoja = cache(async (slug: string): Promise<PainelLoja | null> => {
  if (!SLUG_VALIDO.test(slug)) return null;
  const { supabase, usuario, admin } = await sessaoAdmin();
  if (!usuario) return null;

  const { data: pode } = await supabase.rpc('pode_editar_loja', { p_loja: slug });
  if (pode !== true) return null;

  const [loja, categorias, itens, situacao] = await Promise.all([
    supabase.from('lojas').select(COLUNAS_LOJA).eq('slug', slug).maybeSingle(),
    supabase.from('categorias').select('id, nome, ordem, visivel').eq('loja', slug).order('ordem').order('nome'),
    supabase
      .from('itens')
      .select('id, nome, descricao, preco, categoria, foto, ordem, disponivel, visivel, promocao, preco_promocional, opcoes')
      .eq('loja', slug)
      .order('ordem')
      .order('nome'),
    supabase.rpc('situacao_loja', { p_slug: slug }),
  ]);
  if (loja.error) throw new Error(`Não foi possível carregar a loja: ${loja.error.message}`);
  if (!loja.data) return null;
  if (categorias.error) throw new Error(`Não foi possível carregar as categorias: ${categorias.error.message}`);
  if (itens.error) throw new Error(`Não foi possível carregar os itens: ${itens.error.message}`);

  return {
    loja: loja.data,
    categorias: categorias.data,
    itens: itens.data,
    situacao: situacao.data ?? 'ativa',
    admin,
    email: usuario.email ?? '',
  };
});
