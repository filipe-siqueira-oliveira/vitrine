/**
 * Validação dos dados que vêm do banco (zod).
 * Se uma célula estiver errada, em vez de quebrar a página geramos uma mensagem clara,
 * que aparece no /controle em "Problemas nos dados".
 */
import { z } from 'zod';
import { normalizarOpcoes } from '@/domain/opcoes';
import type { Item, Loja } from '@/domain/tipos';
import { urlDaFoto } from '@/lib/fotos';
import { esquemaOpcoes } from './opcoes';

/** Texto opcional: vazio ou só espaços vira null. */
const textoOpcional = z
  .string()
  .nullish()
  .transform((v) => {
    const t = v?.trim();
    return t ? t : null;
  });

const precoOpcional = z
  .number({ error: 'precisa ser um número (ex: 24.90)' })
  .nonnegative('não pode ser negativo')
  .nullish()
  .transform((v) => (v === undefined ? null : v));

const cor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'precisa estar no formato #RRGGBB (ex: #E4572E)');

export const esquemaLoja = z
  .object({
    slug: z.string().min(1),
    nome: z.string().trim().min(1, 'está vazio'),
    descricao: textoOpcional,
    logo: textoOpcional,
    cor_principal: cor,
    cor_destaque: cor.nullable(),
    whatsapp: z.string().regex(/^\d{12,13}$/, 'precisa ter DDD e número (ex: 11988887777)'),
    instagram: textoOpcional,
    horario: textoOpcional,
    endereco: textoOpcional,
    modo_pedido: z.enum(['carrinho', 'direto'], { error: 'precisa ser "carrinho" ou "direto"' }),
    estilo: z.enum(['vibrante', 'elegante'], { error: 'precisa ser "vibrante" ou "elegante"' }).default('vibrante'),
    aceita_entrega: z.boolean(),
    aceita_retirada: z.boolean(),
    taxa_entrega: precoOpcional,
    aceita_pix: z.boolean(),
    aceita_dinheiro: z.boolean(),
    aceita_cartao: z.boolean(),
    chave_pix: textoOpcional,
    pede_data: z.boolean(),
    demonstracao: z.boolean().default(false),
    msg_item: textoOpcional,
    msg_pedido_inicio: textoOpcional,
    msg_pedido_fim: textoOpcional,
    msg_contato: textoOpcional,
  })
  .transform(
    (l): Loja => ({
      slug: l.slug,
      nome: l.nome,
      descricao: l.descricao,
      logoUrl: urlDaFoto(l.slug, l.logo),
      cores: { principal: l.cor_principal.toUpperCase(), destaque: l.cor_destaque?.toUpperCase() ?? null },
      whatsapp: l.whatsapp,
      instagram: l.instagram?.replace(/^@/, '') ?? null,
      horario: l.horario,
      endereco: l.endereco,
      modoPedido: l.modo_pedido,
      estilo: l.estilo,
      entrega: { aceitaEntrega: l.aceita_entrega, aceitaRetirada: l.aceita_retirada, taxa: l.taxa_entrega },
      pagamento: { pix: l.aceita_pix, dinheiro: l.aceita_dinheiro, cartao: l.aceita_cartao, chavePix: l.chave_pix },
      pedeData: l.pede_data,
      demonstracao: l.demonstracao,
      mensagens: {
        item: l.msg_item,
        pedidoInicio: l.msg_pedido_inicio,
        pedidoFim: l.msg_pedido_fim,
        contato: l.msg_contato,
      },
    }),
  );

export const esquemaCategoria = z.object({
  id: z.string(),
  nome: z.string().trim().min(1, 'está vazio'),
  ordem: z.number().int(),
});

export type CategoriaValidada = z.output<typeof esquemaCategoria>;

const esquemaItemCru = z.object({
  id: z.string(),
  nome: z.string().trim().min(1, 'está vazio'),
  categoria: textoOpcional,
  descricao: textoOpcional,
  preco: precoOpcional,
  preco_promocional: precoOpcional,
  promocao: z.boolean(),
  foto: textoOpcional,
  ordem: z.number().int(),
  disponivel: z.boolean(),
  // Banco antigo (antes da coluna existir) ou célula vazia: sem opções
  opcoes: esquemaOpcoes.nullish().transform((v) => v ?? []),
});

/**
 * Valida um item e já calcula qual preço vale e qual aparece riscado. Com opções, os dois
 * já incluem a escolha mais barata de cada grupo (ver normalizarOpcoes).
 */
export function esquemaItem(slugLoja: string) {
  return esquemaItemCru.transform((i): Item => {
    const temPrecoPromocional = i.promocao && i.preco_promocional !== null;
    const preco = temPrecoPromocional ? i.preco_promocional : i.preco;
    const precoAnterior =
      temPrecoPromocional && i.preco !== null && i.preco > (i.preco_promocional as number) ? i.preco : null;
    const comOpcoes = normalizarOpcoes(preco, precoAnterior, i.opcoes);
    return {
      id: i.id,
      nome: i.nome,
      descricao: i.descricao,
      categoria: i.categoria,
      fotoUrl: urlDaFoto(slugLoja, i.foto),
      disponivel: i.disponivel,
      emPromocao: i.promocao,
      preco: comOpcoes.preco,
      precoAnterior: comOpcoes.precoAnterior,
      ordem: i.ordem,
      opcoes: comOpcoes.opcoes,
      aPartirDe: comOpcoes.aPartirDe,
    };
  });
}

/** Transforma os erros do zod em frases curtas: "preco: precisa ser um número". */
export function descreverErros(erro: z.ZodError): string[] {
  return erro.issues.map((p) => (p.path.length ? `${p.path.join('.')}: ${p.message}` : p.message));
}
