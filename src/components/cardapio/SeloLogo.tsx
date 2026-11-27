'use client';
/**
 * Logo da loja num selo redondo, no mesmo formato da foto de perfil do Instagram
 * (de onde o cliente acabou de vir). Sem logo: iniciais sobre a cor da marca.
 */
import styled from 'styled-components';
import { Foto } from '@/components/ui';
import { iniciais } from '@/lib/formatar';

const Selo = styled.div`
  position: relative;
  flex-shrink: 0;
  width: var(--tamanho-selo);
  height: var(--tamanho-selo);
  border-radius: 50%;
  overflow: hidden;
  background: ${({ theme }) => theme.cor.faixa};
  color: ${({ theme }) => theme.cor.sobreFaixa};
  /* Anel na cor do fundo: o selo parece "recortado" da faixa */
  box-shadow:
    0 0 0 5px ${({ theme }) => theme.cor.fundo},
    0 10px 28px -12px ${({ theme }) => theme.cor.sombra};

  img { object-fit: cover; }

  .iniciais {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    font-size: calc(var(--tamanho-selo) * 0.4);
    letter-spacing: -0.02em;
    /* anel interno discreto, para o selo não parecer um círculo "vazio" */
    box-shadow: inset 0 0 0 calc(var(--tamanho-selo) * 0.045) color-mix(in srgb, currentColor 22%, transparent);
    border-radius: 50%;
  }
`;

export function SeloLogo({ nome, logoUrl, className }: { nome: string; logoUrl: string | null; className?: string }) {
  return (
    <Selo className={className}>
      {logoUrl ? (
        <Foto src={logoUrl} alt={`Logo de ${nome}`} fill sizes="132px" preload loading="eager" />
      ) : (
        <span className="iniciais" aria-hidden>
          {iniciais(nome)}
        </span>
      )}
    </Selo>
  );
}
