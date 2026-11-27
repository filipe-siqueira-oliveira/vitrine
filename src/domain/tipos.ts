/**
 * Tipos do domínio: o formato "limpo" dos dados que as telas usam.
 * (Os tipos crus do banco ficam em src/types/database.ts, gerados automaticamente.)
 */

export type ModoPedido = 'carrinho' | 'direto';

/** Jeito de desenhar o cardápio: lanchonete (vibrante) ou doceria/café (elegante). */
export type EstiloVisual = 'vibrante' | 'elegante';

export interface Loja {
  slug: string;
  nome: string;
  descricao: string | null;
  logoUrl: string | null;
  cores: { principal: string; destaque: string | null };
  whatsapp: string;
  instagram: string | null;
  horario: string | null;
  endereco: string | null;
  modoPedido: ModoPedido;
  estilo: EstiloVisual;
  entrega: {
    aceitaEntrega: boolean;
    aceitaRetirada: boolean;
    /** null = taxa a combinar */
    taxa: number | null;
  };
  pagamento: {
    pix: boolean;
    dinheiro: boolean;
    cartao: boolean;
    chavePix: string | null;
  };
  pedeData: boolean;
  /** Prévia para vender: sem Google, com aviso de prévia e pedidos marcados como teste */
  demonstracao: boolean;
  /** Modelos de mensagem da loja (null = usa o padrão) */
  mensagens: {
    item: string | null;
    pedidoInicio: string | null;
    pedidoFim: string | null;
    contato: string | null;
  };
}

export interface Item {
  id: string;
  nome: string;
  descricao: string | null;
  categoria: string | null;
  fotoUrl: string | null;
  disponivel: boolean;
  emPromocao: boolean;
  /** Preço que vale no pedido (o promocional, se houver). null = sob consulta */
  preco: number | null;
  /** Preço antigo para mostrar riscado (só quando é maior que o promocional) */
  precoAnterior: number | null;
  ordem: number;
}

export interface Secao {
  /** Âncora usada na navegação (#smash-burgers) */
  id: string;
  /** null quando a loja não usa categorias (lista única) */
  titulo: string | null;
  itens: Item[];
}

export interface Cardapio {
  loja: Loja;
  promocoes: Item[];
  secoes: Secao[];
  usaCategorias: boolean;
}

export interface ProblemaDados {
  loja: string;
  tabela: 'lojas' | 'categorias' | 'itens';
  id: string;
  nome: string;
  problemas: string[];
}
