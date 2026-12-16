/**
 * Opções do item (ex.: "Bebida: suco de uva ou mini espumante + R$ 10"). O cliente escolhe
 * UMA em cada grupo. Regras puras, sem tela.
 *
 * As escolhas de uma linha do pedido são guardadas pelo NOME, uma por grupo, na ordem dos
 * grupos: ['Mini espumante', 'Mini chocotone'].
 */
import type { GrupoOpcoes, Item } from './tipos';

const centavos = (v: number) => Math.round(v * 100) / 100;

/**
 * Embute no preço a escolha mais barata de cada grupo, para o preço do cardápio já ser o
 * "a partir de" certo. Os acréscimos passam a contar a partir dele (o mais barato fica 0).
 */
export function normalizarOpcoes(preco: number | null, precoAnterior: number | null, grupos: GrupoOpcoes[]) {
  const minimos = grupos.map((g) => Math.min(...g.escolhas.map((e) => e.acrescimo)));
  const base = centavos(minimos.reduce((s, m) => s + m, 0));
  const opcoes = grupos.map((g, i) => ({
    titulo: g.titulo,
    escolhas: g.escolhas.map((e) => ({ nome: e.nome, acrescimo: centavos(e.acrescimo - minimos[i]) })),
  }));
  return {
    preco: preco === null ? null : centavos(preco + base),
    precoAnterior: precoAnterior === null ? null : centavos(precoAnterior + base),
    opcoes,
    aPartirDe: preco !== null && opcoes.some((g) => g.escolhas.some((e) => e.acrescimo > 0)),
  };
}

/** O que já vem marcado ao abrir o item: a primeira escolha de cada grupo. */
export function escolhasIniciais(opcoes: GrupoOpcoes[]): string[] {
  return opcoes.map((g) => g.escolhas[0]?.nome ?? '');
}

/** As escolhas (uma por grupo) batem com as opções ATUAIS do item? */
export function escolhasValidas(opcoes: GrupoOpcoes[], escolhas: readonly string[]): boolean {
  return escolhas.length === opcoes.length && opcoes.every((g, i) => g.escolhas.some((e) => e.nome === escolhas[i]));
}

/** Preço de UMA unidade com as escolhas feitas. null = sob consulta. */
export function precoComEscolhas(item: Pick<Item, 'preco' | 'opcoes'>, escolhas: readonly string[]): number | null {
  if (item.preco === null) return null;
  const acrescimo = item.opcoes.reduce((s, g, i) => s + (g.escolhas.find((e) => e.nome === escolhas[i])?.acrescimo ?? 0), 0);
  return centavos(item.preco + acrescimo);
}

/** "Bebida: Mini espumante · Panetone: Mini chocotone" */
export function descreverEscolhas(opcoes: GrupoOpcoes[], escolhas: readonly string[]): string {
  return opcoes.map((g, i) => `${g.titulo}: ${escolhas[i] ?? ''}`).join(' · ');
}
