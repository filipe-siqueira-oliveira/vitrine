import type { NextConfig } from 'next';

const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL) : null;
const supabaseLocal = !!urlSupabase && ['127.0.0.1', 'localhost'].includes(urlSupabase.hostname);

const nextConfig: NextConfig = {
  // Usamos o cache clássico (ISR com `revalidate = 60` na página da loja), simples e
  // testado há anos. O modo novo (`cacheComponents`) fica desligado de propósito.
  cacheComponents: false,
  poweredByHeader: false,
  // Fontes lidas do disco pela imagem de compartilhamento precisam ir junto no deploy.
  outputFileTracingIncludes: {
    '/[slug]/opengraph-image': ['./src/assets/fontes/**'],
  },
  compiler: { styledComponents: true },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: urlSupabase
      ? [
          {
            protocol: urlSupabase.protocol === 'http:' ? 'http' : 'https',
            hostname: urlSupabase.hostname,
            port: urlSupabase.port,
            pathname: '/storage/v1/object/public/**',
          },
        ]
      : [],
    // Só no desenvolvimento com Supabase local (127.0.0.1) o otimizador pode buscar fotos na sua máquina.
    dangerouslyAllowLocalIP: supabaseLocal,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
