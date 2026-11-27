import type { Metadata } from 'next';
import { ConcluirEntrada } from '@/components/controle/ConcluirEntrada';

export const metadata: Metadata = { title: 'Entrando…', robots: { index: false, follow: false } };

/** Destino do link mágico: abre a sessão e leva ao /controle. */
export default function PaginaConcluir() {
  return <ConcluirEntrada />;
}
