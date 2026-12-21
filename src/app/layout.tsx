import type { Metadata, Viewport } from 'next';
import { Archivo, Newsreader } from 'next/font/google';
import type { ReactNode } from 'react';
import { ambiente } from '@/config/ambiente';
import { EstiloTema } from '@/theme/EstiloTema';
import { ProvedorTema } from '@/theme/ProvedorTema';
import { RegistroStyled } from '@/theme/RegistroStyled';
import { TEMA_PADRAO } from '@/theme/montarTema';
import { scriptEntrada } from '@/theme/scriptEntrada';
import { scriptTema } from '@/theme/scriptTema';

// Uma única família (variável, servida pelo próprio site): larguras condensada e normal.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--fonte-base',
  display: 'swap',
});

// Serifa dos títulos do estilo "elegante". `preload: false`: o navegador só baixa a fonte
// quando alguma loja elegante usa, então as lojas vibrantes não pagam nada por ela.
const newsreader = Newsreader({
  subsets: ['latin'],
  // Só o peso usado nos títulos: arquivo bem menor que a fonte variável inteira.
  weight: '500',
  variable: '--fonte-serifa',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(ambiente.siteUrl),
  title: { default: ambiente.nomeProduto, template: `%s | ${ambiente.nomeProduto}` },
  description: 'Cardápios e catálogos digitais para quem vende pelo Instagram e WhatsApp.',
  // Ícone do site. A página de cada loja troca pelo ícone dela (app/[slug]/icon.tsx).
  icons: { icon: '/favicon.ico' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <head>
        {/* Aplica o tema claro/escuro antes da página aparecer (sem "piscar"). */}
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
        {/* Anel de foco só para quem navega com Tab (veja scriptEntrada). */}
        <script dangerouslySetInnerHTML={{ __html: scriptEntrada }} />
        <EstiloTema tema={TEMA_PADRAO} />
      </head>
      <body>
        <RegistroStyled>
          <ProvedorTema>{children}</ProvedorTema>
        </RegistroStyled>
      </body>
    </html>
  );
}
