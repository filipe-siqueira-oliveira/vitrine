'use server';
/**
 * Ações do painel do lojista (rodam no servidor, com a sessão de quem está logado).
 * O RLS garante que cada um só altera a própria loja; aqui também conferimos antes,
 * para dar uma mensagem clara em vez de "não aconteceu nada".
 * Depois de cada mudança, a página pública da loja é atualizada na hora.
 */
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { SLUG_VALIDO } from '@/data/repositorios/cardapio';
import { sessaoAdmin } from '@/data/repositorios/controle';
import {
  esquemaCategoriaEntrada,
  esquemaDadosLoja,
  esquemaItemEntrada,
  esquemaMensagensTextos,
  esquemaSenha,
  NOME_ARQUIVO,
  primeiroErro,
  type CategoriaEntrada,
  type DadosLojaEntrada,
  type ItemEntrada,
  type MensagensTextosEntrada,
} from '@/data/esquemas/lojista';

export type ResultadoAcao = { ok: true } | { ok: false; erro: string };

const SESSAO_EXPIRADA: ResultadoAcao = { ok: false, erro: 'Sua sessão expirou. Entre de novo.' };
const falha = (erro: string): ResultadoAcao => ({ ok: false, erro });

async function acessar(loja: string) {
  if (!SLUG_VALIDO.test(loja)) return null;
  const { supabase, usuario } = await sessaoAdmin();
  if (!usuario) return null;
  const { data } = await supabase.rpc('pode_editar_loja', { p_loja: loja });
  return data === true ? supabase : null;
}

/** Atualiza a página pública e o painel. `og`: também a imagem do link e o ícone da aba. */
function atualizar(loja: string, og = false) {
  revalidatePath(`/${loja}`);
  if (og) {
    revalidatePath(`/${loja}/opengraph-image`);
    revalidatePath(`/${loja}/icon`);
    revalidatePath(`/${loja}/apple-icon`);
  }
  revalidatePath(`/minha-loja/${loja}`, 'layout');
}

const idsValidos = (ids: unknown): ids is string[] =>
  Array.isArray(ids) && ids.length <= 500 && ids.every((id) => typeof id === 'string' && /^[0-9a-f-]{36}$/i.test(id));

/* ----------------------------------- ITENS ----------------------------------- */

export async function salvarItem(loja: string, entrada: ItemEntrada): Promise<ResultadoAcao> {
  const dados = esquemaItemEntrada.safeParse(entrada);
  if (!dados.success) return falha(primeiroErro(dados.error));
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const d = dados.data;

  const campos = {
    nome: d.nome,
    descricao: d.descricao,
    preco: d.preco,
    categoria: d.categoria,
    disponivel: d.disponivel,
    visivel: d.visivel,
    promocao: d.promocao,
    preco_promocional: d.precoPromocional,
    ...(d.foto !== undefined && { foto: d.foto }),
    ...(d.opcoes !== undefined && { opcoes: d.opcoes }),
  };

  // Item novo, ou item que mudou de categoria: vai para o fim da categoria.
  const proximaOrdem = async () => {
    const consulta = supabase.from('itens').select('ordem').eq('loja', loja).order('ordem', { ascending: false }).limit(1);
    const { data } = await (d.categoria === null ? consulta.is('categoria', null) : consulta.eq('categoria', d.categoria));
    return (data?.[0]?.ordem ?? 0) + 1;
  };

  if (d.id) {
    const { data: atual } = await supabase.from('itens').select('categoria').eq('id', d.id).eq('loja', loja).maybeSingle();
    if (!atual) return falha('Este item não existe mais. Atualize a página.');
    const ordem = atual.categoria !== d.categoria ? { ordem: await proximaOrdem() } : {};
    const { error } = await supabase.from('itens').update({ ...campos, ...ordem }).eq('id', d.id).eq('loja', loja);
    if (error) return falha(mensagemDoBanco(error));
  } else {
    const { error } = await supabase.from('itens').insert({ ...campos, loja, ordem: await proximaOrdem() });
    if (error) return falha(mensagemDoBanco(error));
  }
  atualizar(loja);
  return { ok: true };
}

export async function excluirItem(loja: string, id: string): Promise<ResultadoAcao> {
  if (!idsValidos([id])) return falha('Item inválido.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { error } = await supabase.from('itens').delete().eq('id', id).eq('loja', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

/** O botão "à venda / esgotado" da lista. */
export async function alterarDisponivel(loja: string, id: string, disponivel: boolean): Promise<ResultadoAcao> {
  if (!idsValidos([id]) || typeof disponivel !== 'boolean') return falha('Item inválido.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { error } = await supabase.from('itens').update({ disponivel }).eq('id', id).eq('loja', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

/** Recebe os ids na nova ordem (de uma categoria ou de todas). */
export async function reordenarItens(loja: string, ids: string[]): Promise<ResultadoAcao> {
  if (!idsValidos(ids)) return falha('Lista inválida.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { error } = await supabase.rpc('reordenar_itens', { p_ids: ids });
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

/* --------------------------------- CATEGORIAS --------------------------------- */

export async function salvarCategoria(loja: string, entrada: CategoriaEntrada): Promise<ResultadoAcao> {
  const dados = esquemaCategoriaEntrada.safeParse(entrada);
  if (!dados.success) return falha(primeiroErro(dados.error));
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { id, nome, visivel } = dados.data;

  if (id) {
    // Renomear muda o nome também nos itens (o banco faz isso sozinho).
    const { error } = await supabase.from('categorias').update({ nome, visivel }).eq('id', id).eq('loja', loja);
    if (error) return falha(mensagemDoBanco(error));
  } else {
    const { data } = await supabase.from('categorias').select('ordem').eq('loja', loja).order('ordem', { ascending: false }).limit(1);
    const { error } = await supabase.from('categorias').insert({ loja, nome, visivel, ordem: (data?.[0]?.ordem ?? 0) + 1 });
    if (error) return falha(mensagemDoBanco(error));
  }
  atualizar(loja);
  return { ok: true };
}

export async function excluirCategoria(loja: string, id: string): Promise<ResultadoAcao> {
  if (!idsValidos([id])) return falha('Categoria inválida.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  // Os itens dela continuam no cardápio, só que sem categoria (o banco faz isso sozinho).
  const { error } = await supabase.from('categorias').delete().eq('id', id).eq('loja', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

export async function reordenarCategorias(loja: string, ids: string[]): Promise<ResultadoAcao> {
  if (!idsValidos(ids)) return falha('Lista inválida.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { error } = await supabase.rpc('reordenar_categorias', { p_ids: ids });
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

/* ------------------------------- DADOS DA LOJA ------------------------------- */

export async function salvarDadosLoja(loja: string, entrada: DadosLojaEntrada): Promise<ResultadoAcao> {
  const dados = esquemaDadosLoja.safeParse(entrada);
  if (!dados.success) return falha(primeiroErro(dados.error));
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const d = dados.data;
  const { error } = await supabase
    .from('lojas')
    .update({
      nome: d.nome,
      descricao: d.descricao,
      horario: d.horario,
      endereco: d.endereco,
      instagram: d.instagram,
      whatsapp: d.whatsapp,
      aceita_entrega: d.aceitaEntrega,
      aceita_retirada: d.aceitaRetirada,
      taxa_entrega: d.taxaEntrega,
      aceita_pix: d.aceitaPix,
      aceita_dinheiro: d.aceitaDinheiro,
      aceita_cartao: d.aceitaCartao,
      chave_pix: d.chavePix,
      pede_data: d.pedeData,
    })
    .eq('slug', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja, true);
  return { ok: true };
}

/** `arquivo`: nome da foto já enviada ao Storage pelo navegador, ou null para tirar o logo. */
export async function definirLogo(loja: string, arquivo: string | null): Promise<ResultadoAcao> {
  if (arquivo !== null && !NOME_ARQUIVO.test(arquivo)) return falha('Arquivo inválido. Envie de novo.');
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { error } = await supabase.from('lojas').update({ logo: arquivo }).eq('slug', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja, true);
  return { ok: true };
}

/* ---------------------- APARÊNCIA E JEITO DE PEDIR ---------------------- */

const COR = /^#[0-9A-Fa-f]{6}$/;
const esquemaAparencia = z.object({
  estilo: z.enum(['vibrante', 'elegante']),
  principal: z.string().regex(COR, 'Escolha a cor principal de novo.'),
  destaque: z.string().regex(COR, 'Escolha a cor de destaque de novo.').nullable(),
  modoPedido: z.enum(['carrinho', 'direto']),
});

/** Estilo, cores e jeito de pedir (carrinho ou direto no WhatsApp). */
export async function salvarAparencia(loja: string, entrada: z.input<typeof esquemaAparencia>): Promise<ResultadoAcao> {
  const dados = esquemaAparencia.safeParse(entrada);
  if (!dados.success) return falha(primeiroErro(dados.error));
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const d = dados.data;
  const { error } = await supabase
    .from('lojas')
    .update({
      estilo: d.estilo,
      cor_principal: d.principal.toUpperCase(),
      cor_destaque: d.destaque?.toUpperCase() ?? null,
      modo_pedido: d.modoPedido,
    })
    .eq('slug', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja, true);
  return { ok: true };
}

/* ---------------------------- MENSAGENS E TEXTOS ---------------------------- */

/** Grava as mensagens do WhatsApp e os textos dos campos. Igual ao padrão = segue o padrão. */
export async function salvarMensagensETextos(loja: string, entrada: MensagensTextosEntrada): Promise<ResultadoAcao> {
  const dados = esquemaMensagensTextos.safeParse(entrada);
  if (!dados.success) return falha(primeiroErro(dados.error));
  const supabase = await acessar(loja);
  if (!supabase) return SESSAO_EXPIRADA;
  const { mensagens: m, textos } = dados.data;
  const { error } = await supabase
    .from('lojas')
    .update({
      msg_pedido_inicio: m.pedidoInicio,
      msg_pedido_fim: m.pedidoFim,
      msg_contato: m.contato,
      msg_item: m.item,
      textos,
    })
    .eq('slug', loja);
  if (error) return falha(mensagemDoBanco(error));
  atualizar(loja);
  return { ok: true };
}

/* ----------------------------------- CONTA ----------------------------------- */

export async function trocarSenha(senha: string): Promise<ResultadoAcao> {
  const valida = esquemaSenha.safeParse(senha);
  if (!valida.success) return falha(primeiroErro(valida.error));
  const { supabase, usuario } = await sessaoAdmin();
  if (!usuario) return SESSAO_EXPIRADA;
  const { error } = await supabase.auth.updateUser({ password: valida.data });
  if (error) {
    if (error.code === 'same_password') return falha('A senha nova precisa ser diferente da atual.');
    if (error.code === 'weak_password') return falha('Senha fraca demais. Use uma mais longa.');
    return falha(`Não foi possível trocar a senha: ${error.message}`);
  }
  return { ok: true };
}

/* ---------------------------------------------------------------------------- */

/** Traduz os erros mais comuns do banco para frases que o lojista entende. */
function mensagemDoBanco(error: { code?: string; message: string }): string {
  if (error.code === '23505') return 'Já existe uma categoria com esse nome.';
  if (error.code === '23503') return 'Essa categoria não existe mais. Atualize a página.';
  if (error.code === '42501') return 'Você não tem permissão para fazer isso.';
  if (error.code === '23514') return 'Algum valor está fora do formato esperado. Confira e tente de novo.';
  return `Não foi possível salvar: ${error.message}`;
}
