import 'server-only';
/**
 * Ícone da loja na aba do navegador (e na tela inicial do celular, se o cliente salvar o
 * cardápio lá): o logo em miniatura ou, sem logo, as iniciais na cor da loja.
 */
import { ImageResponse } from 'next/og';
import { carregarLoja } from '@/data/repositorios/cardapio';
import { iniciais } from '@/lib/formatar';
import { montarTema } from '@/theme/montarTema';
import { fontesImagem, logoComoPng } from './gerador';

/** `redondo`: na aba do navegador fica um círculo (como foto de perfil); no iPhone, quadrado (ele arredonda). */
export async function iconeDaLoja(slug: string, lado: number, redondo: boolean) {
  const r = await carregarLoja(slug.toLowerCase());
  const raio = redondo ? 999 : 0;
  const tamanho = { width: lado, height: lado };

  if (r.situacao !== 'ativa') {
    return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', borderRadius: raio, background: '#9AA0A6' }} />, tamanho);
  }

  const { loja } = r.cardapio;
  const p = montarTema(loja.cores).claro;
  const logo = loja.logoUrl ? await logoComoPng(loja.logoUrl, lado * 2) : null;
  const letras = iniciais(loja.nome);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: raio,
          overflow: 'hidden',
          background: p.faixa,
          color: p.sobreFaixa,
          fontFamily: 'Letreiro',
          fontSize: Math.round(lado * (letras.length > 1 ? 0.46 : 0.58)),
          letterSpacing: -1,
        }}
      >
        {/* Imagem gerada no servidor (ImageResponse): aqui não existe o <Image> do Next. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logo ? <img src={logo} width={lado} height={lado} alt="" style={{ borderRadius: raio }} /> : letras}
      </div>
    ),
    { ...tamanho, fonts: logo ? undefined : (await fontesImagem()).slice(0, 1) },
  );
}
