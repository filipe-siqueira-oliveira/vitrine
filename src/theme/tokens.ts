/**
 * Tokens de design que NÃO dependem da loja: espaçamento, raios, tipografia, tamanhos.
 * As cores ficam em `montarTema.ts`, porque são calculadas a partir das cores de cada loja.
 */

export const breakpoints = {
  pequeno: 360,
  tablet: 768,
  desktop: 1024,
  largo: 1280,
} as const;

export const mq = {
  /** Celulares bem estreitos (até 359px) */
  ateCelularPequeno: `@media (max-width: ${breakpoints.pequeno - 1}px)`,
  tablet: `@media (min-width: ${breakpoints.tablet}px)`,
  desktop: `@media (min-width: ${breakpoints.desktop}px)`,
  ateDesktop: `@media (max-width: ${breakpoints.desktop - 1}px)`,
  largo: `@media (min-width: ${breakpoints.largo}px)`,
  semAnimacao: '@media (prefers-reduced-motion: reduce)',
  toque: '@media (hover: none)',
  mouse: '@media (hover: hover) and (pointer: fine)',
} as const;

export const tokens = {
  espaco: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
  },
  /** Raios por nível de hierarquia: miúdos < cartões < janelas. */
  raio: {
    pequeno: '8px',
    medio: '14px',
    grande: '20px',
    janela: '28px',
    pilula: '999px',
  },
  /** Escala tipográfica de razão 1,25 (terça maior) sobre 16px. */
  texto: {
    xs: '0.75rem',
    sm: '0.875rem',
    base: '1rem',
    md: '1.125rem',
    lg: '1.25rem',
    xl: '1.5625rem',
    xxl: '1.953rem',
    xxxl: '2.441rem',
  },
  fonte: {
    base: 'var(--fonte-base), ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    /** Largura condensada da Archivo: cara de letreiro de lanchonete. */
    letreiro: '"wdth" 72',
    normal: '"wdth" 100',
    /**
     * Títulos das páginas de loja: mudam com o estilo (variáveis definidas em `cssDoEstilo`).
     * Sem variável (controle, painel, lojas vibrantes), fica a letra de letreiro.
     */
    titulo: {
      familia: 'var(--titulo-familia, var(--fonte-base)), ui-serif, Georgia, serif',
      peso: 'var(--titulo-peso, 800)',
      variacao: 'var(--titulo-variacao, "wdth" 72)',
      espaco: 'var(--titulo-espaco, -0.01em)',
    },
  },
  altura: {
    toque: '48px',
    barraPedido: '60px',
    nav: '56px',
  },
  largura: {
    conteudo: '720px',
    pagina: '1140px',
    lateral: '372px',
    texto: '62ch',
  },
  z: {
    nav: 10,
    barra: 20,
    fab: 21,
    toast: 40,
  },
  duracao: {
    rapida: '140ms',
    media: '240ms',
    lenta: '420ms',
  },
  curva: {
    saida: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    mola: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  },
} as const;

export type Tokens = typeof tokens;
