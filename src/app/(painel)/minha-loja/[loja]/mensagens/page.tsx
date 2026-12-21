import { notFound } from 'next/navigation';
import { MensagensTextos } from '@/components/lojista/MensagensTextos';
import { carregarPainelLoja } from '@/data/repositorios/lojista';

/** Aba "Mensagens e textos": o que vai para o WhatsApp e os textos dos campos do pedido. */
export default async function PaginaMensagens({ params }: { params: Promise<{ loja: string }> }) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) notFound();
  return <MensagensTextos key={painel.loja.slug} loja={painel.loja} itens={painel.itens} />;
}
