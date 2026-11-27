'use client';
/** Seletor de quantidade ( − 2 + ). Leve, sem antd. */
import { Minus, Plus, Trash2 } from 'lucide-react';
import styled from 'styled-components';

interface StepperProps {
  valor: number;
  aoMudar: (valor: number) => void;
  min?: number;
  max?: number;
  rotulo?: string;
  tamanho?: 'sm' | 'md';
  /** Quando o valor chega no mínimo, o botão "−" vira "remover" e chama esta função. */
  aoRemover?: () => void;
}

const Caixa = styled.div<{ $tamanho: 'sm' | 'md' }>`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  background: ${({ theme }) => theme.cor.superficieAfundada};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  button {
    display: grid;
    place-items: center;
    width: ${({ $tamanho }) => ($tamanho === 'sm' ? 36 : 44)}px;
    height: ${({ $tamanho }) => ($tamanho === 'sm' ? 36 : 44)}px;
    border: 0;
    border-radius: 50%;
    background: ${({ theme }) => theme.cor.superficieElevada};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: 0 1px 2px ${({ theme }) => theme.cor.sombra};
    touch-action: manipulation;
    transition: transform ${({ theme }) => theme.duracao.rapida};
    &:active:not(:disabled) { transform: scale(0.9); }
    &:disabled { opacity: 0.35; cursor: not-allowed; box-shadow: none; }
  }

  output {
    min-width: ${({ $tamanho }) => ($tamanho === 'sm' ? 28 : 36)}px;
    text-align: center;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    font-size: ${({ $tamanho, theme }) => ($tamanho === 'sm' ? theme.texto.base : theme.texto.md)};
  }
`;

export function Stepper({ valor, aoMudar, min = 1, max = 99, rotulo = 'Quantidade', tamanho = 'md', aoRemover }: StepperProps) {
  const icone = tamanho === 'sm' ? 16 : 18;
  const podeRemover = !!aoRemover && valor <= min;
  return (
    <Caixa $tamanho={tamanho} role="group" aria-label={rotulo}>
      <button
        type="button"
        onClick={() => (podeRemover ? aoRemover?.() : aoMudar(Math.max(min, valor - 1)))}
        disabled={!podeRemover && valor <= min}
        aria-label={podeRemover ? 'Remover item' : 'Diminuir quantidade'}
      >
        {podeRemover ? <Trash2 size={icone} /> : <Minus size={icone} strokeWidth={2.5} />}
      </button>
      <output aria-live="polite">{valor}</output>
      <button
        type="button"
        onClick={() => aoMudar(Math.min(max, valor + 1))}
        disabled={valor >= max}
        aria-label="Aumentar quantidade"
      >
        <Plus size={icone} strokeWidth={2.5} />
      </button>
    </Caixa>
  );
}
