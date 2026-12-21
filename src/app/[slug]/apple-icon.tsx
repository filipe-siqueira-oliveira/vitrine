/** Ícone de quando o cliente salva o cardápio na tela inicial do iPhone. */
import { iconeDaLoja } from '@/lib/imagens/iconeLoja';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';
export const revalidate = 3600;

export default async function IconeApple({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return iconeDaLoja(slug, size.width, false);
}

export async function generateStaticParams() {
  return [];
}
