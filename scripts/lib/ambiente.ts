/**
 * Lê o .env.local e confere as variáveis que os scripts precisam.
 * Os scripts rodam NO SEU COMPUTADOR e usam a chave secreta — ela nunca vai para o site.
 */
try {
  process.loadEnvFile('.env.local');
} catch {
  // Sem .env.local: usa as variáveis que já estiverem no ambiente.
}

export function lerAmbienteScripts() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
  const chaveSecreta = process.env.SUPABASE_SECRET_KEY;
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://meucardapiofacil.vercel.app').replace(/\/$/, '');
  if (!url || !chaveSecreta) {
    console.error(
      '\n✖ Faltam variáveis no .env.local:\n' +
        (url ? '' : '  - NEXT_PUBLIC_SUPABASE_URL\n') +
        (chaveSecreta ? '' : '  - SUPABASE_SECRET_KEY (chave secreta, começa com sb_secret_)\n') +
        '\nVeja o passo a passo no README, seção "Variáveis de ambiente".\n',
    );
    process.exit(1);
  }
  return { url, chaveSecreta, siteUrl, ehLocal: /127\.0\.0\.1|localhost/.test(url) };
}
