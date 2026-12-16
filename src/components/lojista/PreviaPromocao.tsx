'use client';
/**
 * Prévia da promoção no editor do item: o preço riscado, o novo preço e a etiqueta "−10%",
 * calculados pelas MESMAS funções do cardápio (precosNoCardapio e percentualDesconto).
 */
import styled from 'styled-components';
import { Preco } from '@/components/cardapio/Preco';
import { percentualDesconto, precosNoCardapio } from '@/domain/promocao';
import type { GrupoOpcoes } from '@/domain/tipos';
import { Etiqueta } from './comum';

/** "Desconto (%)" estreito + "Preço na promoção" largo, lado a lado. */
export const CamposPromocao = styled.div<{ $comPercentual: boolean }>`
  display: grid;
  grid-template-columns: ${({ $comPercentual }) => ($comPercentual ? 'minmax(0, 2fr) minmax(0, 3fr)' : '1fr')};
  gap: 12px;
  align-items: start;
  margin-top: 12px;
`;

const Caixa = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 12px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cor.superficieAfundada};

  .rotulo { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .linha { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
`;

interface Props {
  normal: number | null;
  promocional: number | null;
  opcoes: GrupoOpcoes[];
}

export function PreviaPromocao({ normal, promocional, opcoes }: Props) {
  if (promocional === null) return null;
  const precos = precosNoCardapio({ preco: normal, promocao: true, precoPromocional: promocional, opcoes });
  const pct = percentualDesconto(precos.precoAnterior, precos.preco);
  return (
    <Caixa>
      <span className="rotulo">Assim aparece no cardápio:</span>
      <div className="linha">
        <Preco valor={precos.preco} anterior={precos.precoAnterior} promocao aPartirDe={precos.aPartirDe} />
        {pct && <Etiqueta $tom="destaque">−{pct}%</Etiqueta>}
      </div>
    </Caixa>
  );
}
