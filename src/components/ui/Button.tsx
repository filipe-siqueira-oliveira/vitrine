'use client';
/**
 * Botão do projeto. É leve (sem antd) porque aparece na primeira tela da loja,
 * que precisa abrir rápido no 4G. Se um dia quiser trocar a base, troque só aqui.
 */
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';

export type VarianteBotao = 'primario' | 'secundario' | 'fantasma' | 'perigo' | 'whatsapp';
export type TamanhoBotao = 'sm' | 'md' | 'lg';

interface PropsBase {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  bloco?: boolean;
  icone?: ReactNode;
  iconeFim?: ReactNode;
  carregando?: boolean;
  children?: ReactNode;
}

type PropsBotao = PropsBase & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };
type PropsLink = PropsBase & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
export type ButtonProps = PropsBotao | PropsLink;

const girar = keyframes`to { transform: rotate(360deg); }`;

const variantes = {
  primario: css`
    background: ${({ theme }) => theme.cor.destaque};
    color: ${({ theme }) => theme.cor.sobreDestaque};
    box-shadow: 0 1px 0 rgba(255, 255, 255, 0.18) inset, 0 6px 18px -8px ${({ theme }) => theme.cor.sombra};
  `,
  secundario: css`
    background: ${({ theme }) => theme.cor.superficie};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.cor.bordaForte};
  `,
  fantasma: css`
    background: transparent;
    color: ${({ theme }) => theme.cor.texto};
  `,
  perigo: css`
    background: transparent;
    color: ${({ theme }) => theme.cor.perigo};
    box-shadow: inset 0 0 0 1.5px currentColor;
  `,
  whatsapp: css`
    background: ${({ theme }) => theme.cor.superficie};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.cor.bordaForte};
    svg:first-child { color: ${({ theme }) => theme.cor.whatsapp}; }
  `,
};

const tamanhos = {
  sm: css`
    min-height: 40px;
    padding: 0 14px;
    font-size: ${({ theme }) => theme.texto.sm};
    gap: 6px;
  `,
  md: css`
    min-height: 48px;
    padding: 0 20px;
    font-size: ${({ theme }) => theme.texto.base};
    gap: 8px;
  `,
  lg: css`
    min-height: 56px;
    padding: 0 22px;
    font-size: ${({ theme }) => theme.texto.md};
    gap: 10px;
  `,
};

const estilo = css<{ $variante: VarianteBotao; $tamanho: TamanhoBotao; $bloco?: boolean }>`
  position: relative;
  display: ${({ $bloco }) => ($bloco ? 'flex' : 'inline-flex')};
  width: ${({ $bloco }) => ($bloco ? '100%' : 'auto')};
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: ${({ theme }) => theme.raio.medio};
  font-weight: 650;
  line-height: 1.15;
  text-decoration: none;
  white-space: nowrap;
  user-select: none;
  touch-action: manipulation;
  transition:
    transform ${({ theme }) => theme.duracao.rapida} ${({ theme }) => theme.curva.saida},
    filter ${({ theme }) => theme.duracao.rapida};
  ${({ $variante }) => variantes[$variante]}
  ${({ $tamanho }) => tamanhos[$tamanho]}

  svg { flex-shrink: 0; }

  &:active:not(:disabled) { transform: scale(0.97); }

  ${({ theme }) => theme.mq.mouse} {
    &:hover:not(:disabled) { filter: brightness(1.06); }
  }

  &:disabled,
  &[aria-disabled='true'] {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &[data-carregando='true'] > :not(.giro) { visibility: hidden; }

  .giro {
    position: absolute;
    width: 1.1em;
    height: 1.1em;
    border-radius: 50%;
    border: 2px solid currentColor;
    border-right-color: transparent;
    animation: ${girar} 0.7s linear infinite;
  }
`;

const BotaoBase = styled.button<{ $variante: VarianteBotao; $tamanho: TamanhoBotao; $bloco?: boolean }>`
  ${estilo}
`;
const LinkBase = styled.a<{ $variante: VarianteBotao; $tamanho: TamanhoBotao; $bloco?: boolean }>`
  ${estilo}
`;

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(function Button(props, ref) {
  const { variante = 'primario', tamanho = 'md', bloco, icone, iconeFim, carregando, children, ...resto } = props;
  const conteudo = (
    <>
      {carregando && <span className="giro" aria-hidden />}
      {icone}
      {children !== undefined && children !== null && <span>{children}</span>}
      {iconeFim}
    </>
  );

  if (typeof resto.href === 'string') {
    return (
      <LinkBase
        ref={ref as React.Ref<HTMLAnchorElement>}
        $variante={variante}
        $tamanho={tamanho}
        $bloco={bloco}
        {...(resto as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {conteudo}
      </LinkBase>
    );
  }

  const { disabled, type, ...botao } = resto as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <BotaoBase
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type ?? 'button'}
      $variante={variante}
      $tamanho={tamanho}
      $bloco={bloco}
      disabled={disabled || carregando}
      data-carregando={carregando ? 'true' : undefined}
      aria-busy={carregando || undefined}
      {...botao}
    >
      {conteudo}
    </BotaoBase>
  );
});
