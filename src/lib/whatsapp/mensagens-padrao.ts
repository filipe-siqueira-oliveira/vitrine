/**
 * MENSAGENS PADRÃO do WhatsApp (valem para todas as lojas).
 *
 * Cada loja pode ter a sua própria versão nas colunas msg_item, msg_pedido_inicio,
 * msg_pedido_fim e msg_contato da tabela `lojas` (o lojista muda pelo painel, na aba
 * "Mensagens e textos"). Coluna null = usa a daqui; texto vazio = a loja não quer
 * essa mensagem.
 *
 * Variáveis disponíveis:
 *   item           → {loja} {item} {preco} {categoria}
 *   pedidoInicio   → {loja} {cliente}
 *   pedidoFim      → {loja} {cliente}
 *   contato        → {loja}
 * Trechos entre [ ] só aparecem se as variáveis de dentro tiverem valor.
 */
export const MENSAGENS_PADRAO = {
  item: 'Olá, {loja}! Vi no cardápio e tenho interesse em: {item}[ - {preco}]',
  pedidoInicio: 'Olá, {loja}! Quero fazer um pedido:',
  pedidoFim: 'Obrigado!',
  contato: 'Olá, {loja}! Vim pelo cardápio e queria tirar uma dúvida.',
} as const;
