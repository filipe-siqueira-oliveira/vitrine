import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { ambiente, exigirSupabase } from '@/config/ambiente';
import type { Database } from '@/types/database';

/**
 * Cliente para leituras PÚBLICAS no servidor (página da loja, imagem de compartilhamento).
 * Não usa cookies, por isso a página pode ficar em cache. Enxerga só o que o RLS libera.
 */
export function clientePublico() {
  exigirSupabase();
  return createClient<Database>(ambiente.supabaseUrl, ambiente.supabaseChavePublica, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
