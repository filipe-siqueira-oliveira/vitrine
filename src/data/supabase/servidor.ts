import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { ambiente, exigirSupabase } from '@/config/ambiente';
import type { Database } from '@/types/database';

/**
 * Cliente com a sessão do usuário logado (via cookies). Usado no /controle.
 * As permissões vêm do RLS: só o administrador enxerga os dados de cobrança.
 */
export async function clienteServidor() {
  exigirSupabase();
  const lojaDeCookies = await cookies();
  return createServerClient<Database>(ambiente.supabaseUrl, ambiente.supabaseChavePublica, {
    cookies: {
      getAll: () => lojaDeCookies.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => lojaDeCookies.set(name, value, options));
        } catch {
          // Chamado de um Server Component: o proxy cuida de renovar a sessão.
        }
      },
    },
  });
}
