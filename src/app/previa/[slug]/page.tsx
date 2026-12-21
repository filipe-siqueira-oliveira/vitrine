import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { PaginaCardapio } from '@/components/cardapio/PaginaCardapio';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { carregarLoja, SLUG_VALIDO } from '@/data/repositorios/cardapio';
import { sessaoAdmin } from '@/data/repositorios/controle';
import { lerPrevia } from '@/lib/previa';
import { EstiloTema } from '@/theme/EstiloTema';
import { montarTema } from '@/theme/montarTema';

/**
 * PRÉVIA DA APARÊNCIA: a página real da loja, com o estilo, as cores e o jeito de pedir
 * escolhidos no painel ANTES de salvar (vêm no endereço: ?estilo=elegante&modo=direto&...).
 * Só abre para quem pode editar a loja e nunca vai para o Google.
 */
export const metadata: Metadata = { title: 'Prévia', robots: { index: false, follow: false } };

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PaginaPrevia({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!SLUG_VALIDO.test(slug)) notFound();

  const { supabase, usuario } = await sessaoAdmin();
  if (!usuario) redirect(`/entrar?voltar=/minha-loja/${slug}`);
  const { data: pode } = await supabase.rpc('pode_editar_loja', { p_loja: slug });
  if (pode !== true) notFound();

  const r = await carregarLoja(slug);
  if (r.situacao !== 'ativa') {
    return (
      <PaginaNeutra
        titulo="Prévia indisponível"
        texto="A prévia mostra o cardápio como o cliente vê, então só funciona com a loja no ar. Ative a loja no controle e tente de novo."
      />
    );
  }

  const { loja } = r.cardapio;
  const aparencia = lerPrevia(await searchParams, {
    estilo: loja.estilo,
    modo: loja.modoPedido,
    principal: loja.cores.principal,
    destaque: loja.cores.destaque,
  });
  const cores = { principal: aparencia.principal, destaque: aparencia.destaque };
  const tema = montarTema(cores);
  const cardapio = { ...r.cardapio, loja: { ...loja, estilo: aparencia.estilo, modoPedido: aparencia.modo, cores } };

  return (
    <>
      <EstiloTema tema={tema} loja estilo={aparencia.estilo} />
      <PaginaCardapio cardapio={cardapio} tema={tema} />
    </>
  );
}
