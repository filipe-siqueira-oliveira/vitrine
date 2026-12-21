/**
 * Conversão entre as opções do item (como ficam no banco) e os campos de texto da janela de
 * edição do painel. Sem tela, para dar para testar.
 */
import { esquemaOpcoes, LIMITES_OPCOES } from '@/data/esquemas/opcoes';
import type { GrupoOpcoes } from '@/domain/tipos';
import { lerValor } from '@/lib/formatar';

export interface EscolhaEmEdicao {
  nome: string;
  /** Texto do campo "valor a mais" (ex.: "10,00"); vazio = sem acréscimo */
  acrescimo: string;
}

export interface GrupoEmEdicao {
  titulo: string;
  escolhas: EscolhaEmEdicao[];
}

const paraCampo = (v: number) => (v ? v.toFixed(2).replace('.', ',') : '');

/** Do banco para os campos. `valido: false` = a coluna tinha algo fora do formato. */
export function paraEdicao(opcoes: unknown): { grupos: GrupoEmEdicao[]; valido: boolean } {
  const r = esquemaOpcoes.safeParse(opcoes ?? []);
  if (!r.success) return { grupos: [], valido: false };
  return {
    grupos: r.data.map((g) => ({ titulo: g.titulo, escolhas: g.escolhas.map((e) => ({ nome: e.nome, acrescimo: paraCampo(e.acrescimo) })) })),
    valido: true,
  };
}

/** Grupo novo já com duas linhas em branco (o normal é ter pelo menos duas escolhas). */
export const grupoNovo = (): GrupoEmEdicao => ({ titulo: '', escolhas: [{ nome: '', acrescimo: '' }, { nome: '', acrescimo: '' }] });

/**
 * Dos campos para o formato do banco. Linhas e grupos totalmente em branco são ignorados.
 * O resto (nome faltando, repetido etc.) é conferido pelo esquemaOpcoes ao salvar.
 */
export function deEdicao(grupos: GrupoEmEdicao[]): { ok: true; opcoes: GrupoOpcoes[] } | { ok: false; erro: string } {
  const opcoes: GrupoOpcoes[] = [];
  for (const g of grupos) {
    const linhas = g.escolhas.filter((e) => e.nome.trim() || e.acrescimo.trim());
    if (!g.titulo.trim() && !linhas.length) continue;
    const escolhas = [];
    for (const e of linhas) {
      const acrescimo = e.acrescimo.trim() ? lerValor(e.acrescimo) : 0;
      if (acrescimo === null) {
        return { ok: false, erro: `Opções: o valor a mais de “${e.nome.trim() || 'uma escolha'}” não está certo. Use só números, ex: 10,00.` };
      }
      escolhas.push({ nome: e.nome.trim(), acrescimo });
    }
    opcoes.push({ titulo: g.titulo.trim(), escolhas });
  }
  return { ok: true, opcoes };
}

/**
 * Para a PRÉVIA, enquanto a pessoa ainda digita: fica só o que já está completo (grupo com
 * nome e escolhas com nome, sem repetidos). Assim o item não some da prévia no meio da digitação.
 */
export function opcoesParaPrevia(grupos: GrupoEmEdicao[]): GrupoOpcoes[] {
  const titulos = new Set<string>();
  const opcoes: GrupoOpcoes[] = [];
  for (const g of grupos) {
    const titulo = g.titulo.trim().slice(0, LIMITES_OPCOES.titulo);
    if (!titulo || titulos.has(titulo.toLowerCase())) continue;
    const nomes = new Set<string>();
    const escolhas = [];
    for (const e of g.escolhas) {
      const nome = e.nome.trim().slice(0, LIMITES_OPCOES.nome);
      if (!nome || nomes.has(nome.toLowerCase())) continue;
      nomes.add(nome.toLowerCase());
      escolhas.push({ nome, acrescimo: (e.acrescimo.trim() && lerValor(e.acrescimo)) || 0 });
    }
    if (!escolhas.length) continue;
    titulos.add(titulo.toLowerCase());
    opcoes.push({ titulo, escolhas: escolhas.slice(0, LIMITES_OPCOES.escolhas) });
  }
  const r = esquemaOpcoes.safeParse(opcoes.slice(0, LIMITES_OPCOES.grupos));
  return r.success ? r.data : [];
}
