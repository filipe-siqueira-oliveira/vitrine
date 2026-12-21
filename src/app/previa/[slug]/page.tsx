import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { PreviaViva } from '@/components/cardapio/PreviaViva';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { carregarLinhaLoja, SLUG_VALIDO } from '@/data/repositorios/cardapio';
import { sessaoAdmin } from '@/data/repositorios/controle';
import type { EstiloVisual, ModoPedido } from '@/domain/tipos';
import { lerPrevia } from '@/lib/previa';

/**
 * PRÉVIA DO PAINEL: a página real da loja, mostrando o que está sendo editado ANTES de salvar.
 * Ela fica num iframe do /minha-loja e recebe o rascunho por postMessage (ver PreviaViva).
 * Também aceita estilo, cores e jeito de pedir no endereço (?estilo=elegante&modo=direto&...).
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

  const r = await carregarLinhaLoja(slug);
  if (r.situacao !== 'ativa') {
    return (
      <PaginaNeutra
        titulo="Prévia indisponível"
        texto="A prévia mostra o cardápio como o cliente vê, então só funciona com a loja no ar. Ative a loja no controle e tente de novo."
      />
    );
  }

  const l = r.linha;
  const aparencia = lerPrevia(await searchParams, {
    estilo: (l.estilo as EstiloVisual) ?? 'vibrante',
    modo: (l.modo_pedido as ModoPedido) ?? 'carrinho',
    principal: String(l.cor_principal),
    destaque: (l.cor_destaque as string | null) ?? null,
  });
  const inicial = {
    loja: { estilo: aparencia.estilo, modo_pedido: aparencia.modo, cor_principal: aparencia.principal, cor_destaque: aparencia.destaque },
  };

  return <PreviaViva linha={l} inicial={inicial} />;
}
