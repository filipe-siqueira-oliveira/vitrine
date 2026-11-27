import { notFound } from 'next/navigation';
import { ListaCategorias } from '@/components/lojista/ListaCategorias';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Categorias" do painel do lojista. */
export default async function PaginaCategorias({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return <ListaCategorias loja={painel.loja.slug} categorias={painel.categorias} itens={painel.itens} />;
}
