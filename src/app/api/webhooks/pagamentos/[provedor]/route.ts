/**
 * Recebe os avisos (webhooks) do provedor de pagamento.
 * Enquanto a cobrança for manual, responde "não configurado" (501).
 */
import { NextResponse, type NextRequest } from 'next/server';
import { ProvedorNaoImplementado, provedorAtual, provedorPorNome } from '@/pagamentos';
import { processarEvento } from '@/pagamentos/processarEvento';

export async function POST(request: NextRequest, { params }: { params: Promise<{ provedor: string }> }) {
  const { provedor: nome } = await params;
  const provedor = provedorPorNome(nome);
  if (!provedor || provedor.nome === 'manual' || provedorAtual().nome !== provedor.nome) {
    return NextResponse.json({ erro: 'Cobrança automática não configurada.' }, { status: 501 });
  }
  try {
    const evento = await provedor.tratarWebhook(request);
    if (!evento) return NextResponse.json({ ok: true, ignorado: true });
    await processarEvento(evento);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof ProvedorNaoImplementado) return NextResponse.json({ erro: e.message }, { status: 501 });
    console.error('[webhook pagamentos]', e);
    return NextResponse.json({ erro: 'Falha ao processar o aviso.' }, { status: 500 });
  }
}
