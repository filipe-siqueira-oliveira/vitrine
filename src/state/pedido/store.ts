'use client';
/**
 * Estado do pedido (carrinho), isolado do resto do app.
 *
 * - Um "store" por loja, salvo no navegador em `pedido:v1:<slug>`: pedidos de lojas
 *   diferentes nunca se misturam.
 * - Guarda só item + escolhas + quantidade + observação. Preços vêm sempre do cardápio atual.
 * - Leitura/gravação no localStorage protegidas por try/catch (navegação privada,
 *   armazenamento cheio etc.): no pior caso o pedido só não fica salvo.
 */
import { createStore } from 'zustand/vanilla';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { chaveDaLinha, MAX_QUANTIDADE, type LinhaPedido } from '@/domain/pedido';

export interface EstadoPedido {
  linhas: LinhaPedido[];
  adicionar: (itemId: string, quantidade: number, observacao: string, escolhas?: string[]) => void;
  alterarQuantidade: (chave: string, quantidade: number) => void;
  remover: (chave: string) => void;
  limpar: () => void;
}

const armazenamentoSeguro: StateStorage = {
  getItem: (nome) => {
    try {
      return localStorage.getItem(nome);
    } catch {
      return null;
    }
  },
  setItem: (nome, valor) => {
    try {
      localStorage.setItem(nome, valor);
    } catch {
      // ignora: o pedido continua funcionando, só não fica salvo
    }
  },
  removeItem: (nome) => {
    try {
      localStorage.removeItem(nome);
    } catch {
      // ignora
    }
  },
};

const limitar = (q: number) => Math.max(1, Math.min(MAX_QUANTIDADE, Math.round(q)));

export function criarStorePedido(slug: string) {
  return createStore<EstadoPedido>()(
    persist(
      (set) => ({
        linhas: [],
        adicionar: (itemId, quantidade, observacao, escolhas = []) =>
          set((estado) => {
            const obs = observacao.trim();
            const chave = chaveDaLinha(itemId, obs, escolhas);
            const existente = estado.linhas.find((l) => l.chave === chave);
            if (existente) {
              return {
                linhas: estado.linhas.map((l) =>
                  l.chave === chave ? { ...l, quantidade: limitar(l.quantidade + quantidade) } : l,
                ),
              };
            }
            return {
              linhas: [...estado.linhas, { chave, itemId, escolhas: [...escolhas], quantidade: limitar(quantidade), observacao: obs }],
            };
          }),
        alterarQuantidade: (chave, quantidade) =>
          set((estado) => ({
            linhas: estado.linhas.map((l) => (l.chave === chave ? { ...l, quantidade: limitar(quantidade) } : l)),
          })),
        remover: (chave) => set((estado) => ({ linhas: estado.linhas.filter((l) => l.chave !== chave) })),
        limpar: () => set({ linhas: [] }),
      }),
      {
        name: `pedido:v1:${slug}`,
        storage: createJSONStorage(() => armazenamentoSeguro),
        partialize: (estado) => ({ linhas: estado.linhas }),
        // Carregamos o pedido salvo só depois que a página abre, para o HTML do
        // servidor (sem pedido) bater com a primeira renderização no navegador.
        skipHydration: true,
        // Descarta dados salvos com formato inesperado.
        merge: (salvo, atual) => {
          const linhas = (salvo as { linhas?: unknown })?.linhas;
          if (!Array.isArray(linhas)) return atual;
          const validas = linhas.filter(
            (l): l is LinhaPedido =>
              !!l && typeof l.itemId === 'string' && typeof l.chave === 'string' && Number.isFinite(l.quantidade),
          );
          return {
            ...atual,
            linhas: validas.map((l) => ({
              ...l,
              // Pedidos salvos antes das opções não têm `escolhas`
              escolhas: Array.isArray(l.escolhas) ? l.escolhas.filter((e): e is string => typeof e === 'string') : [],
              quantidade: limitar(l.quantidade),
              observacao: String(l.observacao ?? ''),
            })),
          };
        },
      },
    ),
  );
}

export type StorePedido = ReturnType<typeof criarStorePedido>;

/* ---------- Dados do cliente lembrados para o próximo pedido (só neste aparelho) ---------- */

const CHAVE_CLIENTE = 'cliente:v1';

export function lerClienteSalvo(): { nome: string; endereco: string } {
  try {
    const v = JSON.parse(localStorage.getItem(CHAVE_CLIENTE) ?? '{}');
    return { nome: typeof v.nome === 'string' ? v.nome : '', endereco: typeof v.endereco === 'string' ? v.endereco : '' };
  } catch {
    return { nome: '', endereco: '' };
  }
}

export function salvarCliente(dados: { nome: string; endereco: string }) {
  armazenamentoSeguro.setItem(CHAVE_CLIENTE, JSON.stringify({ nome: dados.nome.trim(), endereco: dados.endereco.trim() }));
}
