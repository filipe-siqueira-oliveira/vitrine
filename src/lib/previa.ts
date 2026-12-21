/**
 * Prévia da aparência (estilo, cores e jeito de pedir) antes de salvar.
 * O painel monta o endereço /previa/<loja>?estilo=...&modo=...&principal=...&destaque=...
 * e a página de prévia lê esses valores. Valor inválido é ignorado (fica o da loja).
 */
import type { EstiloVisual, ModoPedido } from '@/domain/tipos';

export interface Aparencia {
  estilo: EstiloVisual;
  /** Jeito de pedir: carrinho ou direto no WhatsApp */
  modo: ModoPedido;
  principal: string;
  /** null = usa a cor principal também como destaque */
  destaque: string | null;
}

const COR = /^#[0-9A-Fa-f]{6}$/;
export const corValida = (v: unknown): v is string => typeof v === 'string' && COR.test(v);

type Parametros = Record<string, string | string[] | undefined>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function lerPrevia(params: Parametros, atual: Aparencia): Aparencia {
  const estilo = um(params.estilo);
  const principal = um(params.principal);
  const destaque = um(params.destaque);
  const modo = um(params.modo);
  return {
    estilo: estilo === 'vibrante' || estilo === 'elegante' ? estilo : atual.estilo,
    modo: modo === 'carrinho' || modo === 'direto' ? modo : atual.modo,
    principal: corValida(principal) ? principal.toUpperCase() : atual.principal,
    destaque: destaque === '' ? null : corValida(destaque) ? destaque.toUpperCase() : atual.destaque,
  };
}

export function urlPrevia(slug: string, a: Aparencia): string {
  const q = new URLSearchParams({ estilo: a.estilo, modo: a.modo, principal: a.principal, destaque: a.destaque ?? '' });
  return `/previa/${encodeURIComponent(slug)}?${q.toString()}`;
}

/* ===================================================================================
 * PRÉVIA AO VIVO
 *
 * O painel mostra a página da loja num iframe (/previa/<loja>) e manda para ela, por
 * postMessage, o RASCUNHO: o que a pessoa está digitando e ainda não salvou. A página de
 * prévia junta o rascunho aos dados salvos e redesenha o cardápio na hora, usando as
 * mesmas regras da página de verdade (validarCardapio).
 * =================================================================================== */

/** Linha da loja como vem do banco (com `categorias` e `itens`). */
export type LinhaLoja = Record<string, unknown> & { itens?: Record<string, unknown>[] };

export interface RascunhoPrevia {
  /** Colunas da loja (formato do banco) que mudaram e ainda não foram salvas */
  loja?: Record<string, unknown>;
  /** Logo escolhido e ainda não enviado (endereço local da imagem). null = sem logo */
  logoUrl?: string | null;
  /** Item sendo editado (formato do banco). `linha.id` null = item novo */
  item?: { linha: Record<string, unknown>; fotoUrl?: string | null };
}

/** O que a prévia deve mostrar: o topo, um item (na lista ou aberto) ou o formulário do pedido. */
export type FocoPrevia = { tipo: 'topo' } | { tipo: 'item'; id: string; abrir: boolean } | { tipo: 'pedido' };

export const MSG_PRONTA = 'previa:pronta';
export const MSG_RASCUNHO = 'previa:rascunho';

export interface MensagemRascunho {
  tipo: typeof MSG_RASCUNHO;
  rascunho: RascunhoPrevia;
  foco: FocoPrevia | null;
  /** Muda só quando o foco muda: a prévia rola/abre uma vez, não a cada letra digitada */
  vezFoco: number;
}

/** id usado na prévia para um item que ainda não foi criado */
export const ID_ITEM_NOVO = 'item-novo';

/** Só estas colunas da loja podem vir no rascunho (nunca slug, id, itens…). */
const COLUNAS_LOJA = new Set([
  'nome', 'descricao', 'horario', 'endereco', 'instagram',
  'estilo', 'cor_principal', 'cor_destaque', 'modo_pedido',
  'aceita_entrega', 'aceita_retirada', 'taxa_entrega',
  'aceita_pix', 'aceita_dinheiro', 'aceita_cartao', 'chave_pix', 'pede_data',
  'textos', 'msg_item', 'msg_pedido_inicio', 'msg_pedido_fim', 'msg_contato',
]);
const COLUNAS_ITEM = new Set(['nome', 'descricao', 'preco', 'preco_promocional', 'promocao', 'categoria', 'disponivel', 'foto', 'opcoes']);

const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const filtrar = (o: Record<string, unknown>, permitidas: Set<string>) =>
  Object.fromEntries(Object.entries(o).filter(([k]) => permitidas.has(k)));

/** Confere a mensagem que chegou do painel. Qualquer coisa fora do formato é ignorada. */
export function lerMensagemRascunho(dados: unknown): MensagemRascunho | null {
  if (!objeto(dados) || dados.tipo !== MSG_RASCUNHO || !objeto(dados.rascunho)) return null;
  const r = dados.rascunho;
  const rascunho: RascunhoPrevia = {};
  if (objeto(r.loja)) rascunho.loja = filtrar(r.loja, COLUNAS_LOJA);
  if (r.logoUrl === null || typeof r.logoUrl === 'string') rascunho.logoUrl = r.logoUrl;
  if (objeto(r.item) && objeto(r.item.linha)) {
    const id = r.item.linha.id;
    rascunho.item = {
      linha: { ...filtrar(r.item.linha, COLUNAS_ITEM), id: typeof id === 'string' ? id : null, visivel: r.item.linha.visivel !== false },
    };
    if (r.item.fotoUrl === null || typeof r.item.fotoUrl === 'string') rascunho.item.fotoUrl = r.item.fotoUrl;
  }
  const f = dados.foco;
  let foco: FocoPrevia | null = null;
  if (objeto(f) && (f.tipo === 'topo' || f.tipo === 'pedido')) foco = { tipo: f.tipo };
  if (objeto(f) && f.tipo === 'item' && typeof f.id === 'string') foco = { tipo: 'item', id: f.id, abrir: f.abrir === true };
  return { tipo: MSG_RASCUNHO, rascunho, foco, vezFoco: typeof dados.vezFoco === 'number' ? dados.vezFoco : 0 };
}

/** Valores de um item que ainda não existe, para o que o rascunho não disser. */
const ITEM_EM_BRANCO = {
  descricao: null, preco: null, preco_promocional: null, promocao: false, categoria: null, foto: null, disponivel: true, opcoes: [],
};

/** Junta o rascunho à linha salva da loja (antes de montar o cardápio). */
export function aplicarRascunho(linha: LinhaLoja, r: RascunhoPrevia): LinhaLoja {
  const saida: LinhaLoja = r.loja ? { ...linha, ...filtrar(r.loja, COLUNAS_LOJA) } : { ...linha };
  if (!r.item) return saida;

  const itens = linha.itens ?? [];
  const id = typeof r.item.linha.id === 'string' ? r.item.linha.id : ID_ITEM_NOVO;
  const antigo = itens.find((i) => i.id === id);
  const outros = itens.filter((i) => i.id !== id);
  // Item escondido ("Mostrar no cardápio" desligado) some da prévia, como some do cardápio.
  if (r.item.linha.visivel === false) return { ...saida, itens: outros };

  const ultimaOrdem = Math.max(0, ...itens.map((i) => (typeof i.ordem === 'number' ? i.ordem : 0)));
  const novo = { ...(antigo ?? ITEM_EM_BRANCO), ...filtrar(r.item.linha, COLUNAS_ITEM), id, ordem: antigo?.ordem ?? ultimaOrdem + 1 };
  return { ...saida, itens: [...outros, novo] };
}

interface ComFoto {
  id: string;
  fotoUrl: string | null;
}

/**
 * Fotos escolhidas e ainda não enviadas (endereço local da imagem) entram DEPOIS de montar o
 * cardápio, porque o banco só guarda nome de arquivo.
 */
export function aplicarFotos<C extends { loja: { logoUrl: string | null }; secoes: { itens: ComFoto[] }[]; promocoes: ComFoto[] }>(
  cardapio: C,
  r: RascunhoPrevia,
): C {
  let saida = cardapio;
  if (r.logoUrl !== undefined) saida = { ...saida, loja: { ...saida.loja, logoUrl: r.logoUrl } };
  const item = r.item;
  if (item && item.fotoUrl !== undefined) {
    const id = typeof item.linha.id === 'string' ? item.linha.id : ID_ITEM_NOVO;
    const trocar = <T extends ComFoto>(i: T): T => (i.id === id ? { ...i, fotoUrl: item.fotoUrl ?? null } : i);
    saida = {
      ...saida,
      secoes: saida.secoes.map((s) => ({ ...s, itens: s.itens.map(trocar) })),
      promocoes: saida.promocoes.map(trocar),
    };
  }
  return saida;
}

/** Resumo curto dos dados salvos: quando muda, a prévia recarrega (ex.: item salvo, ordem nova). */
export function versaoDe(dados: unknown): string {
  const texto = JSON.stringify(dados) ?? '';
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h << 5) + h + texto.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
