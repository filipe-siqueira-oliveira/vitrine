import { createClient } from '@supabase/supabase-js';
import type { Database } from '../../src/types/database';
import { lerAmbienteScripts } from './ambiente';

/** Cliente com a chave SECRETA (ignora o RLS). Só para scripts locais. */
export function clienteAdmin() {
  const { url, chaveSecreta } = lerAmbienteScripts();
  return createClient<Database>(url, chaveSecreta, { auth: { persistSession: false, autoRefreshToken: false } });
}

export const BUCKET = 'cardapios';
