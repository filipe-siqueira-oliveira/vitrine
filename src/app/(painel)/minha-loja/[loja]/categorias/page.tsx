import { notFound } from 'next/navigation';
import { ComPrevia } from '@/components/lojista/ComPrevia';
import { ListaCategorias } from '@/components/lojista/ListaCategorias';
import { carregarPainelLoja } from '@/data/repositorios/lojista';
import { versaoDe } from '@/lib/previa';

/** Aba "Categorias" do painel do lojista, com a prévia do cardápio ao lado. */
export default async function PaginaCategorias({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return (
    <ComPrevia previa={{ loja: painel.loja.slug, versao: versaoDe([painel.itens, painel.categorias]) }}>
      <ListaCategorias loja={painel.loja.slug} categorias={painel.categorias} itens={painel.itens} />
    </ComPrevia>
  );
}
