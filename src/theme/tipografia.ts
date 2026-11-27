/** Trechos de CSS de tipografia usados em vários componentes. */
import { css } from 'styled-components';

/**
 * Títulos das páginas de loja (nome, seções, janelas). A letra muda com o estilo:
 * letreiro estreito e pesado no "vibrante", serifa no "elegante".
 */
export const estiloTitulo = css`
  font-family: ${({ theme }) => theme.fonte.titulo.familia};
  font-weight: ${({ theme }) => theme.fonte.titulo.peso};
  font-variation-settings: ${({ theme }) => theme.fonte.titulo.variacao};
  letter-spacing: ${({ theme }) => theme.fonte.titulo.espaco};
`;
