import { describe, expect, it } from 'vitest';
import { TEXTOS_PADRAO } from '@/domain/textos';
import { deEdicao, paraEdicao } from '@/components/lojista/opcoesEdicao';
import { esquemaItemEntrada } from '@/data/esquemas/lojista';
import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { descreverEscolhas, escolhasIniciais, escolhasValidas, normalizarOpcoes, precoComEscolhas } from '@/domain/opcoes';
import { calcularPedido, chaveDaLinha, type DadosCliente, type LinhaPedido } from '@/domain/pedido';
import type { GrupoOpcoes, Item, Loja } from '@/domain/tipos';
import { mensagemPedido } from '@/lib/whatsapp/mensagens';

const NBSP = '\u00A0';

// Como a Catleia cadastra a Cesta Pequena
const opcoesCesta: GrupoOpcoes[] = [
  { titulo: 'Bebida', escolhas: [{ nome: 'Suco de uva integral', acrescimo: 0 }, { nome: 'Mini espumante', acrescimo: 10 }] },
  { titulo: 'Panetone', escolhas: [{ nome: 'Mini panetone', acrescimo: 0 }, { nome: 'Mini chocotone', acrescimo: 0 }] },
];

describe('preço com opções', () => {
  it('mostra "a partir de" o preço da escolha mais barata', () => {
    const r = normalizarOpcoes(60, null, opcoesCesta);
    expect(r.preco).toBe(60);
    expect(r.aPartirDe).toBe(true);
    expect(r.opcoes[0].escolhas.map((e) => e.acrescimo)).toEqual([0, 10]);
  });

  it('acréscimo que vale para todas as escolhas entra no preço e some o "a partir de"', () => {
    const r = normalizarOpcoes(100, 120, [{ titulo: 'Tamanho', escolhas: [{ nome: 'M', acrescimo: 5 }, { nome: 'G', acrescimo: 5 }] }]);
    expect(r.preco).toBe(105);
    expect(r.precoAnterior).toBe(125);
    expect(r.aPartirDe).toBe(false);
    expect(r.opcoes[0].escolhas.map((e) => e.acrescimo)).toEqual([0, 0]);
  });

  it('acréscimo mínimo acima de zero: o preço sobe e os outros contam a partir dele', () => {
    const r = normalizarOpcoes(20, null, [{ titulo: 'Tamanho', escolhas: [{ nome: 'G', acrescimo: 8 }, { nome: 'M', acrescimo: 3 }] }]);
    expect(r.preco).toBe(23);
    expect(r.opcoes[0].escolhas).toEqual([{ nome: 'G', acrescimo: 5 }, { nome: 'M', acrescimo: 0 }]);
  });

  it('sem preço (sob consulta) continua sob consulta', () => {
    const r = normalizarOpcoes(null, null, opcoesCesta);
    expect(r.preco).toBeNull();
    expect(r.aPartirDe).toBe(false);
  });

  it('soma os acréscimos das escolhas feitas', () => {
    const item = { preco: 60, opcoes: opcoesCesta };
    expect(precoComEscolhas(item, ['Suco de uva integral', 'Mini panetone'])).toBe(60);
    expect(precoComEscolhas(item, ['Mini espumante', 'Mini chocotone'])).toBe(70);
    expect(precoComEscolhas({ preco: null, opcoes: opcoesCesta }, ['Mini espumante', 'Mini panetone'])).toBeNull();
  });

  it('começa com a primeira escolha de cada grupo e confere escolhas que não existem mais', () => {
    expect(escolhasIniciais(opcoesCesta)).toEqual(['Suco de uva integral', 'Mini panetone']);
    expect(escolhasValidas(opcoesCesta, ['Mini espumante', 'Mini chocotone'])).toBe(true);
    expect(escolhasValidas(opcoesCesta, ['Champanhe', 'Mini chocotone'])).toBe(false);
    expect(escolhasValidas(opcoesCesta, ['Mini espumante'])).toBe(false);
    expect(escolhasValidas([], [])).toBe(true);
    expect(descreverEscolhas(opcoesCesta, ['Mini espumante', 'Mini chocotone'])).toBe('Bebida: Mini espumante · Panetone: Mini chocotone');
  });
});

/* ------------------------------ leitura do banco ------------------------------ */

const lojaCrua = {
  id: 'l1', slug: 'catleia', nome: 'Catleia', descricao: null, logo: null, cor_principal: '#B4C6A5', cor_destaque: '#6B1022',
  whatsapp: '5562984230373', instagram: null, horario: null, endereco: null, modo_pedido: 'carrinho',
  aceita_entrega: true, aceita_retirada: true, taxa_entrega: null, aceita_pix: true, aceita_dinheiro: true, aceita_cartao: true,
  chave_pix: null, pede_data: false, msg_item: null, msg_pedido_inicio: null, msg_pedido_fim: null, msg_contato: null,
};
const itemCru = (opcoes: unknown, extra: Record<string, unknown> = {}) => ({
  id: 'i1', nome: 'Cesta Pequena', categoria: null, descricao: null, preco: 60, preco_promocional: null, promocao: false,
  foto: null, ordem: 1, disponivel: true, opcoes, ...extra,
});
const ler = (opcoes: unknown, extra?: Record<string, unknown>) =>
  validarCardapio({ ...lojaCrua, categorias: [], itens: [itemCru(opcoes, extra)] });

describe('opções lidas do banco', () => {
  it('aceita o formato do Table Editor (acréscimo opcional)', () => {
    const r = ler([
      { titulo: 'Bebida', escolhas: [{ nome: 'Suco de uva integral' }, { nome: 'Mini espumante', acrescimo: 10 }] },
      { titulo: 'Panetone', escolhas: [{ nome: 'Mini panetone' }, { nome: 'Mini chocotone' }] },
    ]);
    expect(r.problemas).toEqual([]);
    const item = r.cardapio!.secoes[0].itens[0];
    expect(item.opcoes).toEqual(opcoesCesta);
    expect(item.aPartirDe).toBe(true);
    expect(item.preco).toBe(60);
  });

  it('vazio ou nulo = item sem opções', () => {
    for (const vazio of [[], null, undefined]) {
      const item = ler(vazio).cardapio!.secoes[0].itens[0];
      expect(item.opcoes).toEqual([]);
      expect(item.aPartirDe).toBe(false);
    }
  });

  it('formato errado vira um problema claro e o item não aparece (para não vender com preço errado)', () => {
    const casos: [unknown, string][] = [
      [[{ titulo: 'Bebida', escolhas: [{ nome: 'Espumante', acrescimo: '10' }] }], 'valor a mais precisa ser um número'],
      [[{ titulo: '', escolhas: [{ nome: 'Suco' }] }], 'dê um nome a cada grupo'],
      [[{ titulo: 'Bebida', escolhas: [] }], 'pelo menos uma escolha'],
      [[{ titulo: 'Bebida', escolhas: [{ nome: 'Suco' }, { nome: 'suco' }] }], 'aparece duas vezes'],
      [{ titulo: 'Bebida' }, 'lista de grupos'],
    ];
    for (const [opcoes, trecho] of casos) {
      const r = ler(opcoes);
      expect(r.cardapio!.secoes.flatMap((s) => s.itens)).toHaveLength(0);
      expect(r.problemas[0].problemas.join(' ')).toContain(trecho);
    }
  });
});

/* --------------------------------- pedido --------------------------------- */

const loja: Loja = {
  slug: 'catleia', nome: 'Catleia', descricao: null, logoUrl: null, cores: { principal: '#B4C6A5', destaque: '#6B1022' },
  whatsapp: '5562984230373', instagram: null, horario: null, endereco: null, modoPedido: 'carrinho', estilo: 'elegante',
  entrega: { aceitaEntrega: false, aceitaRetirada: true, taxa: null }, pagamento: { pix: true, dinheiro: false, cartao: false, chavePix: null },
  pedeData: false, demonstracao: false, mensagens: { item: null, pedidoInicio: null, pedidoFim: null, contato: null }, textos: TEXTOS_PADRAO,
};
const cesta: Item = {
  id: 'c', nome: 'Cesta Pequena', descricao: null, categoria: null, fotoUrl: null, disponivel: true, emPromocao: false,
  preco: 60, precoAnterior: null, ordem: 1, opcoes: opcoesCesta, aPartirDe: true,
};
const itens = new Map([['c', cesta]]);
const linha = (escolhas: string[], quantidade = 1, observacao = ''): LinhaPedido => ({
  chave: chaveDaLinha('c', observacao, escolhas), itemId: 'c', escolhas, quantidade, observacao,
});

describe('pedido com opções', () => {
  it('cobra o acréscimo da escolha', () => {
    const r = calcularPedido([linha(['Mini espumante', 'Mini chocotone'], 2), linha(['Suco de uva integral', 'Mini panetone'])], itens, loja);
    expect(r.linhas.map((l) => l.total)).toEqual([140, 60]);
    expect(r.total).toBe(200);
  });

  it('escolhas diferentes do mesmo item viram linhas diferentes; sem escolhas, a chave é a de antes', () => {
    expect(chaveDaLinha('c', '', ['Mini espumante', 'Mini panetone'])).not.toBe(chaveDaLinha('c', '', ['Suco de uva integral', 'Mini panetone']));
    expect(chaveDaLinha('a', 'Sem  cebola')).toBe('a::sem cebola');
  });

  it('se a loja mudar as opções, a linha sai do pedido em vez de cobrar errado', () => {
    const r = calcularPedido([linha(['Champanhe', 'Mini panetone']), linha([])], itens, loja);
    expect(r.linhas).toHaveLength(0);
    expect(r.indisponiveis).toHaveLength(2);
  });

  it('a mensagem do WhatsApp mostra as escolhas embaixo do item', () => {
    const cliente: DadosCliente = { nome: 'Ana', recebimento: 'retirada', endereco: '', pagamento: 'pix', trocoPara: null, data: null, observacoes: '' };
    const resumo = calcularPedido([linha(['Mini espumante', 'Mini chocotone'], 1, 'Com cartão de presente')], itens, loja, 'retirada');
    const msg = mensagemPedido(loja, resumo, cliente);
    expect(msg).toContain(
      `*1x Cesta Pequena* — R$${NBSP}70,00\n   Bebida: Mini espumante · Panetone: Mini chocotone\n   _Obs.: Com cartão de presente_`,
    );
  });
});

/* ------------------------------ painel do lojista ------------------------------ */

describe('opções no painel', () => {
  const itemBase = {
    nome: 'Cesta Pequena', descricao: '', preco: 60, categoria: null, disponivel: true, visivel: true, promocao: false, precoPromocional: null,
  };

  it('converte os campos: ignora linhas em branco, lê "10,00" e acréscimo vazio vira zero', () => {
    const r = deEdicao([
      { titulo: ' Bebida ', escolhas: [{ nome: 'Suco de uva integral', acrescimo: '' }, { nome: 'Mini espumante', acrescimo: '10,00' }, { nome: ' ', acrescimo: '' }] },
      { titulo: '', escolhas: [{ nome: '', acrescimo: '' }, { nome: '', acrescimo: '' }] },
    ]);
    expect(r).toEqual({ ok: true, opcoes: [{ titulo: 'Bebida', escolhas: [{ nome: 'Suco de uva integral', acrescimo: 0 }, { nome: 'Mini espumante', acrescimo: 10 }] }] });
  });

  it('valor a mais escrito errado dá uma mensagem clara', () => {
    const r = deEdicao([{ titulo: 'Bebida', escolhas: [{ nome: 'Espumante', acrescimo: 'dez' }] }]);
    expect(r).toEqual({ ok: false, erro: expect.stringContaining('“Espumante” não está certo') });
  });

  it('abre no editor o que está salvo, e avisa quando o formato está errado', () => {
    expect(paraEdicao([{ titulo: 'Bebida', escolhas: [{ nome: 'Suco' }, { nome: 'Espumante', acrescimo: 10 }] }])).toEqual({
      valido: true,
      grupos: [{ titulo: 'Bebida', escolhas: [{ nome: 'Suco', acrescimo: '' }, { nome: 'Espumante', acrescimo: '10,00' }] }],
    });
    expect(paraEdicao('qualquer coisa')).toEqual({ valido: false, grupos: [] });
  });

  it('o servidor recusa grupo sem nome ou escolha repetida, com frase para o lojista', () => {
    const semNome = esquemaItemEntrada.safeParse({ ...itemBase, opcoes: [{ titulo: '', escolhas: [{ nome: 'Suco' }] }] });
    expect(semNome.success).toBe(false);
    expect(semNome.error!.issues[0].message).toBe('Opções: dê um nome a cada grupo (ex: Bebida).');

    const repetida = esquemaItemEntrada.safeParse({ ...itemBase, opcoes: [{ titulo: 'Bebida', escolhas: [{ nome: 'Suco' }, { nome: 'Suco' }] }] });
    expect(repetida.error!.issues[0].message).toBe('Opções: “Suco” aparece duas vezes em “Bebida”.');

    expect(esquemaItemEntrada.safeParse({ ...itemBase, opcoes: [] }).success).toBe(true);
    expect(esquemaItemEntrada.safeParse(itemBase).data!.opcoes).toBeUndefined();
  });
});
