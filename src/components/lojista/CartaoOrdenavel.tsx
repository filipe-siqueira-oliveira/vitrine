'use client';
/**
 * Lista em cartão que pode mudar de ordem: no modo "Mudar ordem", cada linha ganha uma alça
 * para arrastar (⋮⋮) e setas para subir/descer. Fora dele, mostra o controle normal da linha.
 * Usada nos itens (dentro de cada categoria) e nas categorias.
 */
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from '@/components/ui';
import { Cartao, Linha } from './comum';
import { mover, useArrastar } from './useArrastar';

interface Props<T> {
  itens: T[];
  id: (t: T) => string;
  nome: (t: T) => string;
  ordenando: boolean;
  aoReordenar: (ids: string[]) => void;
  apagada?: (t: T) => boolean;
  /** O botão que abre a edição (miniatura, nome, detalhes) */
  conteudo: (t: T) => ReactNode;
  /** O que fica à direita fora do modo de ordem (ex.: "À venda") */
  controle: (t: T) => ReactNode;
}

export function CartaoOrdenavel<T>({ itens, id, nome, ordenando, aoReordenar, apagada, conteudo, controle }: Props<T>) {
  const ids = itens.map(id);
  const reordenar = (de: number, para: number) => aoReordenar(mover(ids, de, para));
  const { lista, alca, estilo, arrastando } = useArrastar<HTMLUListElement>(reordenar);

  return (
    <Cartao ref={lista} data-ordenando={ordenando || undefined}>
      {itens.map((t, i) => (
        <Linha key={ids[i]} $apagada={apagada?.(t)} style={estilo(i)} data-arrastando={arrastando === i || undefined}>
          {ordenando && (
            <span className="alca" title="Arraste para mudar a posição" aria-hidden {...alca(i)}>
              <GripVertical size={20} />
            </span>
          )}
          {conteudo(t)}
          <div className="controle">
            {ordenando ? (
              <>
                <IconButton rotulo={`Subir ${nome(t)}`} variante="fantasma" disabled={i === 0} onClick={() => reordenar(i, i - 1)}>
                  <ArrowUp size={20} />
                </IconButton>
                <IconButton rotulo={`Descer ${nome(t)}`} variante="fantasma" disabled={i === itens.length - 1} onClick={() => reordenar(i, i + 1)}>
                  <ArrowDown size={20} />
                </IconButton>
              </>
            ) : (
              controle(t)
            )}
          </div>
        </Linha>
      ))}
    </Cartao>
  );
}
