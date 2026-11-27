import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';
import { ambiente } from '@/config/ambiente';
import { EstiloTema } from '@/theme/EstiloTema';
import { ProvedorTema } from '@/theme/ProvedorTema';
import { RegistroStyled } from '@/theme/RegistroStyled';
import { TEMA_PADRAO } from '@/theme/montarTema';
import { scriptTema } from '@/theme/scriptTema';

// Uma única família (variável, servida pelo próprio site): larguras condensada e normal.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--fonte-base',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(ambiente.siteUrl),
  title: { default: ambiente.nomeProduto, template: `%s | ${ambiente.nomeProduto}` },
  description: 'Cardápios e catálogos digitais para quem vende pelo Instagram e WhatsApp.',
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* Aplica o tema claro/escuro antes da página aparecer (sem "piscar"). */}
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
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
