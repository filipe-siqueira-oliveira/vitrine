'use client';
/**
 * Janelas da página da loja (detalhe do item e pedido). Este arquivo é carregado SOB
 * DEMANDA: é aqui que entra o antd, fora da primeira tela, para a página abrir rápido.
 */
import { ProvedorAntd } from '@/components/ui/antd';
import { JanelaPedido } from '@/components/pedido/JanelaPedido';
import { useCardapio } from '@/state/pedido/ContextoPedido';
import { DetalheItem } from './DetalheItem';

export default function Overlays() {
  const { tema } = useCardapio();
  return (
    <ProvedorAntd tema={tema}>
      <DetalheItem />
      <JanelaPedido />
    </ProvedorAntd>
  );
}
