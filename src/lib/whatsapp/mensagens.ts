/**
 * Monta as mensagens que vão para o WhatsApp da loja.
 * Usa *negrito* e _itálico_ do WhatsApp para ficar fácil de ler no celular do lojista.
 */
import { descreverEscolhas } from '@/domain/opcoes';
import type { DadosCliente, ResumoPedido } from '@/domain/pedido';
import type { Item, Loja } from '@/domain/tipos';
import { formatarData, formatarPreco } from '@/lib/formatar';
import { MENSAGENS_PADRAO } from './mensagens-padrao';
import { renderizarModelo } from './modelo';

const NOMES_PAGAMENTO = { pix: 'Pix', dinheiro: 'Dinheiro', cartao: 'Cartão' } as const;

/** Link que abre a conversa no WhatsApp com a mensagem já escrita. */
export function linkWhatsApp(numero: string, mensagem?: string): string {
  const digitos = numero.replace(/\D/g, '');
  return `https://wa.me/${digitos}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
}

/**
 * Numa prévia de demonstração, a mensagem chega no WhatsApp verdadeiro da loja.
 * O aviso no começo evita que a equipe prepare um pedido de teste por engano.
 */
export const AVISO_TESTE = '_(Teste pela prévia do cardápio digital)_';
function marcarTeste(loja: Loja, texto: string): string {
  return loja.demonstracao ? `${AVISO_TESTE}\n\n${texto}` : texto;
}

/** Modo direto: mensagem sobre um item. */
export function mensagemItem(loja: Loja, item: Item): string {
  return marcarTeste(
    loja,
    renderizarModelo(loja.mensagens.item ?? MENSAGENS_PADRAO.item, {
      loja: loja.nome,
      item: item.nome,
      preco: item.preco !== null ? formatarPreco(item.preco) : null,
      categoria: item.categoria,
    }),
  );
}

/** Botão de contato geral. */
export function mensagemContato(loja: Loja): string {
  return marcarTeste(loja, renderizarModelo(loja.mensagens.contato ?? MENSAGENS_PADRAO.contato, { loja: loja.nome }));
}

/** Pedido completo do modo carrinho. */
export function mensagemPedido(loja: Loja, resumo: ResumoPedido, cliente: DadosCliente): string {
  const vars = { loja: loja.nome, cliente: cliente.nome.trim() };
  const blocos: string[] = [];

  blocos.push(renderizarModelo(loja.mensagens.pedidoInicio ?? MENSAGENS_PADRAO.pedidoInicio, vars));

  // Itens
  blocos.push(
    resumo.linhas
      .map((l) => {
        const valor = l.total === null ? 'a combinar' : formatarPreco(l.total);
        const escolhas = l.item.opcoes.length ? `\n   ${descreverEscolhas(l.item.opcoes, l.escolhas)}` : '';
        const obs = l.observacao.trim() ? `\n   _Obs.: ${l.observacao.trim()}_` : '';
        return `*${l.quantidade}x ${l.item.nome}* — ${valor}${escolhas}${obs}`;
      })
      .join('\n'),
  );

  // Totais
  const totais: string[] = [];
  const temTaxa = resumo.taxaEntrega !== null;
  if (temTaxa) totais.push(`Subtotal: ${formatarPreco(resumo.subtotal)}`);
  if (resumo.taxaEntrega === 'a_combinar') totais.push('Taxa de entrega: a combinar');
  else if (typeof resumo.taxaEntrega === 'number') {
    totais.push(`Taxa de entrega: ${resumo.taxaEntrega === 0 ? 'grátis' : formatarPreco(resumo.taxaEntrega)}`);
  }
  const semNenhumPreco = resumo.linhas.every((l) => l.total === null) && typeof resumo.taxaEntrega !== 'number';
  totais.push(semNenhumPreco ? '*Total: a combinar*' : `*Total: ${formatarPreco(resumo.total)}*`);
  if (resumo.temACombinar && !semNenhumPreco) totais.push('_Há itens com valor a combinar._');
  blocos.push(totais.join('\n'));

  // Dados do cliente
  const dados: string[] = [`*Nome:* ${cliente.nome.trim()}`];
  if (cliente.recebimento === 'entrega') {
    dados.push('*Receber:* Entrega');
    if (cliente.endereco.trim()) dados.push(`*Endereço:* ${cliente.endereco.trim().replace(/\s*\n\s*/g, ', ')}`);
  } else if (cliente.recebimento === 'retirada') {
    dados.push('*Receber:* Retirada na loja');
  }
  if (cliente.pagamento) {
    let pagamento: string = NOMES_PAGAMENTO[cliente.pagamento];
    if (cliente.pagamento === 'dinheiro') {
      pagamento += cliente.trocoPara ? ` (troco para ${formatarPreco(cliente.trocoPara)})` : ' (não precisa de troco)';
    }
    if (cliente.pagamento === 'cartao') {
      pagamento += cliente.recebimento === 'retirada' ? ' na retirada' : ' na entrega';
    }
    dados.push(`*Pagamento:* ${pagamento}`);
  }
  if (cliente.data) dados.push(`*Data desejada:* ${formatarData(cliente.data)}`);
  if (cliente.observacoes.trim()) dados.push(`*Observações:* ${cliente.observacoes.trim()}`);
  blocos.push(dados.join('\n'));

  const fim = renderizarModelo(loja.mensagens.pedidoFim ?? MENSAGENS_PADRAO.pedidoFim, vars);
  if (fim) blocos.push(fim);

  return marcarTeste(loja, blocos.filter(Boolean).join('\n\n'));
}
