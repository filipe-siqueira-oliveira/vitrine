import { notFound } from 'next/navigation';
import { AparenciaLoja } from '@/components/lojista/AparenciaLoja';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Aparência" do painel do lojista: estilo, cores e jeito de pedir, com prévia. */
export default async function PaginaAparencia({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  const l = painel.loja;
  // A chave muda quando o que está salvo muda: a tela recomeça com os valores novos.
  return <AparenciaLoja key={`${l.estilo}-${l.modo_pedido}-${l.cor_principal}-${l.cor_destaque}`} loja={l} />;
}
