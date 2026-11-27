'use client';
/**
 * Janela que sobe de baixo no celular (bottom sheet) e vira um modal centralizado
 * a partir do tablet. Encapsula o Drawer e o Modal do antd (foco preso dentro da
 * janela, tecla Esc, bloqueio de rolagem do fundo e animação).
 */
import { Drawer, Modal } from 'antd';
import { ChevronLeft, X } from 'lucide-react';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { breakpoints } from '@/theme/tokens';
import { IconButton } from './IconButton';

export interface SheetProps {
  aberto: boolean;
  aoFechar: () => void;
  /** Título visível no cabeçalho. Sem título, o botão de fechar flutua sobre o conteúdo. */
  titulo?: ReactNode;
  /** Nome da janela para leitores de tela (obrigatório quando não há título). */
  rotulo?: string;
  aoVoltar?: () => void;
  rodape?: ReactNode;
  largura?: number;
  children: ReactNode;
}

const Cabecalho = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 52px;

  h2 {
    flex: 1;
    min-width: 0;
    font-size: ${({ theme }) => theme.texto.xl};
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1.05;
    letter-spacing: -0.01em;
    color: ${({ theme }) => theme.cor.texto};
  }
`;

const FecharFlutuante = styled.div`
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
`;


const raioJanela = '28px';

export function Sheet({ aberto, aoFechar, titulo, rotulo, aoVoltar, rodape, largura = 520, children }: SheetProps) {
  const ehTabletOuMaior = useMediaQuery(`(min-width: ${breakpoints.tablet}px)`);

  const cabecalho = titulo ? (
    <Cabecalho>
      {aoVoltar && (
        <IconButton rotulo="Voltar" variante="fantasma" onClick={aoVoltar}>
          <ChevronLeft size={22} />
        </IconButton>
      )}
      <h2>{titulo}</h2>
      <IconButton rotulo="Fechar" variante="fantasma" onClick={aoFechar}>
        <X size={22} />
      </IconButton>
    </Cabecalho>
  ) : null;

  const fecharFlutuante = !titulo && (
    <FecharFlutuante>
      <IconButton rotulo="Fechar" variante="superficie" onClick={aoFechar}>
        <X size={20} />
      </IconButton>
    </FecharFlutuante>
  );

  const estiloCabecalho = {
    padding: '10px 12px 6px 20px',
    background: 'var(--c-superficie-elevada)',
    borderBottom: '1px solid var(--c-borda)',
  };
  const estiloRodape = {
    padding: '12px 16px calc(12px + env(safe-area-inset-bottom))',
    background: 'var(--c-superficie-elevada)',
    borderTop: '1px solid var(--c-borda)',
  };

  if (ehTabletOuMaior) {
    return (
      <Modal
        open={aberto}
        onCancel={aoFechar}
        title={cabecalho}
        footer={rodape ?? null}
        closable={false}
        centered
        width={largura}
        destroyOnHidden
        aria-label={typeof titulo === 'string' ? titulo : rotulo}
        styles={{
          container: {
            padding: 0,
            overflow: 'hidden',
            borderRadius: raioJanela,
            background: 'var(--c-superficie-elevada)',
          },
          header: { ...estiloCabecalho, margin: 0 },
          body: { padding: 0, position: 'relative', maxHeight: 'min(72vh, 760px)', overflowY: 'auto' },
          footer: { ...estiloRodape, margin: 0 },
        }}
      >
        {fecharFlutuante}
        {children}
      </Modal>
    );
  }

  return (
    <Drawer
      open={aberto}
      onClose={aoFechar}
      placement="bottom"
      size="auto"
      title={cabecalho}
      footer={rodape}
      closable={false}
      destroyOnHidden
      aria-label={typeof titulo === 'string' ? titulo : rotulo}
      styles={{
        wrapper: { maxHeight: '94dvh', borderRadius: `${raioJanela} ${raioJanela} 0 0`, overflow: 'hidden' },
        // A janela cresce com o conteúdo até 94% da tela; daí em diante só o meio rola
        // e o rodapé (botão principal) continua sempre visível.
        section: {
          maxHeight: '94dvh',
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--c-superficie-elevada)',
          borderRadius: `${raioJanela} ${raioJanela} 0 0`,
        },
        header: { ...estiloCabecalho, paddingTop: 14, flexShrink: 0 },
        body: { padding: 0, position: 'relative', overscrollBehavior: 'contain', flex: '1 1 auto', minHeight: 0, overflowY: 'auto' },
        footer: { ...estiloRodape, flexShrink: 0 },
      }}
    >
      {fecharFlutuante}
      {children}
    </Drawer>
  );
}
