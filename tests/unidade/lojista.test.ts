import { describe, expect, it } from 'vitest';
import { esquemaDadosLoja, esquemaItemEntrada } from '@/data/esquemas/lojista';
import { destinoSeguro } from '@/lib/destino';

const itemBase = {
  nome: 'X-Bacon',
  descricao: '',
  preco: 29,
  categoria: 'Lanches',
  disponivel: true,
  visivel: true,
  promocao: false,
  precoPromocional: null,
};

describe('destino depois do login', () => {
  it('aceita as áreas privadas do próprio site', () => {
    expect(destinoSeguro('/minha-loja/dburgue')).toBe('/minha-loja/dburgue');
    expect(destinoSeguro('/minha-loja/dburgue/dados')).toBe('/minha-loja/dburgue/dados');
    expect(destinoSeguro('/controle')).toBe('/controle');
  });
  it('recusa outros sites e caminhos estranhos', () => {
    for (const ruim of ['https://golpe.com', '//golpe.com', '/minha-loja/../x', '/chapa-do-tonho', '/minha-loja/a?b=1', '', undefined, null]) {
      expect(destinoSeguro(ruim)).toBe('/minha-loja');
    }
  });
});

describe('item enviado pelo lojista', () => {
  it('só o nome é obrigatório; descrição vazia vira null; foto não informada não mexe', () => {
    const r = esquemaItemEntrada.parse({ ...itemBase, preco: null, categoria: null });
    expect(r.descricao).toBeNull();
    expect(r.foto).toBeUndefined();
    expect(esquemaItemEntrada.safeParse({ ...itemBase, nome: '   ' }).success).toBe(false);
  });
  it('promoção precisa de preço promocional menor que o normal', () => {
    expect(esquemaItemEntrada.safeParse({ ...itemBase, promocao: true }).success).toBe(false);
    expect(esquemaItemEntrada.safeParse({ ...itemBase, promocao: true, precoPromocional: 29 }).success).toBe(false);
    expect(esquemaItemEntrada.safeParse({ ...itemBase, promocao: true, precoPromocional: 24.9 }).success).toBe(true);
    // Combo sem "preço normal": só o preço da promoção
    expect(esquemaItemEntrada.safeParse({ ...itemBase, preco: null, promocao: true, precoPromocional: 40 }).success).toBe(true);
  });
  it('só aceita fotos com o nome gerado pelo painel', () => {
    expect(esquemaItemEntrada.safeParse({ ...itemBase, foto: 'x-bacon-k3j9a2.webp' }).success).toBe(true);
    expect(esquemaItemEntrada.safeParse({ ...itemBase, foto: null }).success).toBe(true);
    for (const ruim of ['../outra-loja/x.webp', 'https://site.com/x.webp', 'x.svg', 'X.webp']) {
      expect(esquemaItemEntrada.safeParse({ ...itemBase, foto: ruim }).success).toBe(false);
    }
  });
  it('não aceita preço negativo', () => {
    expect(esquemaItemEntrada.safeParse({ ...itemBase, preco: -1 }).success).toBe(false);
  });
});

describe('dados da loja enviados pelo lojista', () => {
  const base = {
    nome: 'Chapa do Tonho',
    descricao: '',
    horario: '',
    endereco: '',
    instagram: '',
    whatsapp: '(62) 99860-2840',
    aceitaEntrega: true,
    aceitaRetirada: true,
    taxaEntrega: null,
    aceitaPix: true,
    aceitaDinheiro: true,
    aceitaCartao: false,
    chavePix: '',
    pedeData: false,
  };
  it('aceita o WhatsApp do jeito que a pessoa digitar e guarda só os números com 55', () => {
    expect(esquemaDadosLoja.parse(base).whatsapp).toBe('5562998602840');
    expect(esquemaDadosLoja.parse({ ...base, whatsapp: '+55 62 99860-2840' }).whatsapp).toBe('5562998602840');
  });
  it('recusa WhatsApp sem DDD', () => {
    expect(esquemaDadosLoja.safeParse({ ...base, whatsapp: '99860-2840' }).success).toBe(false);
  });
  it('campos opcionais vazios viram null', () => {
    const r = esquemaDadosLoja.parse(base);
    expect([r.descricao, r.horario, r.endereco, r.instagram, r.chavePix]).toEqual([null, null, null, null, null]);
  });
});
