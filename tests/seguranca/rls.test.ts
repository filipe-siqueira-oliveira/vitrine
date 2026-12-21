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

  it('NÃO consegue ativar/desativar lojas nem deixá-las gratuitas', async () => {
    const g = await comum.from('clientes').update({ gratuita: true }).eq('loja', 'chapa-do-tonho').select();
    expect(g.error !== null || (g.data ?? []).length === 0).toBe(true);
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

  it('marca loja como gratuita para sempre: some do "atrasado" e vira "gratuita"', async () => {
    const marcar = await administrador.from('clientes').update({ gratuita: true }).eq('loja', 'bolos-da-marieta').select('gratuita');
    expect(marcar.error).toBeNull();
    expect(marcar.data).toEqual([{ gratuita: true }]);
    const linha = await administrador.from('painel_clientes').select('situacao, dias_para_vencer').eq('loja', 'bolos-da-marieta').single();
    expect(linha.data).toEqual({ situacao: 'gratuita', dias_para_vencer: null });
    await admin.from('clientes').update({ gratuita: false }).eq('loja', 'bolos-da-marieta');
  });

  it('vê lojas desativadas (para poder reativar)', async () => {
    await admin.from('clientes').update({ ativo: false }).eq('loja', 'bolos-da-marieta');
    const r = await administrador.from('lojas').select('slug').eq('slug', 'bolos-da-marieta');
    expect(r.data!.length).toBe(1);
    await admin.from('clientes').update({ ativo: true }).eq('loja', 'bolos-da-marieta');
  });
});

describe('lojista logado (dono da chapa-do-tonho, painel /minha-loja)', () => {
  let lojista: SupabaseClient;
  let proprio: { id: string; preco: number | null; ordem: number };
  let alheio: { id: string; preco: number | null; ordem: number };
  let descricaoOriginal: string | null;

  beforeAll(async () => {
    lojista = await entrar(`rls-lojista-${Date.now()}@teste.local`);
    await admin.from('membros_loja').insert({ user_id: ids[ids.length - 1], loja: 'chapa-do-tonho' });
    const item = (loja: string) =>
      admin.from('itens').select('id, preco, ordem').eq('loja', loja).not('preco', 'is', null).limit(1).single();
    proprio = (await item('chapa-do-tonho')).data!;
    alheio = (await item('ponto-de-acucar')).data!;
    descricaoOriginal = (await admin.from('lojas').select('descricao').eq('slug', 'chapa-do-tonho').single()).data!.descricao;
  });

  afterAll(async () => {
    await admin.from('itens').update({ preco: proprio.preco }).eq('id', proprio.id);
    await admin.from('lojas').update({ descricao: descricaoOriginal }).eq('slug', 'chapa-do-tonho');
    await admin.storage.from('cardapios').remove(['chapa-do-tonho/teste-rls.webp']);
  });

  it('edita itens e os dados liberados da própria loja', async () => {
    const item = await lojista.from('itens').update({ preco: 99.9 }).eq('id', proprio.id).select('preco');
    expect(item.error).toBeNull();
    expect(item.data).toEqual([{ preco: 99.9 }]);
    const loja = await lojista.from('lojas').update({ descricao: 'Teste RLS' }).eq('slug', 'chapa-do-tonho').select('descricao');
    expect(loja.error).toBeNull();
    expect(loja.data).toEqual([{ descricao: 'Teste RLS' }]);
  });

  it('NÃO edita, cria nem "puxa" itens de outra loja', async () => {
    const upd = await lojista.from('itens').update({ preco: 1 }).eq('id', alheio.id).select();
    expect(upd.error !== null || (upd.data ?? []).length === 0).toBe(true);
    const ins = await lojista.from('itens').insert({ loja: 'ponto-de-acucar', nome: 'Intruso' });
    expect(ins.error).not.toBeNull();
    const mover = await lojista.from('itens').update({ loja: 'ponto-de-acucar', categoria: null }).eq('id', proprio.id).select();
    expect(mover.error).not.toBeNull();
    const conferir = await admin.from('itens').select('id, loja, preco').in('id', [proprio.id, alheio.id]);
    expect(conferir.data!.find((i) => i.id === alheio.id)!.preco).toBe(alheio.preco);
    expect(conferir.data!.find((i) => i.id === proprio.id)!.loja).toBe('chapa-do-tonho');
  });

  it.each([
    ['endereço (slug)', { slug: 'roubado' }],
    ['marcação de prévia', { demonstracao: true }],
  ])('NÃO altera %s da própria loja (só você, pelo Table Editor)', async (_rotulo, campos) => {
    const r = await lojista.from('lojas').update(campos).eq('slug', 'chapa-do-tonho');
    expect(r.error?.code).toBe('42501');
  });

  it('muda aparência, jeito de pedir, mensagens e textos da própria loja', async () => {
    const colunas = 'estilo, cor_principal, cor_destaque, modo_pedido, msg_item, msg_pedido_inicio, msg_pedido_fim, msg_contato, textos';
    const antes = (await admin.from('lojas').select(colunas).eq('slug', 'chapa-do-tonho').single()).data!;
    const novo = {
      estilo: 'elegante' as const,
      cor_principal: '#112233',
      cor_destaque: '#445566',
      modo_pedido: 'direto' as const,
      msg_item: 'Quero {item}',
      msg_pedido_inicio: 'Oi, {loja}!',
      msg_pedido_fim: '',
      msg_contato: 'Dúvida',
      textos: { nomeExemplo: 'Nome e sobrenome' },
    };
    try {
      const r = await lojista.from('lojas').update(novo).eq('slug', 'chapa-do-tonho').select(colunas);
      expect(r.error).toBeNull();
      expect(r.data).toEqual([novo]);
    } finally {
      await admin.from('lojas').update(antes).eq('slug', 'chapa-do-tonho');
    }
  });

  it('textos e mensagens fora do formato são recusados pelo banco', async () => {
    const lista = await lojista.from('lojas').update({ textos: ['x'] }).eq('slug', 'chapa-do-tonho');
    expect(lista.error?.code).toBe('23514');
    const longa = await lojista.from('lojas').update({ msg_contato: 'a'.repeat(1001) }).eq('slug', 'chapa-do-tonho');
    expect(longa.error?.code).toBe('23514');
    const cor = await lojista.from('lojas').update({ cor_principal: 'vermelho' }).eq('slug', 'chapa-do-tonho');
    expect(cor.error?.code).toBe('23514');
  });

  it('NÃO altera outra loja, NÃO apaga a própria e NÃO cria lojas', async () => {
    const outra = await lojista.from('lojas').update({ descricao: 'Hackeado' }).eq('slug', 'ponto-de-acucar').select();
    expect(outra.error !== null || (outra.data ?? []).length === 0).toBe(true);
    const aparencia = await lojista
      .from('lojas')
      .update({ cor_principal: '#000000', modo_pedido: 'direto', msg_contato: 'Hackeado', textos: { nomePergunta: 'Hackeado' } })
      .eq('slug', 'ponto-de-acucar')
      .select();
    expect(aparencia.error !== null || (aparencia.data ?? []).length === 0).toBe(true);
    const { data: alheia } = await admin.from('lojas').select('msg_contato, textos').eq('slug', 'ponto-de-acucar').single();
    expect(alheia!.msg_contato).not.toBe('Hackeado');
    expect(alheia!.textos).not.toEqual({ nomePergunta: 'Hackeado' });
    const apagar = await lojista.from('lojas').delete().eq('slug', 'chapa-do-tonho');
    expect(apagar.error).not.toBeNull();
    const criar = await lojista.from('lojas').insert({ slug: 'loja-falsa', nome: 'Falsa', whatsapp: '5511900000009' });
    expect(criar.error).not.toBeNull();
    const ainda = await admin.from('lojas').select('slug').eq('slug', 'chapa-do-tonho');
    expect(ainda.data!.length).toBe(1);
  });

  it('NÃO vê cobrança e NÃO se dá acesso a outra loja', async () => {
    for (const tabela of ['clientes', 'pagamentos', 'painel_clientes']) {
      const r = await lojista.from(tabela).select('*').limit(1);
      expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
    }
    const acesso = await lojista.from('membros_loja').insert({ user_id: ids[ids.length - 1], loja: 'ponto-de-acucar' });
    expect(acesso.error).not.toBeNull();
    const meus = await lojista.from('membros_loja').select('loja');
    expect(meus.data).toEqual([{ loja: 'chapa-do-tonho' }]);
  });

  it('NÃO consegue deixar a própria loja gratuita', async () => {
    const r = await lojista.from('clientes').update({ gratuita: true }).eq('loja', 'chapa-do-tonho').select();
    expect(r.error !== null || (r.data ?? []).length === 0).toBe(true);
    const { data } = await admin.from('clientes').select('gratuita').eq('loja', 'chapa-do-tonho').single();
    expect(data!.gratuita).toBe(false);
  });

  it('reordenar ignora itens de outra loja', async () => {
    const r = await lojista.rpc('reordenar_itens', { p_ids: [alheio.id] });
    expect(r.error).toBeNull();
    const { data } = await admin.from('itens').select('ordem').eq('id', alheio.id).single();
    expect(data!.ordem).toBe(alheio.ordem);
    const anonimo = await visitante.rpc('reordenar_itens', { p_ids: [proprio.id] });
    expect(anonimo.error).not.toBeNull();
  });

  it('envia fotos só para a pasta da própria loja', async () => {
    const foto = new Blob(['x'], { type: 'image/webp' });
    const minha = await lojista.storage.from('cardapios').upload('chapa-do-tonho/teste-rls.webp', foto, { upsert: true });
    expect(minha.error).toBeNull();
    const alheia = await lojista.storage.from('cardapios').upload('ponto-de-acucar/teste-rls.webp', foto);
    expect(alheia.error).not.toBeNull();
  });
});

describe('aparência (estilo e cores) por quem não é dono', () => {
  let original: { estilo: string; cor_principal: string };

  beforeAll(async () => {
    original = (await admin.from('lojas').select('estilo, cor_principal').eq('slug', 'chapa-do-tonho').single()).data!;
  });

  it('visitante e usuário comum NÃO conseguem mudar', async () => {
    const mudanca = { estilo: 'elegante' as const, cor_principal: '#112233' };
    expect((await visitante.from('lojas').update(mudanca).eq('slug', 'chapa-do-tonho')).error?.code).toBe('42501');
    const comumMuda = await comum.from('lojas').update(mudanca).eq('slug', 'chapa-do-tonho').select();
    expect(comumMuda.error !== null || (comumMuda.data ?? []).length === 0).toBe(true);
    const { data } = await admin.from('lojas').select('estilo, cor_principal').eq('slug', 'chapa-do-tonho').single();
    expect(data).toEqual(original);
  });

  it('a função antiga, que só o administrador usava, não existe mais', async () => {
    const r = await administrador.rpc('definir_aparencia' as never, {
      p_loja: 'chapa-do-tonho',
      p_estilo: 'elegante',
      p_cor_principal: '#112233',
      p_cor_destaque: '',
    } as never);
    expect(r.error).not.toBeNull();
  });
});
