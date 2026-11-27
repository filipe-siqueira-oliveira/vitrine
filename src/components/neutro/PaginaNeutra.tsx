'use client';
/** Layout simples e neutro: página inicial, cardápio indisponível, página não encontrada. */
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { BotaoTema } from '@/components/ui';

const Tela = styled.main`
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: 16px max(20px, env(safe-area-inset-left)) calc(20px + env(safe-area-inset-bottom));
`;

const Topo = styled.div`
  display: flex;
  justify-content: flex-end;
`;

const Centro = styled.div`
  align-self: center;
  justify-self: center;
  width: min(100%, 30rem);
  display: grid;
  gap: 14px;
  padding: 40px 0;

  .simbolo {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 18px;
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoSuave};
    margin-bottom: 6px;
  }

  h1 {
    font-size: clamp(2rem, 9vw, 2.75rem);
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 0.98;
    letter-spacing: -0.015em;
  }

  p {
    font-size: ${({ theme }) => theme.texto.md};
    color: ${({ theme }) => theme.cor.textoSuave};
    max-width: 34ch;
  }
`;

const Rodape = styled.footer`
  text-align: center;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.cor.textoFraco};
`;

interface Props {
  simbolo?: ReactNode;
  titulo: string;
  texto: ReactNode;
  acoes?: ReactNode;
  rodape?: ReactNode;
}

export function PaginaNeutra({ simbolo, titulo, texto, acoes, rodape }: Props) {
  return (
    <Tela>
      <Topo>
        <BotaoTema variante="fantasma" />
      </Topo>
      <Centro>
        {simbolo && (
          <div className="simbolo" aria-hidden>
            {simbolo}
          </div>
        )}
        <h1>{titulo}</h1>
        <p>{texto}</p>
        {acoes}
      </Centro>
      <Rodape>{rodape}</Rodape>
    </Tela>
  );
}
