import { notFound } from 'next/navigation';
import { ListaItens } from '@/components/lojista/ListaItens';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Itens" do painel do lojista. */
export default async function PaginaItens({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return <ListaItens loja={painel.loja.slug} itens={painel.itens} categorias={painel.categorias} />;
}
