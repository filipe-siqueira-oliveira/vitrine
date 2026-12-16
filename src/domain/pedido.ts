/**
 * Regras do pedido (puras, sem tela): linhas, totais, itens "a combinar" e taxa de entrega.
 * O pedido guarda só item + escolhas + quantidade + observação; o preço vem SEMPRE do
 * cardápio atual.
 */
import { escolhasValidas, precoComEscolhas } from './opcoes';
import type { Item, Loja } from './tipos';

export interface LinhaPedido {
  /** Mesmo item com escolhas ou observações diferentes vira linhas diferentes */
  chave: string;
  itemId: string;
  /** Uma escolha por grupo de opções, na ordem dos grupos. Vazio = item sem opções. */
  escolhas: string[];
  quantidade: number;
  observacao: string;
}

export interface LinhaCalculada extends LinhaPedido {
  item: Item;
  /** null = a combinar */
  total: number | null;
}

export type Recebimento = 'entrega' | 'retirada';
export type FormaPagamento = 'pix' | 'dinheiro' | 'cartao';

export interface DadosCliente {
  nome: string;
  recebimento: Recebimento | null;
  endereco: string;
  pagamento: FormaPagamento | null;
  trocoPara: number | null;
  data: string | null;
  observacoes: string;
}

export interface ResumoPedido {
  linhas: LinhaCalculada[];
  quantidadeItens: number;
  /** Soma dos itens com preço */
  subtotal: number;
  /** Há pelo menos um item sem preço */
  temACombinar: boolean;
  /** Taxa de entrega: número, 'a_combinar' ou null (sem entrega) */
  taxaEntrega: number | 'a_combinar' | null;
  total: number;
  /** Linhas que não puderam entrar (item saiu do cardápio, esgotou ou as opções mudaram) */
  indisponiveis: LinhaPedido[];
}

export const MAX_QUANTIDADE = 99;

export function chaveDaLinha(itemId: string, observacao: string, escolhas: readonly string[] = []): string {
  const base = `${itemId}::${observacao.trim().toLowerCase().replace(/\s+/g, ' ')}`;
  // Sem escolhas, a chave continua igual à de antes das opções (pedidos já salvos no celular).
  return escolhas.length ? `${base}::${JSON.stringify(escolhas)}` : base;
}

const centavos = (v: number) => Math.round(v * 100) / 100;

export function calcularPedido(
  linhas: LinhaPedido[],
  itensPorId: ReadonlyMap<string, Item>,
  loja: Pick<Loja, 'entrega'>,
  recebimento: Recebimento | null = null,
): ResumoPedido {
  const calculadas: LinhaCalculada[] = [];
  const indisponiveis: LinhaPedido[] = [];

  for (const linha of linhas) {
    const item = itensPorId.get(linha.itemId);
    // Escolhas que não existem mais (a loja mudou as opções) também tiram a linha do pedido.
    if (!item || !item.disponivel || !escolhasValidas(item.opcoes, linha.escolhas)) {
      indisponiveis.push(linha);
      continue;
    }
    const unitario = precoComEscolhas(item, linha.escolhas);
    calculadas.push({ ...linha, item, total: unitario === null ? null : centavos(unitario * linha.quantidade) });
  }

  const subtotal = centavos(calculadas.reduce((s, l) => s + (l.total ?? 0), 0));
  const taxaEntrega =
    recebimento === 'entrega' ? (loja.entrega.taxa === null ? 'a_combinar' : loja.entrega.taxa) : null;

  return {
    linhas: calculadas,
    quantidadeItens: calculadas.reduce((s, l) => s + l.quantidade, 0),
    subtotal,
    temACombinar: calculadas.some((l) => l.total === null),
    taxaEntrega,
    total: centavos(subtotal + (typeof taxaEntrega === 'number' ? taxaEntrega : 0)),
    indisponiveis,
  };
}

/** Quais formas de receber e pagar a loja oferece (na ordem de exibição). */
export function opcoesDaLoja(loja: Pick<Loja, 'entrega' | 'pagamento'>) {
  const recebimentos: Recebimento[] = [];
  if (loja.entrega.aceitaEntrega) recebimentos.push('entrega');
  if (loja.entrega.aceitaRetirada) recebimentos.push('retirada');
  const pagamentos: FormaPagamento[] = [];
  if (loja.pagamento.pix) pagamentos.push('pix');
  if (loja.pagamento.dinheiro) pagamentos.push('dinheiro');
  if (loja.pagamento.cartao) pagamentos.push('cartao');
  return { recebimentos, pagamentos };
}

export type ErrosCliente = Partial<Record<'nome' | 'recebimento' | 'endereco' | 'pagamento' | 'trocoPara', string>>;

/** Valida o formulário de finalização conforme o que a loja aceita. */
export function validarDadosCliente(dados: DadosCliente, loja: Pick<Loja, 'entrega' | 'pagamento'>, resumo?: ResumoPedido): ErrosCliente {
  const erros: ErrosCliente = {};
  const { recebimentos, pagamentos } = opcoesDaLoja(loja);
  if (!dados.nome.trim()) erros.nome = 'Digite seu nome para a loja saber de quem é o pedido.';
  if (recebimentos.length > 1 && !dados.recebimento) erros.recebimento = 'Escolha entrega ou retirada.';
  const recebimento = dados.recebimento ?? (recebimentos.length === 1 ? recebimentos[0] : null);
  if (recebimento === 'entrega' && !dados.endereco.trim()) erros.endereco = 'Digite o endereço de entrega.';
  if (pagamentos.length > 0 && !dados.pagamento) erros.pagamento = 'Escolha como vai pagar.';
  if (dados.pagamento === 'dinheiro' && dados.trocoPara !== null && resumo && !resumo.temACombinar && dados.trocoPara < resumo.total) {
    erros.trocoPara = 'O valor do troco precisa ser maior que o total do pedido.';
  }
  return erros;
}
