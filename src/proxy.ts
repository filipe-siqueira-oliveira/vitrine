/**
 * Roda antes das áreas privadas (/controle, /minha-loja, /previa) e da tela de login: renova a
 * sessão do Supabase (os cookies de login) e manda quem não está logado para /entrar.
 * A página pública das lojas NÃO passa por aqui, para continuar em cache e rápida.
 */
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !chave) return resposta;

  const supabase = createServerClient(url, chave, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const caminho = request.nextUrl.pathname;
  if (!user && (caminho.startsWith('/controle') || caminho.startsWith('/minha-loja') || caminho.startsWith('/previa'))) {
    const destino = request.nextUrl.clone();
    destino.pathname = '/entrar';
    destino.search = '';
    destino.searchParams.set('voltar', caminho);
    return NextResponse.redirect(destino);
  }

  return resposta;
}

export const config = {
  matcher: ['/controle/:path*', '/minha-loja/:path*', '/previa/:path*', '/entrar'],
};
