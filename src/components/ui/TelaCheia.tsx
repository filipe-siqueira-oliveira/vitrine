'use client';
/** Janela que ocupa a tela toda (sobe de baixo), com título e botão de fechar. Usa o Drawer do antd. */
import { Drawer } from 'antd';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { IconButton } from './IconButton';

const Cabecalho = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;

  h2 {
    flex: 1;
    min-width: 0;
    font-size: ${({ theme }) => theme.texto.base};
    font-weight: 700;
    color: ${({ theme }) => theme.cor.texto};
  }
`;

interface Props {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  children: ReactNode;
}

export function TelaCheia({ aberto, aoFechar, titulo, children }: Props) {
  return (
    <Drawer
      open={aberto}
      onClose={aoFechar}
      placement="bottom"
      size="100%"
      push={false}
      closable={false}
      destroyOnHidden
      aria-label={titulo}
      title={
        <Cabecalho>
          <h2>{titulo}</h2>
          <IconButton rotulo="Fechar" variante="fantasma" onClick={aoFechar}>
            <X size={22} />
          </IconButton>
        </Cabecalho>
      }
      styles={{
        section: { background: 'var(--c-superficie-elevada)', display: 'flex', flexDirection: 'column', height: '100%' },
        header: {
          padding: 'calc(6px + env(safe-area-inset-top)) 8px 6px 16px',
          background: 'var(--c-superficie-elevada)',
          borderBottom: '1px solid var(--c-borda)',
          flexShrink: 0,
        },
        body: { padding: 0, flex: '1 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' },
      }}
    >
      {children}
    </Drawer>
  );
}
