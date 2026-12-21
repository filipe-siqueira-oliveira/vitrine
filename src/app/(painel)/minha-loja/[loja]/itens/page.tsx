import { notFound } from 'next/navigation';
import { ComPrevia } from '@/components/lojista/ComPrevia';
import { ListaItens } from '@/components/lojista/ListaItens';
import { carregarPainelLoja } from '@/data/repositorios/lojista';
import { versaoDe } from '@/lib/previa';

/** Aba "Itens" do painel do lojista, com a prévia do cardápio ao lado. */
export default async function PaginaItens({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return (
    <ComPrevia previa={{ loja: painel.loja.slug, versao: versaoDe([painel.itens, painel.categorias]) }}>
      <ListaItens loja={painel.loja.slug} modoPedido={painel.loja.modo_pedido} itens={painel.itens} categorias={painel.categorias} />
    </ComPrevia>
  );
}
