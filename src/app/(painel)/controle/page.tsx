import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PainelControle } from '@/components/controle/PainelControle';
import { ambiente } from '@/config/ambiente';
import { carregarControle, sessaoAdmin } from '@/data/repositorios/controle';

export const metadata: Metadata = { title: 'Controle' };

/** Endereço do Table Editor do seu projeto Supabase (local ou na nuvem). */
function linkTableEditor() {
  const url = ambiente.supabaseUrl;
  if (/127\.0\.0\.1|localhost/.test(url)) return 'http://127.0.0.1:54323/project/default/editor';
  const ref = url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1];
  return ref ? `https://supabase.com/dashboard/project/${ref}/editor` : 'https://supabase.com/dashboard';
}

export default async function PaginaControle() {
  const { usuario, admin } = await sessaoAdmin();
  if (!usuario) redirect('/entrar');
  // Lojista logado não tem o que fazer aqui: vai para a loja dele.
  if (!admin) redirect('/minha-loja');

  const dados = await carregarControle();
  return <PainelControle dados={dados} email={usuario.email ?? ''} linkTableEditor={linkTableEditor()} siteUrl={ambiente.siteUrl} />;
}
