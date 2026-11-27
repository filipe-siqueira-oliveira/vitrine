'use client';
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';

/** Onde o botão está: muda só as cores. */
export type VarianteIconButton = 'faixa' | 'superficie' | 'destaque' | 'fantasma' | 'contorno';

interface PropsBase {
  /** Texto lido por leitores de tela (obrigatório: o botão só tem ícone). */
  rotulo: string;
  variante?: VarianteIconButton;
  tamanho?: number;
  children: ReactNode;
}

type PropsBotao = PropsBase & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & { href?: undefined };
type PropsLink = PropsBase & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> & { href: string };

const variantes = {
  faixa: css`
    color: ${({ theme }) => theme.cor.sobreFaixa};
    background: color-mix(in srgb, currentColor 14%, transparent);
    &:active:not(:disabled) { background: color-mix(in srgb, currentColor 24%, transparent); }
  `,
  superficie: css`
    color: ${({ theme }) => theme.cor.texto};
    background: ${({ theme }) => theme.cor.superficieElevada};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda}, 0 4px 14px -6px ${({ theme }) => theme.cor.sombra};
  `,
  destaque: css`
    color: ${({ theme }) => theme.cor.sobreDestaque};
    background: ${({ theme }) => theme.cor.destaque};
    box-shadow: 0 4px 12px -4px ${({ theme }) => theme.cor.sombra};
  `,
  /** Discreto: só o contorno (estilo elegante) */
  contorno: css`
    color: ${({ theme }) => theme.cor.texto};
    background: ${({ theme }) => theme.cor.superficie};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.bordaForte};
    &:active:not(:disabled) { background: ${({ theme }) => theme.cor.superficieAfundada}; }
  `,
  fantasma: css`
    color: ${({ theme }) => theme.cor.textoSuave};
    background: transparent;
    &:active:not(:disabled) { background: ${({ theme }) => theme.cor.superficieAfundada}; }
  `,
};

const estilo = css<{ $variante: VarianteIconButton; $tamanho: number }>`
  position: relative;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ $tamanho }) => $tamanho}px;
  height: ${({ $tamanho }) => $tamanho}px;
  border: 0;
  padding: 0;
  border-radius: 50%;
  text-decoration: none;
  touch-action: manipulation;
  transition: transform ${({ theme }) => theme.duracao.rapida} ${({ theme }) => theme.curva.saida};
  ${({ $variante }) => variantes[$variante]}

  /* Área de toque mínima de 44px mesmo em botões visualmente menores */
  &::after {
    content: '';
    position: absolute;
    inset: ${({ $tamanho }) => Math.min(0, ($tamanho - 44) / 2)}px;
  }

  &:active:not(:disabled) { transform: scale(0.92); }
  &:disabled { opacity: 0.4; cursor: not-allowed; }
`;

const B = styled.button<{ $variante: VarianteIconButton; $tamanho: number }>`
  ${estilo}
`;
const A = styled.a<{ $variante: VarianteIconButton; $tamanho: number }>`
  ${estilo}
`;


export const IconButton = forwardRef<HTMLButtonElement | HTMLAnchorElement, PropsBotao | PropsLink>(
  function IconButton({ rotulo, variante = 'superficie', tamanho = 44, children, ...resto }, ref) {
    if (typeof resto.href === 'string') {
      return (
        <A
          ref={ref as React.Ref<HTMLAnchorElement>}
          aria-label={rotulo}
          title={rotulo}
          $variante={variante}
          $tamanho={tamanho}
          {...(resto as AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {children}
        </A>
      );
    }
    const { type, ...botao } = resto as ButtonHTMLAttributes<HTMLButtonElement>;
    return (
      <B
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type ?? 'button'}
        aria-label={rotulo}
        title={rotulo}
        $variante={variante}
        $tamanho={tamanho}
        {...botao}
      >
        {children}
      </B>
    );
  },
);
