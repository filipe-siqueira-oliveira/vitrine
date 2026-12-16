/**
 * Contas da promoção. A etiqueta "−10%" do cardápio e a prévia do painel usam as MESMAS
 * funções, para a lojista ver no painel exatamente o que o cliente vai ver.
 */
import { normalizarOpcoes } from './opcoes';
import type { GrupoOpcoes } from './tipos';

/**
 * Qual preço vale e qual aparece riscado no cardápio. Com opções, os dois já incluem a escolha
 * mais barata de cada grupo (ver normalizarOpcoes).
 */
export function precosNoCardapio(item: {
  preco: number | null;
  promocao: boolean;
  precoPromocional: number | null;
  opcoes: GrupoOpcoes[];
}) {
  const promocional = item.promocao ? item.precoPromocional : null;
  const preco = promocional ?? item.preco;
  const precoAnterior = promocional !== null && item.preco !== null && item.preco > promocional ? item.preco : null;
  return normalizarOpcoes(preco, precoAnterior, item.opcoes);
}

/** % de desconto mostrado na etiqueta (inteiro). `null` se não houver desconto de pelo menos 1%. */
export function percentualDesconto(normal: number | null, promocional: number | null): number | null {
  if (normal === null || promocional === null || normal <= 0 || promocional >= normal) return null;
  const pct = Math.round((1 - promocional / normal) * 100);
  return pct >= 1 ? pct : null;
}

/** Preço com `pct`% de desconto, arredondado ao centavo (conta feita em centavos). */
export function precoComDesconto(normal: number, pct: number): number {
  return Math.round((Math.round(normal * 100) * (100 - pct)) / 100) / 100;
}

/** Lê o que a lojista digitou no campo de % ("10", "10%", "12,5"). Só aceita entre 0 e 100 (sem incluir). */
export function lerPercentual(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.]/g, '').replace(',', '.');
  if (!limpo) return null;
  const n = Number(limpo);
  return Number.isFinite(n) && n > 0 && n < 100 ? n : null;
}
