/**
 * Testa as regras de segurança (RLS) contra o Supabase configurado no .env.local.
 * Rode com: npm run test:seguranca   (use o Supabase LOCAL: o teste cria e apaga usuários)
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

try {
  process.loadEnvFile('.env.local');
} catch {
  // variáveis já no ambiente
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
const chaveSecreta = process.env.SUPABASE_SECRET_KEY!;
const opcoes = { auth: { persistSession: false, autoRefreshToken: false } };

const admin = createClient(url, chaveSecreta, opcoes);
const visitante = createClient(url, chavePublica, opcoes);

const PRIVADAS = ['clientes', 'pagamentos', 'painel_clientes', 'assinaturas', 'eventos_pagamento', 'administradores', 'membros_loja'];
const SENHA = 'senha-de-teste-123';
const emails = { comum: `rls-comum-${Date.now()}@teste.local`, adm: `rls-admin-${Date.now()}@teste.local` };
const ids: string[] = [];

async function entrar(email: string): Promise<SupabaseClient> {
  const { data, error } = await admin.auth.admin.createUser({ email, password: SENHA, email_confirm: true });
  if (error) throw error;
  ids.push(data.user.id);
  const c = createClient(url, chavePublica, opcoes);
  const r = await c.auth.signInWithPassword({ email, password: SENHA });
  if (r.error) throw r.error;
  return c;
}

let comum: SupabaseClient;
let administrador: SupabaseClient;

beforeAll(async () => {
  expect(url, 'Rode este teste só no Supabase local').toMatch(/127\.0\.0\.1|localhost/);
  comum = await entrar(emails.comum);
  administrador = await entrar(emails.adm);
  await admin.from('administradores').insert({ user_id: ids[1], email: emails.adm });
});

afterAll(async () => {
  await admin.from('clientes').update({ ativo: true }).eq('loja', 'bolos-da-marieta');
  for (const id of ids) await admin.auth.admin.deleteUser(id);
});

describe('visitante (chave pública)', () => {
  it('lê as lojas ativas e seus itens', async () => {
    const { data, error } = await visitante.from('lojas').select('slug');
    expect(error).toBeNull();
    expect(data!.map((l) => l.slug).sort()).toEqual(['bolos-da-marieta', 'chapa-do-tonho', 'ponto-de-acucar']);
    const itens = await visitante.from('itens').select('id').eq('loja', 'chapa-do-tonho');
    expect(itens.data!.length).toBeGreaterThan(5);
  });

  it.each(PRIVADAS)('NÃO lê a tabela privada %s', async (tabela) => {
    const { data, error } = await visitante.from(tabela).select('*').limit(1);
    // Sem permissão: ou erro de permissão, ou nenhuma linha.
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  it('NÃO consegue alterar, criar ou apagar dados do cardápio', async () => {
    const upd = await visitante.from('lojas').update({ nome: 'Hackeado' }).eq('slug', 'chapa-do-tonho').select();
    expect(upd.error !== null || (upd.data ?? []).length === 0).toBe(true);
    const ins = await visitante.from('itens').insert({ loja: 'chapa-do-tonho', nome: 'Intruso' });
    expect(ins.error).not.toBeNull();
    const del = await visitante.from('itens').delete().eq('loja', 'chapa-do-tonho').select();
    expect(del.error !== null || (del.data ?? []).length === 0).toBe(true);
    const { data } = await admin.from('lojas').select('nome').eq('slug', 'chapa-do-tonho').single();
    expect(data!.nome).toBe('Chapa do Tonho');
  });

  it('não vê loja desativada nem os itens dela, e o link vira "indisponível"', async () => {
    await admin.from('clientes').update({ ativo: false }).eq('loja', 'bolos-da-marieta');
    const loja = await visitante.from('lojas').select('slug').eq('slug', 'bolos-da-marieta');
    expect(loja.data).toEqual([]);
    const itens = await visitante.from('itens').select('id').eq('loja', 'bolos-da-marieta');
    expect(itens.data).toEqual([]);
    const situacao = await visitante.rpc('situacao_loja', { p_slug: 'bolos-da-marieta' });
    expect(situacao.data).toBe('indisponivel');
    const inexistente = await visitante.rpc('situacao_loja', { p_slug: 'nao-existe' });
    expect(inexistente.data).toBe('inexistente');
    await admin.from('clientes').update({ ativo: true }).eq('loja', 'bolos-da-marieta');
  });

  it('não vê itens marcados como invisíveis', async () => {
    const { data: item } = await admin.from('itens').select('id').eq('loja', 'chapa-do-tonho').limit(1).single();
    await admin.from('itens').update({ visivel: false }).eq('id', item!.id);
    const r = await visitante.from('itens').select('id').eq('id', item!.id);
    expect(r.data).toEqual([]);
    await admin.from('itens').update({ visivel: true }).eq('id', item!.id);
  });

  it('não consegue listar nem enviar fotos no Storage', async () => {
    const lista = await visitante.storage.from('cardapios').list('chapa-do-tonho');
    expect(lista.error !== null || (lista.data ?? []).length === 0).toBe(true);
    const envio = await visitante.storage.from('cardapios').upload('chapa-do-tonho/intruso.webp', new Blob(['x'], { type: 'image/webp' }));
    expect(envio.error).not.toBeNull();
  });
});

describe('usuário logado que NÃO é administrador', () => {
  it.each(PRIVADAS.filter((t) => t !== 'administradores' && t !== 'membros_loja'))('NÃO lê %s', async (tabela) => {
    const { data, error } = await comum.from(tabela).select('*').limit(1);
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  it('NÃO consegue se tornar administrador', async () => {
    const r = await comum.from('administradores').insert({ user_id: ids[0] });
    expect(r.error).not.toBeNull();
  });

  it('NÃO consegue ativar/desativar lojas', async () => {
    const r = await comum.from('clientes').update({ ativo: false }).eq('loja', 'chapa-do-tonho').select();
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
  });
});

describe('administrador logado', () => {
  it('lê o painel de clientes e registra pagamentos', async () => {
    const painel = await administrador.from('painel_clientes').select('loja, situacao');
    expect(painel.error).toBeNull();
    expect(painel.data!.length).toBe(3);
    const pg = await administrador.from('pagamentos').insert({ loja: 'bolos-da-marieta', observacao: 'teste RLS' }).select('valor').single();
    expect(pg.error).toBeNull();
    expect(Number(pg.data!.valor)).toBe(25);
    await admin.from('pagamentos').delete().eq('observacao', 'teste RLS');
  });

  it('vê lojas desativadas (para poder reativar)', async () => {
    await admin.from('clientes').update({ ativo: false }).eq('loja', 'bolos-da-marieta');
    const r = await administrador.from('lojas').select('slug').eq('slug', 'bolos-da-marieta');
    expect(r.data!.length).toBe(1);
    await admin.from('clientes').update({ ativo: true }).eq('loja', 'bolos-da-marieta');
  });
});
