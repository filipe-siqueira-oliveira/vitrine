'use client';
/**
 * Preço com o valor antigo riscado (promoção) ou "Sob consulta" quando não há preço.
 * `aPartirDe`: item com opções que mudam o preço ("a partir de R$ 60,00").
 */
import styled from 'styled-components';
import { formatarPreco } from '@/lib/formatar';

interface PrecoProps {
  valor: number | null;
  anterior?: number | null;
  promocao?: boolean;
  aPartirDe?: boolean;
  tamanho?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Caixa = styled.p<{ $tamanho: 'sm' | 'md' | 'lg'; $promocao: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 8px;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;

  strong {
    font-weight: 750;
    font-size: ${({ $tamanho, theme }) => ({ sm: theme.texto.base, md: theme.texto.md, lg: theme.texto.xl })[$tamanho]};
    color: ${({ $promocao, theme }) => ($promocao ? theme.cor.destaqueTexto : theme.cor.texto)};
  }

  s {
    font-size: ${({ $tamanho, theme }) => ($tamanho === 'lg' ? theme.texto.base : theme.texto.sm)};
    color: ${({ theme }) => theme.cor.textoFraco};
    text-decoration-thickness: 1.5px;
  }

  .a-partir {
    margin-right: -3px;
    font-size: ${({ $tamanho, theme }) => ($tamanho === 'lg' ? theme.texto.base : theme.texto.sm)};
    font-weight: 500;
    color: ${({ theme }) => theme.cor.textoSuave};
  }

  .consulta {
    font-size: ${({ $tamanho, theme }) => ($tamanho === 'lg' ? theme.texto.md : theme.texto.sm)};
    font-weight: 600;
    color: ${({ theme }) => theme.cor.textoSuave};
  }
`;

export function Preco({ valor, anterior, promocao = false, aPartirDe = false, tamanho = 'md', className }: PrecoProps) {
  return (
    <Caixa
      $tamanho={tamanho}
      $promocao={promocao && valor !== null}
      className={className}
      data-a-partir={(aPartirDe && valor !== null) || undefined}
    >
      {valor === null ? (
        <span className="consulta">Sob consulta</span>
      ) : (
        <>
          {aPartirDe && <span className="a-partir">a partir de</span>}
          <strong>{formatarPreco(valor)}</strong>
          {anterior ? (
            <s>
              <span className="sr-only">De </span>
              {formatarPreco(anterior)}
            </s>
          ) : null}
        </>
      )}
    </Caixa>
  );
}
