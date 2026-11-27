/**
 * Tema do styled-components. As cores são `var(--c-...)`: o valor real vem do CSS
 * gerado por `cssDoTema()`, que muda com o modo claro/escuro sem re-renderizar nada.
 */
import { mq, tokens } from './tokens';
import { coresCss } from './variaveisCss';

export const tema = {
  ...tokens,
  cor: coresCss,
  mq,
};

export type TemaApp = typeof tema;
