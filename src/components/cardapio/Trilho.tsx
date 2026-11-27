'use client';
/** Faixa de cartões que rola para o lado (promoções), alinhada à largura da página. */
import styled from 'styled-components';

export const Trilho = styled.ul<{ $unico: boolean }>`
  display: flex;
  gap: 12px;
  margin-top: 14px;
  padding: 2px max(16px, env(safe-area-inset-left)) 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  > li {
    flex: 0 0 ${({ $unico }) => ($unico ? '100%' : 'min(78%, 292px)')};
    scroll-snap-align: start;
    display: flex;
  }

  ${({ theme }) => theme.mq.tablet} {
    padding-left: 32px;
    padding-right: 32px;
    scroll-padding-inline: 32px;
    > li { flex-basis: ${({ $unico }) => ($unico ? 'min(100%, 420px)' : '280px')}; }
  }

  /* No desktop, os cartões ficam alinhados à largura da página */
  ${({ theme }) => theme.mq.desktop} {
    max-width: var(--largura-pagina, ${({ theme }) => theme.largura.pagina});
    margin-left: auto;
    margin-right: auto;
  }
`;
