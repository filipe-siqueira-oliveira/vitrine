/**
 * Imagem que aparece quando o link da loja é compartilhado (WhatsApp, Instagram etc.):
 * cor da marca, logo (ou iniciais) e nome da loja. Gerada automaticamente.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { ambiente } from '@/config/ambiente';
import { carregarLoja } from '@/data/repositorios/cardapio';
import { iniciais } from '@/lib/formatar';
import { montarTema } from '@/theme/montarTema';

export const alt = 'Cardápio digital';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const revalidate = 3600;

async function fontes() {
  const pasta = join(process.cwd(), 'src/assets/fontes');
  const [letreiro, normal] = await Promise.all([
    readFile(join(pasta, 'Archivo-Condensada-800.ttf')),
    readFile(join(pasta, 'Archivo-400.ttf')),
  ]);
  return [
    { name: 'Letreiro', data: letreiro, weight: 800 as const, style: 'normal' as const },
    { name: 'Texto', data: normal, weight: 400 as const, style: 'normal' as const },
  ];
}

/** O gerador de imagens não lê WebP: convertemos o logo para PNG. */
async function logoComoPng(url: string): Promise<string | null> {
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) return null;
    const png = await sharp(Buffer.from(await resposta.arrayBuffer())).resize(360, 360, { fit: 'cover' }).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  } catch {
    return null;
  }
}

export default async function ImagemCompartilhamento({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = await carregarLoja(slug.toLowerCase());

  if (r.situacao !== 'ativa') {
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F4F5F7', color: '#222', fontSize: 72, fontFamily: 'Letreiro' }}>
          {ambiente.nomeProduto}
        </div>
      ),
      { ...size, fonts: await fontes() },
    );
  }

  const { loja } = r.cardapio;
  const p = montarTema(loja.cores).claro;
  const logo = loja.logoUrl ? await logoComoPng(loja.logoUrl) : null;
  const tamanhoNome = loja.nome.length > 22 ? 76 : loja.nome.length > 14 ? 96 : 116;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: p.fundo, fontFamily: 'Texto' }}>
        <div style={{ height: 250, background: p.faixa, display: 'flex' }} />
        <div style={{ display: 'flex', flex: 1, padding: '0 80px', gap: 48, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 260,
              height: 260,
              marginTop: -130,
              borderRadius: 999,
              border: `12px solid ${p.fundo}`,
              background: p.faixa,
              color: p.sobreFaixa,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 110,
              fontFamily: 'Letreiro',
              overflow: 'hidden',
            }}
          >
            {logo ? <img src={logo} width={236} height={236} alt="" style={{ borderRadius: 999 }} /> : iniciais(loja.nome)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, paddingTop: 36, gap: 14 }}>
            <div style={{ fontSize: tamanhoNome, fontFamily: 'Letreiro', color: p.texto, lineHeight: 0.95, letterSpacing: -2 }}>{loja.nome}</div>
            <div style={{ fontSize: 34, color: p.textoSuave, lineHeight: 1.3 }}>
              {loja.modoPedido === 'carrinho' ? 'Veja o cardápio e faça seu pedido pelo WhatsApp' : 'Veja o cardápio e peça pelo WhatsApp'}
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await fontes() },
  );
}

// Gerada no primeiro acesso de cada loja e guardada em cache (como a página).
export async function generateStaticParams() {
  return [];
}
