'use client';
/**
 * Disponibiliza o cardápio e o pedido da loja para os componentes da página.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useStore } from 'zustand';
import { calcularPedido, type Recebimento } from '@/domain/pedido';
import type { Cardapio, Item } from '@/domain/tipos';
import type { TemaCompleto } from '@/theme/montarTema';
import { criarStorePedido, type EstadoPedido, type StorePedido } from './store';

interface ValorContexto {
  cardapio: Cardapio;
  tema: TemaCompleto;
  itensPorId: ReadonlyMap<string, Item>;
  store: StorePedido;
  /** true depois que o pedido salvo no navegador foi carregado */
  carregado: boolean;
}

const Contexto = createContext<ValorContexto | null>(null);

interface PropsProvedor {
  cardapio: Cardapio;
  tema: TemaCompleto;
  /** Prévia do painel: o pedido de teste fica guardado à parte, sem misturar com o de verdade */
  previa?: boolean;
  children: ReactNode;
}

export function ProvedorPedido({ cardapio, tema, previa = false, children }: PropsProvedor) {
  const [store] = useState(() => criarStorePedido(previa ? `${cardapio.loja.slug}:previa` : cardapio.loja.slug));
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    Promise.resolve(store.persist.rehydrate()).finally(() => setCarregado(true));
  }, [store]);

  const itensPorId = useMemo(() => {
    const mapa = new Map<string, Item>();
    for (const s of cardapio.secoes) for (const i of s.itens) mapa.set(i.id, i);
    for (const i of cardapio.promocoes) mapa.set(i.id, i);
    return mapa;
  }, [cardapio]);

  const valor = useMemo(() => ({ cardapio, tema, itensPorId, store, carregado }), [cardapio, tema, itensPorId, store, carregado]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useCardapio() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useCardapio precisa estar dentro de <ProvedorPedido>');
  return c;
}

/** Estilo visual da loja ("vibrante" ou "elegante"), para os componentes se desenharem. */
export function useEstilo() {
  return useCardapio().cardapio.loja.estilo;
}

export function usePedido<T>(seletor: (estado: EstadoPedido) => T): T {
  return useStore(useCardapio().store, seletor);
}

/** Resumo calculado do pedido (totais, itens a combinar, taxa). */
export function useResumoPedido(recebimento: Recebimento | null = null) {
  const { itensPorId, cardapio } = useCardapio();
  const linhas = usePedido((e) => e.linhas);
  return useMemo(
    () => calcularPedido(linhas, itensPorId, cardapio.loja, recebimento),
    [linhas, itensPorId, cardapio.loja, recebimento],
  );
}
