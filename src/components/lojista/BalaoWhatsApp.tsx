'use client';
/** Prévia de uma mensagem como ela aparece numa conversa do WhatsApp (com *negrito* e _itálico_). */
import type { ReactNode } from 'react';
import styled from 'styled-components';

const Conversa = styled.figure`
  display: grid;
  gap: 8px;
  margin: 0;
  min-width: 0;

  figcaption { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 650; }

  .fundo {
    padding: 14px 12px;
    border-radius: ${({ theme }) => theme.raio.grande};
    background: #efeae2;
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  }
  .balao {
    position: relative;
    margin-left: auto;
    width: fit-content;
    max-width: 100%;
    padding: 8px 10px;
    border-radius: 10px 0 10px 10px;
    background: #d9fdd3;
    color: #111b21;
    font-size: 14px;
    line-height: 1.4;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    box-shadow: 0 1px 0.5px rgb(11 20 26 / 0.13);
  }
  .vazio { color: #54656f; font-size: 13px; text-align: center; }
`;

/** Converte *negrito* e _itálico_ do WhatsApp em texto formatado (sem HTML cru). */
function formatar(texto: string): ReactNode[] {
  return texto.split(/(\*[^*\n]+\*|_[^_\n]+_)/g).map((parte, i) => {
    if (parte.length > 2 && parte.startsWith('*') && parte.endsWith('*')) return <strong key={i}>{parte.slice(1, -1)}</strong>;
    if (parte.length > 2 && parte.startsWith('_') && parte.endsWith('_')) return <em key={i}>{parte.slice(1, -1)}</em>;
    return parte;
  });
}

export function BalaoWhatsApp({ texto, legenda = 'Assim chega no seu WhatsApp:' }: { texto: string; legenda?: string }) {
  return (
    <Conversa>
      <figcaption>{legenda}</figcaption>
      <div className="fundo">
        {texto ? (
          <div className="balao">{formatar(texto)}</div>
        ) : (
          <p className="vazio">Sem mensagem: o WhatsApp abre com a conversa em branco.</p>
        )}
      </div>
    </Conversa>
  );
}
