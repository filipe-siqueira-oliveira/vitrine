/** Ícone da aba do navegador: o logo da loja em miniatura (ou as iniciais na cor da loja). */
import { iconeDaLoja } from '@/lib/imagens/iconeLoja';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function Icone({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return iconeDaLoja(slug, size.width, true);
}

// Gerado no primeiro acesso de cada loja e guardado em cache (como a página).
export async function generateStaticParams() {
  return [];
}
