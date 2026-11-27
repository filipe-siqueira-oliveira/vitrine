/**
 * Atualização NA HORA (opcional). Por padrão cada cardápio se atualiza sozinho em até
 * 60 segundos. Se quiser que a mudança apareça imediatamente, configure no Supabase um
 * "Database Webhook" (Database → Webhooks) para as tabelas lojas, categorias, itens e
 * clientes, chamando:
 *
 *   POST https://meucardapiofacil.vercel.app/api/revalidar
 *   Cabeçalho:  x-segredo: <o mesmo valor de REVALIDATE_SECRET>
 *
 * Também dá para atualizar uma loja manualmente abrindo no navegador:
 *   https://meucardapiofacil.vercel.app/api/revalidar?loja=chapa-do-tonho&segredo=<REVALIDATE_SECRET>
 */
import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { ambienteServidor } from '@/config/servidor';

function autorizado(recebido: string | null) {
  const esperado = ambienteServidor.segredoRevalidacao;
  return !!esperado && !!recebido && recebido === esperado;
}

function atualizar(slugs: Iterable<unknown>) {
  const feitos: string[] = [];
  for (const s of new Set(slugs)) {
    if (typeof s === 'string' && /^[a-z0-9-]+$/.test(s)) {
      revalidatePath(`/${s}`);
      feitos.push(s);
    }
  }
  return feitos;
}

export async function POST(request: NextRequest) {
  if (!autorizado(request.headers.get('x-segredo'))) {
    return NextResponse.json({ erro: 'não autorizado' }, { status: 401 });
  }
  // Formato do webhook do Supabase: { type, table, record, old_record }
  const corpo = (await request.json().catch(() => ({}))) as {
    table?: string;
    record?: Record<string, unknown> | null;
    old_record?: Record<string, unknown> | null;
  };
  const campo = corpo.table === 'lojas' ? 'slug' : 'loja';
  const feitos = atualizar([corpo.record?.[campo], corpo.old_record?.[campo]]);
  return NextResponse.json({ atualizado: feitos });
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  if (!autorizado(url.searchParams.get('segredo'))) {
    return NextResponse.json({ erro: 'não autorizado' }, { status: 401 });
  }
  return NextResponse.json({ atualizado: atualizar([url.searchParams.get('loja')]) });
}
