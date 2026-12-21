import { describe, expect, it } from 'vitest';
import { mover } from '@/components/lojista/useArrastar';
import { ITENS_PARA_CATEGORIAS, pendenciasDaLoja, resumoItens } from '@/domain/painel';

const lojaCompleta = {
  logo: 'logo.webp',
  descricao: 'Cestas para presentear.',
  horario: 'Seg a sáb, 9h às 18h',
  endereco: 'Rua das Flores, 120',
  whatsapp: '11999998888',
  modo_pedido: 'carrinho' as const,
  aceita_entrega: true,
  aceita_retirada: true,
  aceita_pix: true,
  aceita_dinheiro: true,
  aceita_cartao: false,
  chave_pix: 'pix@loja.com',
};
const item = (extra: Partial<{ foto: string | null; visivel: boolean; disponivel: boolean; promocao: boolean }> = {}) => ({
  foto: 'foto.webp',
  visivel: true,
  disponivel: true,
  promocao: false,
  ...extra,
});
const pendentes = (lista: ReturnType<typeof pendenciasDaLoja>) => lista.filter((p) => !p.feito).map((p) => p.chave);

describe('o que falta no cardápio (aba Início)', () => {
  it('loja completa: nada falta', () => {
    const lista = pendenciasDaLoja(lojaCompleta, [item(), item()], 0);
    expect(pendentes(lista)).toEqual([]);
    expect(lista.map((p) => p.chave)).toEqual(['whatsapp', 'itens', 'fotos', 'logo', 'sobre', 'receber', 'endereco', 'pagamento']);
  });

  it('loja nova: aponta o que preencher e para qual aba ir', () => {
    const nova = {
      ...lojaCompleta,
      logo: null,
      descricao: ' ',
      horario: null,
      endereco: null,
      aceita_entrega: false,
      aceita_pix: false,
      aceita_dinheiro: false,
    };
    const lista = pendenciasDaLoja(nova, [], 0);
    expect(pendentes(lista)).toEqual(['itens', 'logo', 'sobre', 'endereco', 'pagamento']);
    expect(lista.find((p) => p.chave === 'itens')?.aba).toBe('itens');
    expect(lista.find((p) => p.chave === 'logo')?.aba).toBe('dados');
    // Sem itens, não cobra foto.
    expect(lista.some((p) => p.chave === 'fotos')).toBe(false);
  });

  it('conta as fotos só dos itens que aparecem no cardápio', () => {
    const lista = pendenciasDaLoja(lojaCompleta, [item(), item({ foto: null }), item({ foto: null, visivel: false })], 0);
    const fotos = lista.find((p) => p.chave === 'fotos');
    expect(fotos?.feito).toBe(false);
    expect(fotos?.detalhe).toContain('1 de 2');
  });

  it('Pix ligado sem chave: pede a chave', () => {
    const lista = pendenciasDaLoja({ ...lojaCompleta, chave_pix: null }, [item()], 0);
    const pagamento = lista.find((p) => p.chave === 'pagamento');
    expect(pagamento?.feito).toBe(false);
    expect(pagamento?.titulo).toBe('Coloque sua chave Pix');
  });

  it('sugere categorias só quando tem muitos itens e nenhuma categoria', () => {
    const muitos = Array.from({ length: ITENS_PARA_CATEGORIAS }, () => item());
    expect(pendentes(pendenciasDaLoja(lojaCompleta, muitos, 0))).toEqual(['categorias']);
    expect(pendentes(pendenciasDaLoja(lojaCompleta, muitos, 2))).toEqual([]);
    expect(pendentes(pendenciasDaLoja(lojaCompleta, muitos.slice(1), 0))).toEqual([]);
  });

  it('no jeito "Direto no WhatsApp" não cobra entrega nem pagamento', () => {
    const direto = { ...lojaCompleta, modo_pedido: 'direto' as const, aceita_entrega: false, aceita_retirada: false, aceita_pix: false };
    const chaves = pendenciasDaLoja(direto, [item()], 0).map((p) => p.chave);
    expect(chaves).not.toContain('receber');
    expect(chaves).not.toContain('pagamento');
    expect(chaves).not.toContain('endereco');
  });

  it('resumo do dia', () => {
    const r = resumoItens([item(), item({ disponivel: false }), item({ promocao: true }), item({ visivel: false })]);
    expect(r).toEqual({ aVenda: 2, esgotados: 1, emPromocao: 1, escondidos: 1 });
  });
});

describe('mudar a ordem arrastando', () => {
  it('move para baixo e para cima', () => {
    expect(mover(['a', 'b', 'c', 'd'], 0, 2)).toEqual(['b', 'c', 'a', 'd']);
    expect(mover(['a', 'b', 'c', 'd'], 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(mover(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c']);
  });

  it('não mexe na lista original', () => {
    const original = ['a', 'b', 'c'];
    mover(original, 0, 2);
    expect(original).toEqual(['a', 'b', 'c']);
  });
});
