import { ambiente } from '@/config/ambiente';

/** Bucket do Supabase Storage onde ficam as fotos (uma pasta por loja). */
export const BUCKET_FOTOS = 'cardapios';

const PREFIXO_PUBLICO = '/storage/v1/object/public/';

/**
 * Monta o endereço de uma foto a partir do que está na célula do banco. Aceita:
 *   - só o nome do arquivo: `x-bacon.webp`        → pasta da loja (cardapios/<loja>/x-bacon.webp)
 *   - um caminho no bucket: `outra-pasta/foto.webp`
 *   - um link completo:     `https://...`
 */
export function urlDaFoto(slugLoja: string, valor: string | null | undefined): string | null {
  const v = valor?.trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  const caminho = v.includes('/') ? v.replace(/^\/+/, '') : `${slugLoja}/${v}`;
  const seguro = caminho.split('/').map(encodeURIComponent).join('/');
  return `${ambiente.supabaseUrl}${PREFIXO_PUBLICO}${BUCKET_FOTOS}/${seguro}`;
}

/** Fotos do nosso Supabase passam pelo otimizador de imagens; links externos não. */
export function ehFotoDoSupabase(url: string): boolean {
  return !!ambiente.supabaseUrl && url.startsWith(`${ambiente.supabaseUrl}${PREFIXO_PUBLICO}`);
}
