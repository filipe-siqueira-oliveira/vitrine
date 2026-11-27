'use client';
/**
 * Coleta o CSS do styled-components durante a renderização no servidor e injeta no <head>.
 * Sem isso, a página chegaria sem estilo e "piscaria" ao carregar.
 */
import { useServerInsertedHTML } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ServerStyleSheet, StyleSheetManager } from 'styled-components';

export function RegistroStyled({ children }: { children: ReactNode }) {
  const [folha] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const estilos = folha.getStyleElement();
    folha.instance.clearTag();
    return <>{estilos}</>;
  });

  if (typeof window !== 'undefined') return <>{children}</>;

  return <StyleSheetManager sheet={folha.instance}>{children}</StyleSheetManager>;
}
