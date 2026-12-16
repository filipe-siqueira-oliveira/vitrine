'use client';
/** O que acontece ao tocar num item, conforme o modo de pedido da loja. */
import { mostrarAviso } from '@/components/ui';
import type { Item } from '@/domain/tipos';
import { linkWhatsApp, mensagemItem } from '@/lib/whatsapp/mensagens';
import { useCardapio } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';

export function useAcoesItem() {
  const { cardapio, store } = useCardapio();
  const abrirItem = useInterface((e) => e.abrirItem);
  const loja = cardapio.loja;

  return {
    modo: loja.modoPedido,
    /** Modo direto: link do WhatsApp com a mensagem sobre o item */
    linkDireto: (item: Item) => linkWhatsApp(loja.whatsapp, mensagemItem(loja, item)),
    abrir: (item: Item) => abrirItem(item.id),
    adicionarRapido: (item: Item) => {
      // Com opções, o cliente precisa escolher: abre a janela do item.
      if (item.opcoes.length) return abrirItem(item.id);
      store.getState().adicionar(item.id, 1, '');
      mostrarAviso(`${item.nome} adicionado ao pedido`);
    },
  };
}
