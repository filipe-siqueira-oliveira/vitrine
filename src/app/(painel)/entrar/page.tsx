import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { FormularioEntrar } from '@/components/controle/FormularioEntrar';
import { sessaoAdmin } from '@/data/repositorios/controle';

export const metadata: Metadata = { title: 'Entrar' };

export default async function PaginaEntrar({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { admin } = await sessaoAdmin();
  if (admin) redirect('/controle');
  const { erro } = await searchParams;
  return <FormularioEntrar erroLink={erro === 'link'} />;
}
