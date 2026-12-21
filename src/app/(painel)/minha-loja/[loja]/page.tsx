import { notFound } from 'next/navigation';
import { InicioLoja } from '@/components/lojista/InicioLoja';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Início" do painel do lojista: o link para divulgar e o que ainda falta preencher. */
export default async function PaginaInicio({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return <InicioLoja loja={painel.loja} itens={painel.itens} categorias={painel.categorias} />;
}
