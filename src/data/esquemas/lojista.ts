/**
 * Validação do que o lojista envia pelo painel /minha-loja (zod).
 * As mensagens de erro aparecem para ele, então são frases simples.
 */
import { z } from 'zod';
import { CHAVES_TEXTO, MAX_TEXTO, textosParaGravar, type ChaveTexto } from '@/domain/textos';
import { MENSAGENS_PADRAO } from '@/lib/whatsapp/mensagens-padrao';
import { modeloParaBanco } from '@/lib/whatsapp/variaveis';
import { esquemaOpcoes } from './opcoes';

/** Texto opcional: vazio vira null. */
const opcional = (max: number, rotulo: string) =>
  z
    .string()
    .trim()
    .max(max, `${rotulo}: no máximo ${max} letras.`)
    .transform((v) => v || null);

const preco = z.number().min(0, 'O preço não pode ser negativo.').max(99999, 'Preço alto demais.');

/** Nome de arquivo gerado pelo painel ao enviar uma foto: "x-bacon-k3j9a2.webp" */
export const NOME_ARQUIVO = /^[a-z0-9][a-z0-9-]{0,80}\.(webp|jpg)$/;

export const esquemaItemEntrada = z
  .object({
    id: z.uuid().optional(),
    nome: z.string().trim().min(1, 'Dê um nome ao item.').max(120, 'Nome: no máximo 120 letras.'),
    descricao: opcional(600, 'Descrição'),
    preco: preco.nullable(),
    categoria: z.string().trim().min(1).max(80).nullable(),
    disponivel: z.boolean(),
    visivel: z.boolean(),
    promocao: z.boolean(),
    precoPromocional: preco.nullable(),
    /** undefined = não mexe na foto; null = tira a foto; texto = foto nova */
    foto: z.string().regex(NOME_ARQUIVO, 'Foto inválida. Envie de novo.').nullable().optional(),
    /** undefined = não mexe nas opções; [] = item sem opções */
    opcoes: esquemaOpcoes.optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.promocao) return;
    if (v.precoPromocional === null) {
      ctx.addIssue({ code: 'custom', path: ['precoPromocional'], message: 'Digite o preço da promoção.' });
    } else if (v.preco !== null && v.precoPromocional >= v.preco) {
      ctx.addIssue({
        code: 'custom',
        path: ['precoPromocional'],
        message: 'O preço da promoção precisa ser menor que o preço normal.',
      });
    }
  });
export type ItemEntrada = z.input<typeof esquemaItemEntrada>;

export const esquemaCategoriaEntrada = z.object({
  id: z.uuid().optional(),
  nome: z.string().trim().min(1, 'Dê um nome à categoria.').max(60, 'Nome: no máximo 60 letras.'),
  visivel: z.boolean(),
});
export type CategoriaEntrada = z.input<typeof esquemaCategoriaEntrada>;

/** WhatsApp: aceita "(62) 99860-2840", "62998602840" ou "+55 62 99860-2840". */
const whatsapp = z
  .string()
  .transform((v) => {
    const d = v.replace(/\D/g, '');
    return d.length === 10 || d.length === 11 ? `55${d}` : d;
  })
  .refine((d) => /^\d{12,13}$/.test(d), 'Digite o WhatsApp com DDD, ex: (11) 98888-7777.');

export const esquemaDadosLoja = z.object({
  nome: z.string().trim().min(1, 'Digite o nome da loja.').max(80, 'Nome: no máximo 80 letras.'),
  descricao: opcional(300, 'Descrição'),
  horario: opcional(120, 'Horário'),
  endereco: opcional(200, 'Endereço'),
  instagram: opcional(60, 'Instagram'),
  whatsapp,
  aceitaEntrega: z.boolean(),
  aceitaRetirada: z.boolean(),
  /** null = taxa a combinar; 0 = grátis */
  taxaEntrega: preco.nullable(),
  aceitaPix: z.boolean(),
  aceitaDinheiro: z.boolean(),
  aceitaCartao: z.boolean(),
  chavePix: opcional(120, 'Chave Pix'),
  pedeData: z.boolean(),
});
export type DadosLojaEntrada = z.input<typeof esquemaDadosLoja>;

export const MAX_MENSAGEM = 1000;

/** Uma mensagem do WhatsApp como o lojista escreveu. Igual ao padrão = null (segue o padrão). */
const mensagem = (chave: keyof typeof MENSAGENS_PADRAO, rotulo: string) =>
  z
    .string()
    .max(MAX_MENSAGEM, `${rotulo}: no máximo ${MAX_MENSAGEM} letras.`)
    .transform((v) => {
      const modelo = modeloParaBanco(v).trim();
      return modelo === MENSAGENS_PADRAO[chave] ? null : modelo;
    });

export const esquemaMensagensTextos = z.object({
  mensagens: z.object({
    pedidoInicio: mensagem('pedidoInicio', 'Começo do pedido'),
    pedidoFim: mensagem('pedidoFim', 'Fim do pedido'),
    contato: mensagem('contato', 'Botão de dúvida'),
    item: mensagem('item', 'Mensagem do item'),
  }),
  textos: z
    .object(
      Object.fromEntries(
        CHAVES_TEXTO.map((c) => [c, z.string().max(MAX_TEXTO, `Os textos dos campos têm no máximo ${MAX_TEXTO} letras.`).optional()]),
      ) as Record<ChaveTexto, z.ZodOptional<z.ZodString>>,
    )
    .transform(textosParaGravar),
});
export type MensagensTextosEntrada = z.input<typeof esquemaMensagensTextos>;

export const esquemaSenha = z
  .string()
  .min(8, 'Use pelo menos 8 caracteres.')
  .max(72, 'Senha longa demais (máximo 72 caracteres).');

/** Primeira mensagem de erro do zod, para mostrar ao lojista. */
export function primeiroErro(erro: z.ZodError): string {
  return erro.issues[0]?.message ?? 'Confira os dados e tente de novo.';
}
