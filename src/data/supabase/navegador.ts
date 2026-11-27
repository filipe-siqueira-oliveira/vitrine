'use client';
import { createBrowserClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { ambiente } from '@/config/ambiente';
import type { Database } from '@/types/database';

/** Cliente no navegador que guarda a sessão em cookies (o servidor do /controle lê esses cookies). */
export function clienteNavegador() {
  return createBrowserClient<Database>(ambiente.supabaseUrl, ambiente.supabaseChavePublica);
}

/**
 * Cliente usado SÓ para pedir o link mágico.
 * Usa o fluxo "implícito": o link do e-mail já carrega a sessão, então funciona mesmo
 * que você peça no computador e abra no celular (o fluxo padrão exige o mesmo navegador).
 * Também funciona com o e-mail padrão do Supabase, sem precisar configurar SMTP.
 */
export function clienteLinkMagico() {
  return createClient<Database>(ambiente.supabaseUrl, ambiente.supabaseChavePublica, {
    auth: { flowType: 'implicit', persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
