/**
 * Aba "Início" do painel: o que ainda falta para o cardápio ficar completo e um resumo do
 * dia (à venda, esgotados, promoções). Só olha os dados; quem mostra é o InicioLoja.
 */
import type { ModoPedido } from './tipos';

export type AbaPainel = 'itens' | 'categorias' | 'dados' | 'aparencia' | 'mensagens';

export interface Pendencia {
  chave: string;
  /** O que fazer (quando falta) */
  titulo: string;
  /** Como está agora, ou por que vale a pena */
  detalhe: string;
  feito: boolean;
  aba: AbaPainel;
}

interface LojaParaConferir {
  logo: string | null;
  descricao: string | null;
  horario: string | null;
  endereco: string | null;
  whatsapp: string | null;
  modo_pedido: ModoPedido;
  aceita_entrega: boolean;
  aceita_retirada: boolean;
  aceita_pix: boolean;
  aceita_dinheiro: boolean;
  aceita_cartao: boolean;
  chave_pix: string | null;
}

interface ItemParaConferir {
  foto: string | null;
  visivel: boolean;
  disponivel: boolean;
  promocao: boolean;
}

const preenchido = (v: string | null) => !!v?.trim();
const plural = (n: number, um: string, varios: string) => (n === 1 ? `1 ${um}` : `${n} ${varios}`);

/** A partir de quantos itens vale separar em categorias. */
export const ITENS_PARA_CATEGORIAS = 8;

export function pendenciasDaLoja(loja: LojaParaConferir, itens: ItemParaConferir[], qtdCategorias: number): Pendencia[] {
  const noCardapio = itens.filter((i) => i.visivel);
  const comFoto = noCardapio.filter((i) => preenchido(i.foto)).length;
  const carrinho = loja.modo_pedido === 'carrinho';
  const lista: Pendencia[] = [];

  lista.push({
    chave: 'whatsapp',
    titulo: 'Coloque o WhatsApp que recebe os pedidos',
    detalhe: preenchido(loja.whatsapp) ? 'Os pedidos chegam no seu WhatsApp.' : 'Sem ele, os pedidos não chegam em você.',
    feito: preenchido(loja.whatsapp),
    aba: 'dados',
  });

  lista.push({
    chave: 'itens',
    titulo: 'Cadastre o que você vende',
    detalhe: noCardapio.length
      ? `${plural(noCardapio.length, 'item aparece', 'itens aparecem')} no cardápio.`
      : 'O cardápio ainda está vazio para os clientes.',
    feito: noCardapio.length > 0,
    aba: 'itens',
  });

  if (noCardapio.length) {
    lista.push({
      chave: 'fotos',
      titulo: 'Coloque foto nos itens',
      detalhe:
        comFoto === noCardapio.length
          ? 'Todos os itens têm foto.'
          : `${comFoto} de ${noCardapio.length} itens têm foto. Item com foto vende mais.`,
      feito: comFoto === noCardapio.length,
      aba: 'itens',
    });
  }

  lista.push({
    chave: 'logo',
    titulo: 'Coloque o logo da loja',
    detalhe: preenchido(loja.logo)
      ? 'O logo aparece no topo, na aba do navegador e no link compartilhado.'
      : 'Sem logo, o cardápio mostra as iniciais da loja.',
    feito: preenchido(loja.logo),
    aba: 'dados',
  });

  const sobre = preenchido(loja.descricao) && preenchido(loja.horario);
  lista.push({
    chave: 'sobre',
    titulo: 'Conte sobre a loja e o horário',
    detalhe: sobre ? 'Descrição e horário aparecem no topo.' : 'Uma frase sobre a loja e o horário de funcionamento ajudam o cliente.',
    feito: sobre,
    aba: 'dados',
  });

  if (qtdCategorias === 0 && noCardapio.length >= ITENS_PARA_CATEGORIAS) {
    lista.push({
      chave: 'categorias',
      titulo: 'Separe o cardápio em categorias',
      detalhe: 'Com muitos itens, seções como “Lanches” e “Bebidas” ajudam o cliente a achar.',
      feito: false,
      aba: 'categorias',
    });
  }

  if (carrinho) {
    const recebe = loja.aceita_entrega || loja.aceita_retirada;
    lista.push({
      chave: 'receber',
      titulo: 'Diga se faz entrega ou retirada',
      detalhe: recebe
        ? [loja.aceita_entrega && 'Faz entrega', loja.aceita_retirada && 'cliente pode retirar'].filter(Boolean).join(' e ') + '.'
        : 'O cliente ainda não tem como escolher.',
      feito: recebe,
      aba: 'dados',
    });

    if (loja.aceita_retirada) {
      lista.push({
        chave: 'endereco',
        titulo: 'Coloque o endereço para quem vai buscar',
        detalhe: preenchido(loja.endereco) ? 'O endereço aparece no topo do cardápio.' : 'Quem escolhe retirar precisa saber onde.',
        feito: preenchido(loja.endereco),
        aba: 'dados',
      });
    }

    const algumPagamento = loja.aceita_pix || loja.aceita_dinheiro || loja.aceita_cartao;
    const faltaChave = loja.aceita_pix && !preenchido(loja.chave_pix);
    lista.push({
      chave: 'pagamento',
      titulo: faltaChave && algumPagamento ? 'Coloque sua chave Pix' : 'Escolha as formas de pagamento',
      detalhe: !algumPagamento
        ? 'O cliente ainda não tem como escolher.'
        : faltaChave
          ? 'Com a chave, o cliente copia na hora de pagar.'
          : 'O cliente escolhe como vai pagar.',
      feito: algumPagamento && !faltaChave,
      aba: 'dados',
    });
  }

  return lista;
}

/** Números do dia para a aba Início. */
export function resumoItens(itens: ItemParaConferir[]) {
  const noCardapio = itens.filter((i) => i.visivel);
  return {
    aVenda: noCardapio.filter((i) => i.disponivel).length,
    esgotados: noCardapio.filter((i) => !i.disponivel).length,
    emPromocao: noCardapio.filter((i) => i.promocao && i.disponivel).length,
    escondidos: itens.length - noCardapio.length,
  };
}
