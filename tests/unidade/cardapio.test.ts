import { describe, expect, it } from 'vitest';
import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { formatarTelefone, iniciais, lerValor } from '@/lib/formatar';

const lojaCrua = {
  id: 'l1', slug: 'doces', nome: 'Doces da Ana', descricao: '  ', logo: null, cor_principal: '#E4572E', cor_destaque: null,
  whatsapp: '5511988887777', instagram: '@docesdaana', horario: null, endereco: null, modo_pedido: 'carrinho',
  aceita_entrega: true, aceita_retirada: false, taxa_entrega: null, aceita_pix: true, aceita_dinheiro: false, aceita_cartao: false,
  chave_pix: null, pede_data: false, msg_item: '', msg_pedido_inicio: null, msg_pedido_fim: null, msg_contato: null,
};
const it_ = (id: string, nome: string, extra: Record<string, unknown> = {}) => ({
  id, nome, categoria: null, descricao: null, preco: 10, preco_promocional: null, promocao: false, foto: null, ordem: 0, disponivel: true, ...extra,
});

describe('validação e montagem do cardápio', () => {
  it('sem categorias vira lista única; texto vazio vira null', () => {
    const r = validarCardapio({ ...lojaCrua, categorias: [], itens: [it_('1', 'B', { ordem: 2 }), it_('2', 'A', { ordem: 1 })] });
    expect(r.problemas).toEqual([]);
    expect(r.cardapio!.usaCategorias).toBe(false);
    expect(r.cardapio!.secoes).toHaveLength(1);
    expect(r.cardapio!.secoes[0].itens.map((i) => i.nome)).toEqual(['A', 'B']);
    expect(r.cardapio!.loja.descricao).toBeNull();
    expect(r.cardapio!.loja.instagram).toBe('docesdaana');
    // Mensagem vazia = a loja não quer essa mensagem (o painel grava null para usar a padrão).
    expect(r.cardapio!.loja.mensagens.item).toBe('');
    expect(r.cardapio!.loja.mensagens.pedidoInicio).toBeNull();
  });

  it('agrupa por categoria na ordem, esconde categorias vazias e junta os soltos em "Outros"', () => {
    const r = validarCardapio({
      ...lojaCrua,
      categorias: [{ id: 'c1', nome: 'Bolos', ordem: 2 }, { id: 'c2', nome: 'Doces', ordem: 1 }, { id: 'c3', nome: 'Vazia', ordem: 3 }],
      itens: [it_('1', 'Bolo', { categoria: 'Bolos' }), it_('2', 'Brigadeiro', { categoria: 'Doces' }), it_('3', 'Avulso')],
    });
    expect(r.cardapio!.secoes.map((s) => s.titulo)).toEqual(['Doces', 'Bolos', 'Outros']);
    expect(r.cardapio!.secoes.map((s) => s.id)).toEqual(['doces', 'bolos', 'outros']);
  });

  it('promoção: vale o preço promocional e o original aparece riscado só se for maior', () => {
    const r = validarCardapio({
      ...lojaCrua, categorias: [],
      itens: [
        it_('1', 'Com preço', { promocao: true, preco: 32, preco_promocional: 27.9 }),
        it_('2', 'Sem preço original', { promocao: true, preco: null, preco_promocional: 24.9 }),
        it_('3', 'Promo sem preço promocional', { promocao: true, preco: 15 }),
      ],
    });
    const por = (n: string) => r.cardapio!.promocoes.find((i) => i.nome === n)!;
    const [a, b, c] = [por('Com preço'), por('Sem preço original'), por('Promo sem preço promocional')];
    expect([a.preco, a.precoAnterior]).toEqual([27.9, 32]);
    expect([b.preco, b.precoAnterior]).toEqual([24.9, null]);
    expect([c.preco, c.precoAnterior]).toEqual([15, null]);
  });

  it('um item com dado errado vira um problema claro, sem derrubar o resto', () => {
    const r = validarCardapio({ ...lojaCrua, categorias: [], itens: [it_('1', 'Bom'), it_('2', 'Ruim', { preco: -5 })] });
    expect(r.cardapio!.secoes[0].itens.map((i) => i.nome)).toEqual(['Bom']);
    expect(r.problemas).toEqual([{ loja: 'doces', tabela: 'itens', id: '2', nome: 'Ruim', problemas: ['preco: não pode ser negativo'] }]);
  });

  it('loja com cor errada vira erro claro', () => {
    const r = validarCardapio({ ...lojaCrua, cor_principal: 'vermelho', categorias: [], itens: [] });
    expect(r.cardapio).toBeNull();
    expect(r.problemas[0].problemas[0]).toMatch(/cor_principal: precisa estar no formato #RRGGBB/);
  });
});

describe('formatações', () => {
  it('telefone, valor digitado e iniciais', () => {
    expect(formatarTelefone('5511988887777')).toBe('(11) 98888-7777');
    expect(lerValor('R$ 1.234,56')).toBe(1234.56);
    expect(lerValor('100')).toBe(100);
    expect(lerValor('abc')).toBeNull();
    expect(iniciais('Chapa do Tonho')).toBe('CT');
    expect(iniciais('Bolos da Marieta')).toBe('BM');
    expect(iniciais('Açaí')).toBe('A');
  });
});
