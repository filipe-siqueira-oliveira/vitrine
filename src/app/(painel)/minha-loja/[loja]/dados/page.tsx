import { notFound } from 'next/navigation';
import { FormularioDadosLoja } from '@/components/lojista/FormularioDadosLoja';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Dados da loja" do painel do lojista. */
export default async function PaginaDados({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return <FormularioDadosLoja key={painel.loja.slug} loja={painel.loja} email={painel.email} admin={painel.admin} />;
}
