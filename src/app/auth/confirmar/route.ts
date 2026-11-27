/**
 * Destino do link mágico enviado por e-mail: valida o link, cria a sessão e leva ao /controle.
 * Aceita os dois formatos do Supabase (token_hash, que funciona em qualquer aparelho, e code).
 */
import type { EmailOtpType } from '@supabase/supabase-js';
import { NextResponse, type NextRequest } from 'next/server';
import { clienteServidor } from '@/data/supabase/servidor';

function destinoSeguro(valor: string | null) {
  return valor && valor.startsWith('/') && !valor.startsWith('//') ? valor : '/controle';
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const destino = destinoSeguro(url.searchParams.get('next'));
  const tokenHash = url.searchParams.get('token_hash');
  const tipo = url.searchParams.get('type') as EmailOtpType | null;
  const codigo = url.searchParams.get('code');
  const supabase = await clienteServidor();

  let ok = false;
  if (tokenHash && tipo) ok = !(await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash })).error;
  else if (codigo) ok = !(await supabase.auth.exchangeCodeForSession(codigo)).error;

  return NextResponse.redirect(new URL(ok ? destino : '/entrar?erro=link', request.url));
}
