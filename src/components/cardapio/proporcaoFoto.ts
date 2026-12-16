/**
 * Formato das fotos (largura ÷ altura), para a janela do item mostrar a foto INTEIRA.
 *
 * Por quê: a lojista envia fotos em pé (uma cesta, um bolo na mão) e a janela cortava tudo
 * em 4:3 deitado, escondendo o topo e o fundo do produto. As miniaturas da lista anotam o
 * formato quando carregam; assim a janela já abre no formato certo, sem "pular" depois.
 */
import type { SyntheticEvent } from 'react';

/** Formato usado enquanto a foto não carregou (o mesmo das fotos de lanche, deitadas). */
export const PROPORCAO_PADRAO = 4 / 3;
/** Mais em pé que isso (ex.: 9:16 da câmera) não vale: a foto ocuparia a tela toda. */
const MAIS_ALTA = 3 / 4;
/** Mais deitada que isso (ex.: panorâmica) vira uma faixa fina demais. */
const MAIS_LARGA = 2;

const conhecidas = new Map<string, number>();

export function limitarProporcao(proporcao: number): number {
  return Math.min(MAIS_LARGA, Math.max(MAIS_ALTA, proporcao));
}

/** Formato já visto desta foto (em qualquer lugar da página), ou `undefined`. */
export function proporcaoConhecida(src: string): number | undefined {
  return conhecidas.get(src);
}

/** Anota o formato real da foto. Use no `onLoad` de qualquer `<Foto>` do cardápio. */
export function anotarProporcao(src: string, evento: SyntheticEvent<HTMLImageElement>): number | undefined {
  const { naturalWidth: largura, naturalHeight: altura } = evento.currentTarget;
  if (!largura || !altura) return undefined;
  const proporcao = largura / altura;
  conhecidas.set(src, proporcao);
  return proporcao;
}
