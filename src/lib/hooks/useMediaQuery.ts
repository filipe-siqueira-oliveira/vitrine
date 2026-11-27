'use client';
import { useSyncExternalStore } from 'react';

/** `true` quando a media query bate. No servidor, devolve `servidor` (padrão: celular). */
export function useMediaQuery(consulta: string, servidor = false): boolean {
  return useSyncExternalStore(
    (aoMudar) => {
      const m = window.matchMedia(consulta);
      m.addEventListener('change', aoMudar);
      return () => m.removeEventListener('change', aoMudar);
    },
    () => window.matchMedia(consulta).matches,
    () => servidor,
  );
}
