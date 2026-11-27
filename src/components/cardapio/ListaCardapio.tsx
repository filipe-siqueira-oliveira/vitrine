'use client';
/** Seções do cardápio (uma por categoria, ou uma lista única). */
import { UtensilsCrossed } from 'lucide-react';
import styled from 'styled-components';
import type { Secao } from '@/domain/tipos';
import { ItemLinha } from './ItemLinha';

const Bloco = styled.section`
  padding-top: 28px;

  h2 {
    font-size: ${({ theme }) => theme.texto.xl};
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    letter-spacing: -0.01em;
    line-height: 1;
    padding-bottom: 4px;
  }

  .contagem {
    margin-left: 8px;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 500;
    font-variation-settings: ${({ theme }) => theme.fonte.normal};
    color: ${({ theme }) => theme.cor.textoFraco};
  }
`;

const Itens = styled.ul<{ $colunasLargas: boolean }>`
  display: grid;
  column-gap: 32px;

  /* Tablet: duas colunas */
  @media (min-width: 768px) and (max-width: 1023px) {
    grid-template-columns: 1fr 1fr;
  }
  /* Desktop: duas colunas quando há espaço (sem painel lateral, ou tela bem larga) */
  ${({ theme, $colunasLargas }) => ($colunasLargas ? theme.mq.desktop : '@media (min-width: 1440px)')} {
    grid-template-columns: 1fr 1fr;
  }
`;

const Vazio = styled.div`
  display: grid;
  justify-items: start;
  gap: 8px;
  padding: 48px 0;
  color: ${({ theme }) => theme.cor.textoSuave};
  svg { color: ${({ theme }) => theme.cor.textoFraco}; }
  strong { color: ${({ theme }) => theme.cor.texto}; font-size: ${({ theme }) => theme.texto.md}; }
`;

export function ListaCardapio({ secoes, semPainelLateral }: { secoes: Secao[]; semPainelLateral: boolean }) {
  if (!secoes.length) {
    return (
      <Vazio>
        <UtensilsCrossed size={28} aria-hidden />
        <strong>O cardápio está sendo preparado</strong>
        <p>Volte daqui a pouco ou fale com a loja pelo WhatsApp.</p>
      </Vazio>
    );
  }

  return (
    <>
      {secoes.map((secao) => (
        <Bloco key={secao.id} id={secao.id} aria-labelledby={secao.titulo ? `titulo-${secao.id}` : undefined} aria-label={secao.titulo ? undefined : 'Cardápio'}>
          {secao.titulo && (
            <h2 id={`titulo-${secao.id}`}>
              {secao.titulo}
              <span className="contagem">{secao.itens.length}</span>
            </h2>
          )}
          <Itens $colunasLargas={semPainelLateral}>
            {secao.itens.map((item) => (
              <li key={item.id}>
                <ItemLinha item={item} />
              </li>
            ))}
          </Itens>
        </Bloco>
      ))}
    </>
  );
}
