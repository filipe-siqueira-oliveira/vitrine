'use client';
import { useEffect, type ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';
import { EstilosGlobais } from './EstilosGlobais';
import { aplicarModo, temEscolhaSalva } from './modo';
import { tema } from './tema';

/** Provedor do tema do styled-components + estilos globais. */
export function ProvedorTema({ children }: { children: ReactNode }) {
  // Sem escolha salva, acompanha mudanças do sistema (ex: celular entrando no modo noturno).
  useEffect(() => {
    const consulta = window.matchMedia('(prefers-color-scheme: dark)');
    const aoMudar = (e: MediaQueryListEvent) => {
      if (!temEscolhaSalva()) aplicarModo(e.matches ? 'escuro' : 'claro', false);
    };
    consulta.addEventListener('change', aoMudar);
    return () => consulta.removeEventListener('change', aoMudar);
  }, []);

  return (
    <ThemeProvider theme={tema}>
      <EstilosGlobais />
      {children}
    </ThemeProvider>
  );
}
