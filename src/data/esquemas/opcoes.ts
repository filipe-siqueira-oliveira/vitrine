/**
 * Formato das opções do item (coluna `opcoes` da tabela itens). Vale ao ler o cardápio e ao
 * salvar pelo painel. As mensagens aparecem para o lojista, então são frases simples.
 *
 *   [{ "titulo": "Bebida", "escolhas": [{ "nome": "Suco de uva" }, { "nome": "Mini espumante", "acrescimo": 10 }] }]
 */
import { z } from 'zod';
import type { GrupoOpcoes } from '@/domain/tipos';

export const LIMITES_OPCOES = { grupos: 5, escolhas: 12, titulo: 40, nome: 60 } as const;

const esquemaEscolha = z.object({
  nome: z
    .string({ error: 'Opções: cada escolha precisa de um nome.' })
    .trim()
    .min(1, 'Opções: cada escolha precisa de um nome.')
    .max(LIMITES_OPCOES.nome, `Opções: o nome de cada escolha pode ter até ${LIMITES_OPCOES.nome} letras.`),
  acrescimo: z
    .number({ error: 'Opções: o valor a mais precisa ser um número (ex: 10).' })
    .nonnegative('Opções: o valor a mais não pode ser negativo.')
    .max(99999, 'Opções: valor a mais alto demais.')
    .nullish()
    .transform((v) => v ?? 0),
});

const esquemaGrupo = z
  .object({
    titulo: z
      .string({ error: 'Opções: dê um nome a cada grupo (ex: Bebida).' })
      .trim()
      .min(1, 'Opções: dê um nome a cada grupo (ex: Bebida).')
      .max(LIMITES_OPCOES.titulo, `Opções: o nome do grupo pode ter até ${LIMITES_OPCOES.titulo} letras.`),
    escolhas: z
      .array(esquemaEscolha, { error: 'Opções: cada grupo precisa de uma lista de escolhas.' })
      .min(1, 'Opções: cada grupo precisa de pelo menos uma escolha.')
      .max(LIMITES_OPCOES.escolhas, `Opções: cada grupo pode ter até ${LIMITES_OPCOES.escolhas} escolhas.`),
  })
  .superRefine((g, ctx) => {
    const vistos = new Set<string>();
    for (const e of g.escolhas) {
      const chave = e.nome.toLowerCase();
      if (vistos.has(chave)) {
        ctx.addIssue({ code: 'custom', path: ['escolhas'], message: `Opções: “${e.nome}” aparece duas vezes em “${g.titulo}”.` });
      }
      vistos.add(chave);
    }
  });

export const esquemaOpcoes = z
  .array(esquemaGrupo, { error: 'Opções: precisa ser uma lista de grupos, ex: [{"titulo":"Bebida","escolhas":[{"nome":"Suco"}]}].' })
  .max(LIMITES_OPCOES.grupos, `Opções: no máximo ${LIMITES_OPCOES.grupos} grupos por item.`)
  .superRefine((grupos, ctx) => {
    const vistos = new Set<string>();
    for (const g of grupos) {
      const chave = g.titulo.toLowerCase();
      if (vistos.has(chave)) ctx.addIssue({ code: 'custom', message: `Opções: o grupo “${g.titulo}” aparece duas vezes.` });
      vistos.add(chave);
    }
  }) satisfies z.ZodType<GrupoOpcoes[], unknown>;
