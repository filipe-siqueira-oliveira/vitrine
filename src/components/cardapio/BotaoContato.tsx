'use client';
/** Botão flutuante de WhatsApp para falar com a loja. Sobe quando a barra do pedido aparece. */
import styled from 'styled-components';
import { IconeWhatsApp } from '@/components/ui';

const Flutuante = styled.a<{ $acimaDaBarra: boolean; $esconderNoDesktop: boolean }>`
  position: fixed;
  right: max(16px, env(safe-area-inset-right));
  bottom: calc(16px + env(safe-area-inset-bottom) + ${({ $acimaDaBarra }) => ($acimaDaBarra ? '76px' : '0px')});
  z-index: ${({ theme }) => theme.z.fab};
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: ${({ theme }) => theme.cor.superficieElevada};
  color: ${({ theme }) => theme.cor.whatsapp};
  box-shadow:
    inset 0 0 0 1px ${({ theme }) => theme.cor.borda},
    0 10px 28px -10px ${({ theme }) => theme.cor.sombra};
  transition:
    bottom ${({ theme }) => theme.duracao.media} ${({ theme }) => theme.curva.saida},
    transform ${({ theme }) => theme.duracao.rapida};
  &:active { transform: scale(0.92); }

  ${({ theme, $esconderNoDesktop }) => ($esconderNoDesktop ? `${theme.mq.desktop} { display: none; }` : '')}
`;

export function BotaoContato({ href, acimaDaBarra, esconderNoDesktop }: { href: string; acimaDaBarra: boolean; esconderNoDesktop: boolean }) {
  return (
    <Flutuante
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a loja pelo WhatsApp"
      title="Falar com a loja pelo WhatsApp"
      $acimaDaBarra={acimaDaBarra}
      $esconderNoDesktop={esconderNoDesktop}
    >
      <IconeWhatsApp size={28} />
    </Flutuante>
  );
}
