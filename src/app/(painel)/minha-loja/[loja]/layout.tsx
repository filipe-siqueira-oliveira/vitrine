import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { EstruturaLojista } from '@/components/lojista/EstruturaLojista';
import { carregarPainelLoja, minhasLojas } from '@/data/repositorios/lojista';

type Props = { children: ReactNode; params: Promise<{ loja: string }> };

/** A aba do navegador mostra o nome da loja (ex.: "Catleia · Painel"). */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  return { title: painel ? { absolute: `${painel.loja.nome} · Painel` } : 'Minha loja' };
}

/** Painel de uma loja: só abre para o dono dela (ou para você, administrador). */
export default async function LayoutMinhaLoja({ children, params }: Props) {
  const { loja } = await params;
  const painel = await carregarPainelLoja(loja);
  if (!painel) {
    const { usuario } = await minhasLojas();
    if (!usuario) redirect(`/entrar?voltar=/minha-loja/${loja}`);
    notFound();
  }
  return (
    <EstruturaLojista
      loja={{ slug: painel.loja.slug, nome: painel.loja.nome, demonstracao: painel.loja.demonstracao }}
      situacao={painel.situacao}
      admin={painel.admin}
    >
      {children}
    </EstruturaLojista>
  );
}
