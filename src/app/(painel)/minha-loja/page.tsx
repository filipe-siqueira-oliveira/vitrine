import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { EscolherLoja } from '@/components/lojista/EscolherLoja';
import { minhasLojas } from '@/data/repositorios/lojista';

export const metadata: Metadata = { title: 'Minha loja' };

/**
 * /minha-loja: o lojista com uma loja vai direto para ela. Quem tem mais de uma (ou você,
 * administrador, que edita todas) escolhe aqui.
 */
export default async function PaginaMinhaLoja() {
  const { usuario, admin, lojas } = await minhasLojas();
  if (!usuario) redirect('/entrar?voltar=/minha-loja');
  if (!admin && lojas.length === 1) redirect(`/minha-loja/${lojas[0].slug}`);
  return <EscolherLoja lojas={lojas} admin={admin} email={usuario.email ?? ''} />;
}
