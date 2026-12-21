import 'server-only';
import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { clienteServidor } from '@/data/supabase/servidor';
import type { ProblemaDados } from '@/domain/tipos';
import type { Database } from '@/types/database';

export type LinhaPainel = Database['public']['Views']['painel_clientes']['Row'];
export type Situacao = 'em_dia' | 'vence_logo' | 'a_vencer' | 'atrasado' | 'gratuita' | 'inativo';

export interface ClienteControle {
  loja: string;
  nomeLoja: string;
  responsavel: string | null;
  whatsappResponsavel: string | null;
  ativo: boolean;
  /** Gratuita para sempre: sem mensalidade, nunca fica atrasada */
  gratuita: boolean;
  mensalidade: number;
  diaVencimento: number;
  vencimento: string | null;
  ultimoPagamento: string | null;
  pagoNoMes: boolean;
  situacao: Situacao;
  diasParaVencer: number | null;
  observacoes: string | null;
}

export interface DadosControle {
  clientes: ClienteControle[];
  mesReferencia: string;
  recebidoNoMes: number;
  previstoNoMes: number;
  faltaReceber: number;
  problemas: ProblemaDados[];
}

/** Mês atual no horário de Brasília, no formato AAAA-MM-01. */
export function mesAtualBrasil(): string {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  return `${hoje.slice(0, 7)}-01`;
}

/** Quem está logado e se é administrador. */
export async function sessaoAdmin() {
  const supabase = await clienteServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, usuario: null, admin: false };
  const { data } = await supabase.rpc('eh_admin');
  return { supabase, usuario: user, admin: data === true };
}

const CONSULTA_VALIDACAO =
  '*, categorias:categorias!categorias_loja_fkey(id, nome, ordem), itens:itens!itens_loja_fkey(id, nome, categoria, descricao, preco, preco_promocional, promocao, foto, ordem, disponivel)';

export async function carregarControle(): Promise<DadosControle> {
  const { supabase, admin } = await sessaoAdmin();
  if (!admin) throw new Error('Acesso negado');
  const mes = mesAtualBrasil();

  const [painel, pagamentos, lojas] = await Promise.all([
    supabase.from('painel_clientes').select('*').order('nome_loja'),
    supabase.from('pagamentos').select('loja, valor').eq('mes_referencia', mes),
    supabase.from('lojas').select(CONSULTA_VALIDACAO),
  ]);
  if (painel.error) throw new Error(`Erro ao carregar clientes: ${painel.error.message}`);
  if (pagamentos.error) throw new Error(`Erro ao carregar pagamentos: ${pagamentos.error.message}`);

  const clientes: ClienteControle[] = (painel.data ?? []).map((l) => ({
    loja: l.loja ?? '',
    nomeLoja: l.nome_loja ?? l.loja ?? '',
    responsavel: l.responsavel,
    whatsappResponsavel: l.whatsapp_responsavel,
    ativo: !!l.ativo,
    gratuita: !!l.gratuita,
    mensalidade: Number(l.mensalidade ?? 0),
    diaVencimento: Number(l.dia_vencimento ?? 10),
    vencimento: l.vencimento,
    ultimoPagamento: l.ultimo_pagamento,
    pagoNoMes: !!l.pago_no_mes,
    situacao: (l.situacao ?? 'a_vencer') as Situacao,
    diasParaVencer: l.dias_para_vencer,
    observacoes: l.observacoes,
  }));

  const fimDoMes = new Date(Date.UTC(Number(mes.slice(0, 4)), Number(mes.slice(5, 7)), 0)).toISOString().slice(0, 10);
  const cobraveis = clientes.filter((c) => c.ativo && !c.gratuita && (c.vencimento ?? mes) <= fimDoMes);
  const recebidoNoMes = (pagamentos.data ?? []).reduce((s, p) => s + Number(p.valor ?? 0), 0);
  const previstoNoMes = cobraveis.reduce((s, c) => s + c.mensalidade, 0);
  const faltaReceber = cobraveis.filter((c) => !c.pagoNoMes).reduce((s, c) => s + c.mensalidade, 0);

  const problemas = (lojas.data ?? []).flatMap((l) => validarCardapio(l as unknown as Record<string, unknown>).problemas);

  return { clientes, mesReferencia: mes, recebidoNoMes, previstoNoMes, faltaReceber, problemas };
}
