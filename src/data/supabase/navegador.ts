'use client';
import { createBrowserClient } from '@supabase/ssr';
import { ambiente } from '@/config/ambiente';
import type { Database } from '@/types/database';

/** Cliente no navegador (usado só na tela de login). Usa a chave pública. */
export function clienteNavegador() {
  return createBrowserClient<Database>(ambiente.supabaseUrl, ambiente.supabaseChavePublica);
}
