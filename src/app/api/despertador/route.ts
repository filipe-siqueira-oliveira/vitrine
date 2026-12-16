/**
 * DESPERTADOR do banco. O Supabase gratuito pausa o projeto depois de 7 dias sem acesso e,
 * enquanto estiver pausado, as páginas das lojas dão erro. Para isso não acontecer, a Vercel
 * chama esta rota uma vez por dia (veja `crons` no vercel.json) e ela faz uma leitura pequena
 * no banco, o que conta como acesso.
 *
 * Para testar, abra no navegador: https://meucardapiofacil.vercel.app/api/despertador
 * Responde { "acordado": true } quando o banco respondeu.
 */
import { NextResponse } from 'next/server';
import { clientePublico } from '@/data/supabase/publico';

// Sempre consulta o banco de verdade: uma resposta guardada em cache não acordaria nada.
export const dynamic = 'force-dynamic';

export async function GET() {
  const { error } = await clientePublico().from('lojas').select('slug').limit(1);
  if (error) {
    console.error('[despertador] o banco não respondeu:', error.message);
    return NextResponse.json({ acordado: false }, { status: 503 });
  }
  return NextResponse.json({ acordado: true, em: new Date().toISOString() });
}
