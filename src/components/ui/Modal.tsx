'use client';
/** Modal centralizado (antd) com o visual do projeto. Para conteúdos longos no celular, prefira o Sheet. */
import { Modal as AntModal } from 'antd';
import type { ReactNode } from 'react';
import { Button } from './Button';

interface ModalProps {
  aberto: boolean;
  aoFechar: () => void;
  titulo: ReactNode;
  children: ReactNode;
  rodape?: ReactNode;
  largura?: number;
}

export function Modal({ aberto, aoFechar, titulo, children, rodape, largura = 440 }: ModalProps) {
  return (
    <AntModal
      open={aberto}
      onCancel={aoFechar}
      title={titulo}
      footer={rodape ?? null}
      centered
      width={largura}
      destroyOnHidden
      styles={{
        container: { borderRadius: 24, background: 'var(--c-superficie-elevada)' },
        header: { background: 'transparent' },
        footer: { display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' },
      }}
    >
      {children}
    </AntModal>
  );
}

interface ConfirmacaoProps {
  aberto: boolean;
  titulo: string;
  texto: ReactNode;
  textoConfirmar: string;
  /** Texto do botão de desistir (padrão: "Cancelar") */
  textoCancelar?: string;
  perigo?: boolean;
  carregando?: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
}

/** Pergunta de confirmação para ações importantes (ex: desativar uma loja). */
export function Confirmacao({
  aberto,
  titulo,
  texto,
  textoConfirmar,
  textoCancelar = 'Cancelar',
  perigo,
  carregando,
  aoConfirmar,
  aoCancelar,
}: ConfirmacaoProps) {
  return (
    <Modal
      aberto={aberto}
      aoFechar={aoCancelar}
      titulo={titulo}
      rodape={
        <>
          <Button variante="fantasma" onClick={aoCancelar}>
            {textoCancelar}
          </Button>
          <Button variante={perigo ? 'perigo' : 'primario'} onClick={aoConfirmar} carregando={carregando}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      {texto}
    </Modal>
  );
}
