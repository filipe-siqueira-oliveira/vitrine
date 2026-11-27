'use client';
/** Estado das janelas da página da loja (qual item está aberto, em que etapa está o pedido). */
import { create } from 'zustand';

export type EtapaPedido = 'pedido' | 'dados' | 'enviado';

interface EstadoInterface {
  itemAberto: string | null;
  etapa: EtapaPedido | null;
  /** Link do WhatsApp gerado no envio (para "abrir de novo") */
  linkEnviado: string | null;
  abrirItem: (id: string) => void;
  fecharItem: () => void;
  abrirPedido: (etapa?: EtapaPedido) => void;
  irPara: (etapa: EtapaPedido) => void;
  fecharPedido: () => void;
  marcarEnviado: (link: string) => void;
}

export const useInterface = create<EstadoInterface>((set) => ({
  itemAberto: null,
  etapa: null,
  linkEnviado: null,
  abrirItem: (id) => set({ itemAberto: id }),
  fecharItem: () => set({ itemAberto: null }),
  abrirPedido: (etapa = 'pedido') => set({ etapa }),
  irPara: (etapa) => set({ etapa }),
  fecharPedido: () => set({ etapa: null }),
  marcarEnviado: (link) => set({ etapa: 'enviado', linkEnviado: link }),
}));
