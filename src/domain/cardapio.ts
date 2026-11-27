/**
 * Organiza o cardápio para exibição: promoções no topo, itens agrupados por categoria
 * (ou lista única, se a loja não usa categorias), tudo na ordem definida no banco.
 */
import type { CategoriaValidada } from '@/data/esquemas/cardapio';
import type { Cardapio, Item, Loja, Secao } from './tipos';

export function paraAncora(texto: string): string {
  return (
    texto
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'secao'
  );
}

const porOrdem = <T extends { ordem: number; nome: string }>(a: T, b: T) =>
  a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR');

export function montarCardapio(loja: Loja, categorias: CategoriaValidada[], itens: Item[]): Cardapio {
  const itensOrdenados = [...itens].sort(porOrdem);
  const promocoes = itensOrdenados.filter((i) => i.emPromocao);
  const categoriasOrdenadas = [...categorias].sort(porOrdem);
  const usaCategorias = categoriasOrdenadas.length > 0 && itensOrdenados.some((i) => i.categoria !== null);

  if (!usaCategorias) {
    return {
      loja,
      promocoes,
      usaCategorias: false,
      secoes: itensOrdenados.length ? [{ id: 'cardapio', titulo: null, itens: itensOrdenados }] : [],
    };
  }

  const ancorasUsadas = new Set<string>();
  const ancoraUnica = (nome: string) => {
    const base = paraAncora(nome);
    let ancora = base;
    for (let n = 2; ancorasUsadas.has(ancora); n++) ancora = `${base}-${n}`;
    ancorasUsadas.add(ancora);
    return ancora;
  };

  const secoes: Secao[] = categoriasOrdenadas
    .map((c) => ({ id: ancoraUnica(c.nome), titulo: c.nome, itens: itensOrdenados.filter((i) => i.categoria === c.nome) }))
    .filter((s) => s.itens.length > 0);

  // Itens sem categoria (ou com categoria escondida) vão para uma seção final.
  const nomesVisiveis = new Set(categoriasOrdenadas.map((c) => c.nome));
  const soltos = itensOrdenados.filter((i) => i.categoria === null || !nomesVisiveis.has(i.categoria));
  if (soltos.length) secoes.push({ id: ancoraUnica('outros'), titulo: 'Outros', itens: soltos });

  return { loja, promocoes, usaCategorias: true, secoes };
}
