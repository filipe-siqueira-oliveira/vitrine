import 'server-only';
/**
 * Peças das imagens geradas pelo servidor (imagem do link compartilhado e ícone da aba):
 * fontes e o logo da loja convertido para PNG.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const PASTA_FONTES = join(process.cwd(), 'src/assets/fontes');

export async function fontesImagem() {
  const [letreiro, normal] = await Promise.all([
    readFile(join(PASTA_FONTES, 'Archivo-Condensada-800.ttf')),
    readFile(join(PASTA_FONTES, 'Archivo-400.ttf')),
  ]);
  return [
    { name: 'Letreiro', data: letreiro, weight: 800 as const, style: 'normal' as const },
    { name: 'Texto', data: normal, weight: 400 as const, style: 'normal' as const },
  ];
}

/** O gerador de imagens não lê WebP: baixa o logo e devolve um PNG quadrado (data URL). */
export async function logoComoPng(url: string, lado: number): Promise<string | null> {
  try {
    const resposta = await fetch(url);
    if (!resposta.ok) return null;
    const png = await sharp(Buffer.from(await resposta.arrayBuffer())).resize(lado, lado, { fit: 'cover' }).png().toBuffer();
    return `data:image/png;base64,${png.toString('base64')}`;
  } catch {
    return null;
  }
}
