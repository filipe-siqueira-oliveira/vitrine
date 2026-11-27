'use client';
/** Desktop: o pedido fica numa coluna lateral fixa (substitui a barra de baixo). */
import { ShoppingBag } from 'lucide-react';
import styled from 'styled-components';
import { Button, IconeWhatsApp } from '@/components/ui';
import { usePedido, useResumoPedido } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import { Comanda } from './Comanda';

const Lateral = styled.aside`
  display: none;

  ${({ theme }) => theme.mq.desktop} {
    display: block;
    position: sticky;
    top: 24px;
    align-self: start;
    margin-top: 28px;
  }
`;

const Cartao = styled.div`
  display: grid;
  gap: 16px;
  max-height: calc(100dvh - 48px);
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  h2 {
    font-size: ${({ theme }) => theme.texto.xl};
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1;
  }

  .rolagem { overflow-y: auto; min-height: 0; margin: 0 -4px; padding: 0 4px; }

  .vazio {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 28px 8px;
    text-align: center;
    color: ${({ theme }) => theme.cor.textoSuave};
    svg { color: ${({ theme }) => theme.cor.textoFraco}; margin-bottom: 4px; }
    strong { color: ${({ theme }) => theme.cor.texto}; }
  }
`;

export function PainelPedido({ linkContato }: { linkContato: string }) {
  const resumo = useResumoPedido();
  const alterarQuantidade = usePedido((e) => e.alterarQuantidade);
  const remover = usePedido((e) => e.remover);
  const abrirPedido = useInterface((e) => e.abrirPedido);
  const vazio = resumo.linhas.length === 0;

  return (
    <Lateral aria-label="Seu pedido">
      <Cartao>
        <h2>Seu pedido</h2>
        {vazio ? (
          <div className="vazio">
            <ShoppingBag size={32} aria-hidden />
            <strong>Seu pedido está vazio</strong>
            <p>Toque em um item ou no + para adicionar.</p>
          </div>
        ) : (
          <>
            <div className="rolagem">
              <Comanda resumo={resumo} editavel aoMudarQuantidade={alterarQuantidade} aoRemover={remover} />
            </div>
            <Button bloco tamanho="lg" onClick={() => abrirPedido('dados')}>
              Finalizar pedido
            </Button>
          </>
        )}
        <Button variante="whatsapp" bloco href={linkContato} target="_blank" rel="noopener noreferrer" icone={<IconeWhatsApp size={20} />}>
          Falar com a loja
        </Button>
      </Cartao>
    </Lateral>
  );
}
