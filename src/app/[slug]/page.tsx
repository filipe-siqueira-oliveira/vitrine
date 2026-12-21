import type { Metadata, Viewport } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { CardapioIndisponivel } from '@/components/cardapio/CardapioIndisponivel';
import { PaginaCardapio } from '@/components/cardapio/PaginaCardapio';
import { ambiente } from '@/config/ambiente';
import { versaoDe } from '@/lib/previa';
import { carregarLoja } from '@/data/repositorios/cardapio';
import { EstiloTema } from '@/theme/EstiloTema';
import { montarTema } from '@/theme/montarTema';

/**
 * Página pública da loja: meucardapiofacil.vercel.app/<slug>
 *
 * Fica guardada em cache e é refeita no máximo a cada 60 segundos quando alguém acessa
 * (ou na hora, se o Supabase avisar pelo webhook /api/revalidar). Assim, o que você muda
 * no Table Editor aparece rápido, sem deploy, e a página continua abrindo instantaneamente.
 */
export const revalidate = 60;

// Nenhuma loja é gerada no build: cada uma é gerada no primeiro acesso e guardada.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await carregarLoja(slug.toLowerCase());
  if (r.situacao !== 'ativa') {
    return { title: 'Cardápio indisponível', robots: { index: false, follow: false } };
  }
  const { loja } = r.cardapio;
  const descricao = loja.descricao ?? `Veja o cardápio de ${loja.nome} e faça seu pedido pelo WhatsApp.`;
  return {
    title: { absolute: `${loja.nome} | Cardápio` },
    description: descricao,
    alternates: { canonical: `/${loja.slug}` },
    // Prévias de demonstração (loja que ainda não é cliente) ficam fora do Google.
    robots: loja.demonstracao ? { index: false, follow: false } : undefined,
    // Ícone da aba: o logo da loja em miniatura (app/[slug]/icon.tsx). O "v" muda junto com o
    // logo, o nome e a cor, para o navegador buscar o ícone novo.
    icons: (() => {
      const v = versaoDe([loja.logoUrl, loja.nome, loja.cores.principal]);
      return {
        icon: [{ url: `/${loja.slug}/icon?v=${v}`, type: 'image/png', sizes: '64x64' }],
        apple: [{ url: `/${loja.slug}/apple-icon?v=${v}`, type: 'image/png', sizes: '180x180' }],
      };
    })(),
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      url: `${ambiente.siteUrl}/${loja.slug}`,
      siteName: loja.nome,
      title: `${loja.nome} | Cardápio`,
      description: descricao,
    },
    twitter: { card: 'summary_large_image', title: `${loja.nome} | Cardápio`, description: descricao },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const { slug } = await params;
  const r = await carregarLoja(slug.toLowerCase());
  if (r.situacao !== 'ativa') return {};
  const tema = montarTema(r.cardapio.loja.cores);
  // A barra do navegador no celular fica com a cor da faixa da loja (no estilo elegante,
  // que não tem faixa, com a cor do fundo).
  const cor = r.cardapio.loja.estilo === 'elegante' ? 'fundo' : 'faixa';
  return {
    themeColor: [
      { media: '(prefers-color-scheme: light)', color: tema.claro[cor] },
      { media: '(prefers-color-scheme: dark)', color: tema.escuro[cor] },
    ],
  };
}

export default async function PaginaLoja({ params }: Props) {
  const { slug: bruto } = await params;
  const slug = decodeURIComponent(bruto).toLowerCase();
  if (slug !== bruto) permanentRedirect(`/${encodeURIComponent(slug)}`);

  const r = await carregarLoja(slug);
  if (r.situacao === 'inexistente') notFound();
  if (r.situacao === 'indisponivel' || r.situacao === 'erro') return <CardapioIndisponivel />;

  const tema = montarTema(r.cardapio.loja.cores);
  return (
    <>
      <EstiloTema tema={tema} loja estilo={r.cardapio.loja.estilo} />
      <PaginaCardapio cardapio={r.cardapio} tema={tema} />
    </>
  );
}
