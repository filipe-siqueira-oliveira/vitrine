import { describe, expect, it } from 'vitest';
import { TEXTOS_PADRAO } from '@/domain/textos';
import { calcularPedido, chaveDaLinha, validarDadosCliente, type DadosCliente } from '@/domain/pedido';
import type { Item, Loja } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { AVISO_TESTE, linkWhatsApp, mensagemContato, mensagemItem, mensagemPedido } from '@/lib/whatsapp/mensagens';
import { renderizarModelo } from '@/lib/whatsapp/modelo';

const NBSP = ' ';

const loja: Loja = {
  slug: 'chapa-do-tonho',
  nome: 'Chapa do Tonho',
  descricao: null,
  logoUrl: null,
  cores: { principal: '#F4B41A', destaque: '#C8102E' },
  whatsapp: '5511900000001',
  instagram: null,
  horario: null,
  endereco: null,
  modoPedido: 'carrinho',
  estilo: 'vibrante',
  entrega: { aceitaEntrega: true, aceitaRetirada: true, taxa: 6 },
  pagamento: { pix: true, dinheiro: true, cartao: true, chavePix: null },
  pedeData: false,
  demonstracao: false,
  mensagens: { item: null, pedidoInicio: null, pedidoFim: null, contato: null },
  textos: TEXTOS_PADRAO,
};

const item = (id: string, nome: string, preco: number | null, extra: Partial<Item> = {}): Item => ({
  id, nome, preco, descricao: null, categoria: null, fotoUrl: null, disponivel: true, emPromocao: false, precoAnterior: null, ordem: 0, opcoes: [], aPartirDe: false, ...extra,
});

const itens = new Map<string, Item>([
  ['a', item('a', 'Smash duplo', 27.9, { emPromocao: true, precoAnterior: 32 })],
  ['b', item('b', 'Molho da casa', null)],
  ['c', item('c', 'Monstro', 44, { disponivel: false })],
]);

const cliente: DadosCliente = {
  nome: 'Mariana', recebimento: 'entrega', endereco: 'Rua das Flores, 120\napto 31', pagamento: 'dinheiro', trocoPara: 100, data: null, observacoes: '',
};

describe('renderizarModelo', () => {
  it('substitui variáveis', () => {
    expect(renderizarModelo('Olá, {loja}!', { loja: 'Doces da Ana' })).toBe('Olá, Doces da Ana!');
  });
  it('remove trechos opcionais sem valor, sem deixar "- " sobrando', () => {
    const m = 'Tenho interesse em: {item}[ - {preco}]';
    expect(renderizarModelo(m, { item: 'Bolo', preco: 'R$ 10,00' })).toBe('Tenho interesse em: Bolo - R$ 10,00');
    expect(renderizarModelo(m, { item: 'Bolo', preco: null })).toBe('Tenho interesse em: Bolo');
  });
  it('limpa restos quando a variável vazia está fora dos colchetes', () => {
    expect(renderizarModelo('Quero: {item} - {preco}', { item: 'Bolo' })).toBe('Quero: Bolo');
    expect(renderizarModelo('Quero {item} ({preco}).', { item: 'Bolo' })).toBe('Quero Bolo.');
    expect(renderizarModelo('Oi {cliente}, tudo bem?', {})).toBe('Oi, tudo bem?');
  });
  it('nunca escreve "undefined" ou "null"', () => {
    const r = renderizarModelo('{a} {b} [{c}]', { a: undefined, b: null });
    expect(r).not.toMatch(/undefined|null/);
  });
});

describe('mensagem do modo direto', () => {
  it('usa a mensagem padrão com preço', () => {
    expect(mensagemItem(loja, itens.get('a')!)).toBe(`Olá, Chapa do Tonho! Vi no cardápio e tenho interesse em: Smash duplo - R$${NBSP}27,90`);
  });
  it('item sem preço não deixa sobras', () => {
    expect(mensagemItem(loja, itens.get('b')!)).toBe('Olá, Chapa do Tonho! Vi no cardápio e tenho interesse em: Molho da casa');
  });
  it('respeita a mensagem própria da loja', () => {
    const outra = { ...loja, mensagens: { ...loja.mensagens, item: 'Oi! Orçamento de {item}[ ({preco})], por favor.' } };
    expect(mensagemItem(outra, itens.get('b')!)).toBe('Oi! Orçamento de Molho da casa, por favor.');
  });
  it('gera link do WhatsApp com o texto codificado', () => {
    expect(linkWhatsApp('5511900000001', 'Olá & tchau')).toBe('https://wa.me/5511900000001?text=Ol%C3%A1%20%26%20tchau');
  });
});

describe('cálculo do pedido', () => {
  const linhas = [
    { chave: chaveDaLinha('a', 'sem cebola'), itemId: 'a', escolhas: [], quantidade: 2, observacao: 'sem cebola' },
    { chave: chaveDaLinha('b', ''), itemId: 'b', escolhas: [], quantidade: 1, observacao: '' },
    { chave: chaveDaLinha('c', ''), itemId: 'c', escolhas: [], quantidade: 1, observacao: '' },
    { chave: chaveDaLinha('zzz', ''), itemId: 'zzz', escolhas: [], quantidade: 1, observacao: '' },
  ];

  it('soma itens com preço, marca "a combinar" e separa itens indisponíveis', () => {
    const r = calcularPedido(linhas, itens, loja, 'entrega');
    expect(r.subtotal).toBe(55.8);
    expect(r.temACombinar).toBe(true);
    expect(r.taxaEntrega).toBe(6);
    expect(r.total).toBe(61.8);
    expect(r.quantidadeItens).toBe(3);
    expect(r.indisponiveis.map((l) => l.itemId)).toEqual(['c', 'zzz']);
  });

  it('retirada não cobra taxa; taxa vazia vira "a combinar"', () => {
    expect(calcularPedido(linhas, itens, loja, 'retirada').taxaEntrega).toBeNull();
    const semTaxa = { entrega: { ...loja.entrega, taxa: null } };
    expect(calcularPedido(linhas, itens, semTaxa, 'entrega').taxaEntrega).toBe('a_combinar');
  });

  it('mesma observação com espaços/maiúsculas diferentes é a mesma linha', () => {
    expect(chaveDaLinha('a', ' Sem  Cebola ')).toBe(chaveDaLinha('a', 'sem cebola'));
  });
});

describe('mensagem do pedido', () => {
  it('fica completa, legível e sem sobras', () => {
    const linhas = [
      { chave: '1', itemId: 'a', escolhas: [], quantidade: 2, observacao: 'sem cebola' },
      { chave: '2', itemId: 'b', escolhas: [], quantidade: 1, observacao: '' },
    ];
    const resumo = calcularPedido(linhas, itens, loja, 'entrega');
    const msg = mensagemPedido(loja, resumo, cliente);
    expect(msg).toBe(
      [
        'Olá, Chapa do Tonho! Quero fazer um pedido:',
        '',
        `*2x Smash duplo* — ${formatarPreco(55.8)}`,
        '   _Obs.: sem cebola_',
        '*1x Molho da casa* — a combinar',
        '',
        `Subtotal: ${formatarPreco(55.8)}`,
        `Taxa de entrega: ${formatarPreco(6)}`,
        `*Total: ${formatarPreco(61.8)}*`,
        '_Há itens com valor a combinar._',
        '',
        '*Nome:* Mariana',
        '*Receber:* Entrega',
        '*Endereço:* Rua das Flores, 120, apto 31',
        `*Pagamento:* Dinheiro (troco para ${formatarPreco(100)})`,
        '',
        'Obrigado!',
      ].join('\n'),
    );
    expect(msg).not.toMatch(/undefined|null|NaN/);
  });

  it('pedido só com itens sem preço mostra total a combinar, com data e observações', () => {
    const resumo = calcularPedido([{ chave: '1', itemId: 'b', escolhas: [], quantidade: 3, observacao: '' }], itens, loja, 'retirada');
    const msg = mensagemPedido({ ...loja, mensagens: { ...loja.mensagens, pedidoFim: '' } }, resumo, {
      ...cliente, recebimento: 'retirada', pagamento: 'pix', trocoPara: null, data: '2026-12-24', observacoes: 'Para a ceia',
    });
    expect(msg).toContain('*Total: a combinar*');
    expect(msg).not.toContain('Há itens com valor a combinar');
    expect(msg).toContain('*Receber:* Retirada na loja');
    expect(msg).toContain('*Data desejada:* 24/12/2026 (quinta-feira)');
    expect(msg).toContain('*Observações:* Para a ceia');
    expect(msg).not.toContain('Subtotal');
  });
});

describe('validação da finalização', () => {
  it('exige nome, recebimento, endereço na entrega e forma de pagamento', () => {
    const vazio: DadosCliente = { nome: ' ', recebimento: null, endereco: '', pagamento: null, trocoPara: null, data: null, observacoes: '' };
    expect(Object.keys(validarDadosCliente(vazio, loja)).sort()).toEqual(['nome', 'pagamento', 'recebimento']);
    expect(validarDadosCliente({ ...vazio, nome: 'Ana', recebimento: 'entrega', pagamento: 'pix' }, loja)).toEqual({ endereco: 'Digite o endereço de entrega.' });
  });
  it('se a loja só faz retirada, não pergunta', () => {
    const soRetirada = { ...loja, entrega: { aceitaEntrega: false, aceitaRetirada: true, taxa: null } };
    expect(validarDadosCliente({ ...cliente, recebimento: null, endereco: '' }, soRetirada)).toEqual({});
  });
});

describe('prévia de demonstração', () => {
  const previa = { ...loja, demonstracao: true };
  it('marca pedido, item e contato como teste, para a loja não preparar nada por engano', () => {
    const resumo = calcularPedido([{ chave: 'a', itemId: 'a', escolhas: [], quantidade: 1, observacao: '' }], itens, previa, 'entrega');
    expect(mensagemPedido(previa, resumo, cliente).startsWith(`${AVISO_TESTE}\n\n`)).toBe(true);
    expect(mensagemItem(previa, itens.get('a')!).startsWith(AVISO_TESTE)).toBe(true);
    expect(mensagemContato(previa).startsWith(AVISO_TESTE)).toBe(true);
  });
  it('loja de verdade não recebe o aviso', () => {
    expect(mensagemContato(loja)).not.toContain(AVISO_TESTE);
  });
});
