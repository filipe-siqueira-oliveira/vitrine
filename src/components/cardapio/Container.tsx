'use client';
import styled from 'styled-components';

/** Largura máxima e margens laterais da página (respeitando o "entalhe" de alguns celulares). */
export const Container = styled.div`
  width: 100%;
  /* A página define a largura: mais estreita quando não há painel lateral do pedido */
  max-width: var(--largura-pagina, ${({ theme }) => theme.largura.pagina});
  margin: 0 auto;
  padding-left: max(16px, env(safe-area-inset-left));
  padding-right: max(16px, env(safe-area-inset-right));

  ${({ theme }) => theme.mq.tablet} {
    padding-left: 32px;
    padding-right: 32px;
  }
`;
