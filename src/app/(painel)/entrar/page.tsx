import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FormularioEntrar } from '@/components/controle/FormularioEntrar';
import { sessaoAdmin } from '@/data/repositorios/controle';
import { destinoSeguro } from '@/lib/destino';

export const metadata: Metadata = { title: 'Entrar' };

type Props = { searchParams: Promise<{ erro?: string; voltar?: string }> };

export default async function PaginaEntrar({ searchParams }: Props) {
  const { erro, voltar } = await searchParams;
  const { usuario, admin } = await sessaoAdmin();
  // Já está logado: segue direto (administrador vai para o controle; lojista, para a loja dele).
  if (usuario) redirect(destinoSeguro(voltar, admin ? '/controle' : '/minha-loja'));
  return <FormularioEntrar erroLink={erro === 'link'} destino={destinoSeguro(voltar)} />;
}
