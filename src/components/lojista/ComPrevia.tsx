'use client';
/**
 * Coloca a prévia do cardápio AO LADO do conteúdo (no computador). No celular não cabe:
 * aparece um botão "Ver como fica" que abre a prévia na tela toda.
 */
import { Eye } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { TelaCheia } from '@/components/ui/antd';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { breakpoints } from '@/theme/tokens';
import { PreviaCardapio, type PropsPrevia } from './PreviaCardapio';

const Grade = styled.div`
  /* Celular: espaço no fim para o botão "Ver como fica" não cobrir o último item */
  padding-bottom: 72px;

  ${({ theme }) => theme.mq.desktop} {
    padding-bottom: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 320px;
    gap: 32px;
    align-items: start;

    > aside {
      position: sticky;
      top: 16px;
    }
  }
`;

/** Botão flutuante do celular. Fica acima da barra de salvar das abas. */
export const BotaoVerComoFica = styled.button<{ $alto?: boolean }>`
  position: fixed;
  right: max(16px, env(safe-area-inset-right));
  bottom: calc(${({ $alto }) => ($alto ? '92px' : '20px')} + env(safe-area-inset-bottom));
  z-index: 20;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 18px;
  border: 0;
  border-radius: ${({ theme }) => theme.raio.pilula};
  background: ${({ theme }) => theme.cor.texto};
  color: ${({ theme }) => theme.cor.fundo};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: 700;
  box-shadow: 0 10px 24px -8px ${({ theme }) => theme.cor.sombra};
  cursor: pointer;
`;

/** Prévia na tela toda (celular), aberta por um botão. */
export function PreviaTelaCheia({ aberta, aoFechar, previa }: { aberta: boolean; aoFechar: () => void; previa: PropsPrevia }) {
  return (
    <TelaCheia aberto={aberta} aoFechar={aoFechar} titulo="Prévia: assim o cliente vê">
      <PreviaCardapio {...previa} telaCheia />
    </TelaCheia>
  );
}

interface Props {
  previa: PropsPrevia;
  /** A aba tem barra de salvar no rodapé: o botão do celular sobe um pouco */
  comBarraSalvar?: boolean;
  children: ReactNode;
}

export function ComPrevia({ previa, comBarraSalvar = false, children }: Props) {
  const computador = useMediaQuery(`(min-width: ${breakpoints.desktop}px)`);
  const [aberta, setAberta] = useState(false);

  return (
    <Grade>
      <div>{children}</div>
      {computador ? (
        <aside aria-label="Prévia do cardápio">
          <PreviaCardapio {...previa} />
        </aside>
      ) : (
        <>
          <BotaoVerComoFica type="button" $alto={comBarraSalvar} onClick={() => setAberta(true)}>
            <Eye size={18} aria-hidden /> Ver como fica
          </BotaoVerComoFica>
          <PreviaTelaCheia aberta={aberta} aoFechar={() => setAberta(false)} previa={previa} />
        </>
      )}
    </Grade>
  );
}
