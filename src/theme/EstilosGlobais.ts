'use client';
import { createGlobalStyle } from 'styled-components';

export const EstilosGlobais = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }

  html {
    -webkit-text-size-adjust: 100%;
    text-size-adjust: 100%;
    scroll-behavior: smooth;
    /* Espaço para a navegação fixa de categorias ao pular para uma seção */
    scroll-padding-top: calc(${({ theme }) => theme.altura.nav} + 8px);
  }

  body {
    margin: 0;
    min-height: 100dvh;
    background: ${({ theme }) => theme.cor.fundo};
    color: ${({ theme }) => theme.cor.texto};
    font-family: ${({ theme }) => theme.fonte.base};
    font-size: 1rem;
    line-height: 1.5;
    font-variation-settings: ${({ theme }) => theme.fonte.normal};
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    -webkit-tap-highlight-color: transparent;
    text-rendering: optimizeLegibility;
  }

  h1, h2, h3, h4, p, figure, blockquote, ul, ol { margin: 0; }
  ul, ol { padding: 0; list-style: none; }
  img, svg, picture { display: block; max-width: 100%; }
  button, input, textarea, select { font: inherit; color: inherit; }
  button { cursor: pointer; }
  a { color: inherit; }

  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.cor.foco};
    outline-offset: 2px;
  }

  /* Com mouse ou toque, sem anel de foco (ver src/theme/scriptEntrada.ts). Campos de texto
     ficam de fora: neles o realce de "onde estou digitando" sempre ajuda. */
  html[data-entrada='ponteiro'] :focus-visible:not(input, textarea, select) {
    outline: none;
  }

  ::selection {
    background: ${({ theme }) => theme.cor.destaqueSuave};
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  ${({ theme }) => theme.mq.semAnimacao} {
    html { scroll-behavior: auto; }
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
