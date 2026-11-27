'use client';
/**
 * Modo claro/escuro no navegador.
 * A escolha fica no localStorage (e num cookie, usado só pelo /controle para já
 * renderizar no servidor com o tema certo). Sem escolha salva, segue o sistema.
 */
import { useSyncExternalStore } from 'react';
import type { ModoTema } from './montarTema';

import { CHAVE_TEMA_SCRIPT } from './constantes';

export const CHAVE_TEMA = CHAVE_TEMA_SCRIPT;

export function lerModo(): ModoTema {
  return document.documentElement.dataset.tema === 'escuro' ? 'escuro' : 'claro';
}

export function temEscolhaSalva(): boolean {
  try {
    const v = localStorage.getItem(CHAVE_TEMA);
    return v === 'claro' || v === 'escuro';
  } catch {
    return false;
  }
}

export function aplicarModo(modo: ModoTema, salvar: boolean) {
  document.documentElement.dataset.tema = modo;
  if (!salvar) return;
  try {
    localStorage.setItem(CHAVE_TEMA, modo);
  } catch {
    // Navegação privada ou armazenamento cheio: o tema só não fica lembrado.
  }
  document.cookie = `${CHAVE_TEMA}=${modo}; path=/; max-age=31536000; samesite=lax`;
}

export function alternarModo() {
  aplicarModo(lerModo() === 'escuro' ? 'claro' : 'escuro', true);
}

function assinar(callback: () => void) {
  const observador = new MutationObserver(callback);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  return () => observador.disconnect();
}

/** Modo atual, reagindo às trocas. `modoServidor` é usado só na renderização do servidor. */
export function useModoTema(modoServidor: ModoTema = 'claro'): ModoTema {
  return useSyncExternalStore(assinar, lerModo, () => modoServidor);
}
