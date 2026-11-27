import { montarCardapio } from '@/domain/cardapio';
import type { Cardapio, Item, ProblemaDados } from '@/domain/tipos';
import { descreverErros, esquemaCategoria, esquemaItem, esquemaLoja, type CategoriaValidada } from './cardapio';

/** Valida a loja e cada item separadamente: um item com problema não derruba o cardápio. */
export function validarCardapio(linha: Record<string, unknown>): {
  cardapio: Cardapio | null;
  problemas: ProblemaDados[];
} {
  const slug = String(linha.slug);
  const problemas: ProblemaDados[] = [];

  const loja = esquemaLoja.safeParse(linha);
  if (!loja.success) {
    problemas.push({ loja: slug, tabela: 'lojas', id: String(linha.id ?? slug), nome: String(linha.nome ?? slug), problemas: descreverErros(loja.error) });
    return { cardapio: null, problemas };
  }

  const categorias: CategoriaValidada[] = [];
  for (const c of (linha.categorias as Record<string, unknown>[] | undefined) ?? []) {
    const r = esquemaCategoria.safeParse(c);
    if (r.success) categorias.push(r.data);
    else problemas.push({ loja: slug, tabela: 'categorias', id: String(c.id), nome: String(c.nome ?? '(sem nome)'), problemas: descreverErros(r.error) });
  }

  const itens: Item[] = [];
  const validarItem = esquemaItem(slug);
  for (const i of (linha.itens as Record<string, unknown>[] | undefined) ?? []) {
    const r = validarItem.safeParse(i);
    if (r.success) itens.push(r.data);
    else problemas.push({ loja: slug, tabela: 'itens', id: String(i.id), nome: String(i.nome ?? '(sem nome)'), problemas: descreverErros(r.error) });
  }

  return { cardapio: montarCardapio(loja.data, categorias, itens), problemas };
}

