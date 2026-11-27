'use client';
/** Barra fixa embaixo (celular e tablet): "Ver pedido · 3 itens · R$ 45,00". */
import styled, { keyframes } from 'styled-components';
import { formatarPreco } from '@/lib/formatar';
import type { ResumoPedido } from '@/domain/pedido';

const subir = keyframes`
  from { transform: translateY(110%); }
  to { transform: none; }
`;
const pulsar = keyframes`
  0% { transform: scale(1); }
  40% { transform: scale(1.22); }
  100% { transform: scale(1); }
`;

const Area = styled.div`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: ${({ theme }) => theme.z.barra};
  padding: 14px max(16px, env(safe-area-inset-left)) calc(12px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, ${({ theme }) => theme.cor.fundo} 55%, transparent);
  animation: ${subir} ${({ theme }) => theme.duracao.lenta} ${({ theme }) => theme.curva.saida};
  pointer-events: none;

  ${({ theme }) => theme.mq.desktop} { display: none; }
`;

const Botao = styled.button`
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 640px;
  min-height: 60px;
  margin: 0 auto;
  padding: 0 18px 0 12px;
  border: 0;
  border-radius: 18px;
  background: ${({ theme }) => theme.cor.destaque};
  color: ${({ theme }) => theme.cor.sobreDestaque};
  box-shadow: 0 14px 30px -12px ${({ theme }) => theme.cor.sombra};
  touch-action: manipulation;
  transition: transform ${({ theme }) => theme.duracao.rapida};
  &:active { transform: scale(0.98); }

  .qtd {
    display: grid;
    place-items: center;
    min-width: 32px;
    height: 32px;
    padding: 0 8px;
    border-radius: 99px;
    background: ${({ theme }) => theme.cor.sobreDestaque};
    color: ${({ theme }) => theme.cor.destaque};
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    animation: ${pulsar} ${({ theme }) => theme.duracao.media} ${({ theme }) => theme.curva.mola};
  }

  .rotulo { flex: 1; text-align: left; font-weight: 700; font-size: ${({ theme }) => theme.texto.md}; }

  .total {
    display: grid;
    justify-items: end;
    line-height: 1.1;
    font-variant-numeric: tabular-nums;
    strong { font-size: ${({ theme }) => theme.texto.md}; font-weight: 800; }
    small { font-size: ${({ theme }) => theme.texto.xs}; opacity: 0.85; }
  }
`;

export function BarraPedido({ resumo, aoAbrir }: { resumo: ResumoPedido; aoAbrir: () => void }) {
  const soACombinar = resumo.subtotal === 0 && resumo.temACombinar;
  const itens = resumo.quantidadeItens === 1 ? '1 item' : `${resumo.quantidadeItens} itens`;
  return (
    <Area>
      <Botao type="button" onClick={aoAbrir} aria-label={`Ver pedido, ${itens}`}>
        <span className="qtd" key={resumo.quantidadeItens} aria-hidden>
          {resumo.quantidadeItens}
        </span>
        <span className="rotulo">Ver pedido</span>
        <span className="total">
          <strong>{soACombinar ? 'A combinar' : formatarPreco(resumo.subtotal)}</strong>
          {resumo.temACombinar && !soACombinar && <small>+ itens a combinar</small>}
        </span>
      </Botao>
    </Area>
  );
}
