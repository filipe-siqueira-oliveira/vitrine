/**
 * Transforma as paletas em variáveis CSS (--c-fundo, --c-texto, ...).
 *
 * Por que variáveis CSS? Porque o tema claro/escuro é escolhido no navegador (preferência
 * salva ou do sistema) ANTES da página aparecer, por um script minúsculo que só troca o
 * atributo `data-tema` do <html>. Como o styled-components usa `var(--c-...)`, nada precisa
 * ser recalculado e a tela nunca "pisca" com o tema errado.
 */
import type { Paleta, TemaCompleto } from './montarTema';

export const CHAVES_PALETA = [
  'fundo',
  'superficie',
  'superficieElevada',
  'superficieAfundada',
  'borda',
  'bordaForte',
  'texto',
  'textoSuave',
  'textoFraco',
  'faixa',
  'sobreFaixa',
  'marcaTexto',
  'destaque',
  'sobreDestaque',
  'destaqueTexto',
  'destaqueSuave',
  'perigo',
  'sucesso',
  'aviso',
  'whatsapp',
  'foco',
  'sombra',
  'sobreposicao',
] as const satisfies readonly (keyof Paleta)[];

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

export const nomeVariavel = (chave: keyof Paleta) => `--c-${kebab(chave)}`;

function declaracoes(p: Paleta): string {
  return CHAVES_PALETA.map((k) => `${nomeVariavel(k)}:${p[k]};`).join('');
}

/**
 * Gera o CSS do tema.
 * `forte = true` aumenta a especificidade (html:root) para que o tema de uma loja
 * sempre vença o tema padrão do site, independente da ordem dos <style>.
 */
export function cssDoTema(tema: TemaCompleto, forte = false): string {
  const raiz = forte ? 'html:root' : ':root';
  const claro = declaracoes(tema.claro);
  const escuro = declaracoes(tema.escuro);
  return [
    `${raiz}{${claro}color-scheme:light;}`,
    `${raiz}[data-tema=escuro]{${escuro}color-scheme:dark;}`,
    // Sem JavaScript: segue a preferência do sistema.
    `@media (prefers-color-scheme: dark){${raiz}:not([data-tema]){${escuro}color-scheme:dark;}}`,
  ].join('');
}

/**
 * Variáveis que mudam com o ESTILO da loja (hoje, a letra dos títulos).
 * O estilo vibrante usa os valores padrão (letra de letreiro), então não gera nada.
 */
export function cssDoEstilo(estilo: 'vibrante' | 'elegante'): string {
  if (estilo !== 'elegante') return '';
  return 'html:root{--titulo-familia:var(--fonte-serifa);--titulo-peso:500;--titulo-variacao:normal;--titulo-espaco:-0.012em;}';
}

/** O mesmo formato do tema, mas com `var(--c-...)` no lugar dos valores (para o styled-components). */
export const coresCss = Object.fromEntries(
  CHAVES_PALETA.map((k) => [k, `var(${nomeVariavel(k)})`]),
) as Record<(typeof CHAVES_PALETA)[number], string>;
