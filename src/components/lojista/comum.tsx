'use client';
/** Peças repetidas nas telas do painel do lojista. */
import type { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { Switch } from '@/components/ui/antd';

/** Barra acima das listas: contagem à esquerda, botões à direita. */
export const BarraLista = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;

  .contagem { color: ${({ theme }) => theme.cor.textoSuave}; font-size: ${({ theme }) => theme.texto.sm}; }
  .botoes { display: flex; gap: 8px; margin-left: auto; }
`;

export const Dica = styled.p`
  margin: -4px 0 14px;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cor.destaqueSuave};
  font-size: ${({ theme }) => theme.texto.sm};
`;

export const TituloGrupo = styled.h2`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 26px 0 8px;
  font-size: ${({ theme }) => theme.texto.lg};
  font-weight: 800;
  font-variation-settings: ${({ theme }) => theme.fonte.letreiro};

  &:first-of-type { margin-top: 6px; }
  .n { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 500; font-variation-settings: normal; color: ${({ theme }) => theme.cor.textoFraco}; }
`;

/** Lista de linhas em um cartão só, separadas por fios. */
export const Cartao = styled.ul`
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  overflow: hidden;

  > li + li { border-top: 1px solid ${({ theme }) => theme.cor.borda}; }
`;

/** Linha: área clicável (abre a edição) + controle à direita. */
export const Linha = styled.li<{ $apagada?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding-right: 12px;

  .abrir {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 4px 12px 14px;
    border: 0;
    background: none;
    color: inherit;
    text-align: left;
    ${({ $apagada }) => $apagada && css`opacity: 0.6;`}
  }
  .abrir:focus-visible { outline-offset: -3px; }
  /* Alça de arrastar (modo "Mudar ordem"): o dedo arrasta a linha sem rolar a página */
  .alca {
    align-self: stretch;
    display: grid;
    place-items: center;
    width: 40px;
    margin-right: -14px;
    flex-shrink: 0;
    color: ${({ theme }) => theme.cor.textoSuave};
    cursor: grab;
    touch-action: none;
    user-select: none;
  }
  &[data-arrastando] .alca { cursor: grabbing; }
  .texto { min-width: 0; display: grid; gap: 2px; }
  .nome { font-weight: 650; overflow-wrap: anywhere; }
  .detalhe { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; font-variant-numeric: tabular-nums; }
  .detalhe s { color: ${({ theme }) => theme.cor.textoFraco}; }
  .controle { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
  .venda { display: grid; justify-items: center; gap: 2px; min-width: 64px; font-size: ${({ theme }) => theme.texto.xs}; font-weight: 600; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

export const Etiqueta = styled.span<{ $tom?: 'perigo' | 'destaque' | 'neutro' }>`
  display: inline-block;
  padding: 1px 8px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  font-size: ${({ theme }) => theme.texto.xs};
  font-weight: 700;
  ${({ $tom = 'neutro', theme }) =>
    $tom === 'perigo'
      ? css`background: color-mix(in srgb, ${theme.cor.perigo} 14%, transparent); color: ${theme.cor.perigo};`
      : $tom === 'destaque'
        ? css`background: ${theme.cor.destaqueSuave}; color: ${theme.cor.destaqueTexto};`
        : css`background: ${theme.cor.superficieAfundada}; color: ${theme.cor.textoSuave};`}
`;

export const Miniatura = styled.span`
  position: relative;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: ${({ theme }) => theme.raio.medio};
  overflow: hidden;
  background: ${({ theme }) => theme.cor.superficieAfundada};
  color: ${({ theme }) => theme.cor.textoFraco};
  font-weight: 800;
  font-size: ${({ theme }) => theme.texto.sm};
  img { object-fit: cover; }
`;

/** Corpo das janelas de edição. */
export const CorpoJanela = styled.div`
  display: grid;
  gap: 18px;
  padding: 20px;

  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; }
  .lado-a-lado { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .excluir { justify-self: start; margin-top: 4px; }
`;

const CaixaSwitch = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;

  .rotulo { font-weight: 650; font-size: ${({ theme }) => theme.texto.sm}; }
  .dica { margin-top: 2px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

/** Liga/desliga com título e explicação. */
export function LinhaSwitch({
  rotulo,
  dica,
  ligado,
  aoMudar,
  children,
}: {
  rotulo: string;
  dica?: ReactNode;
  ligado: boolean;
  aoMudar: (v: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <div>
      <CaixaSwitch>
        <div>
          <p className="rotulo">{rotulo}</p>
          {dica && <p className="dica">{dica}</p>}
        </div>
        <Switch ligado={ligado} aoMudar={aoMudar} rotulo={rotulo} />
      </CaixaSwitch>
      {ligado && children}
    </div>
  );
}

/** "24,9" → "24,90" para mostrar nos campos de preço. */
export const precoParaCampo = (v: number | null) => (v === null ? '' : v.toFixed(2).replace('.', ','));
