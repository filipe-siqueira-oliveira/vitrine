/**
 * Variáveis de ambiente PÚBLICAS (podem ir para o navegador).
 * Precisam ser lidas assim, por extenso, para o Next embuti-las no código do navegador.
 */
export const ambiente = {
  supabaseUrl: (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, ''),
  supabaseChavePublica:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, ''),
  nomeProduto: 'Meu Cardápio Fácil by Filipe',
};

export function exigirSupabase() {
  if (!ambiente.supabaseUrl || !ambiente.supabaseChavePublica) {
    throw new Error(
      'Faltam as variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. ' +
        'Copie o arquivo .env.example para .env.local e preencha (veja o README).',
    );
  }
}
