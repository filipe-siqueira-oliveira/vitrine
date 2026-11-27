import sharp from 'sharp';

export interface ImagemOtimizada {
  buffer: Buffer;
  largura: number;
  altura: number;
  kb: number;
  qualidade: number;
}

const EXTENSOES = /\.(jpe?g|png|webp|avif|tiff?|gif)$/i;
export const ehImagem = (arquivo: string) => EXTENSOES.test(arquivo);

/**
 * Redimensiona e comprime uma foto de celular (3–5 MB) para WebP leve.
 *   foto: até 800px de largura (e 1000px de altura), alvo de 100–200 KB
 *   logo: quadrado de 512px (recorta o centro), alvo de até 120 KB
 */
export async function otimizarImagem(entrada: Buffer | string, tipo: 'foto' | 'logo' = 'foto'): Promise<ImagemOtimizada> {
  const base = sharp(entrada, { failOn: 'none' }).rotate(); // .rotate() respeita a orientação do celular
  const redimensionada =
    tipo === 'logo'
      ? base.resize(512, 512, { fit: 'cover', position: 'centre' })
      : base.resize({ width: 800, height: 1000, fit: 'inside', withoutEnlargement: true });
  const pixels = await redimensionada.toBuffer();
  const limiteKb = tipo === 'logo' ? 120 : 200;

  let qualidade = tipo === 'logo' ? 88 : 80;
  let buffer = await sharp(pixels).webp({ quality: qualidade, effort: 5 }).toBuffer();
  while (buffer.length / 1024 > limiteKb && qualidade > 45) {
    qualidade -= 6;
    buffer = await sharp(pixels).webp({ quality: qualidade, effort: 5 }).toBuffer();
  }
  const meta = await sharp(buffer).metadata();
  return { buffer, largura: meta.width ?? 0, altura: meta.height ?? 0, kb: Math.round(buffer.length / 1024), qualidade };
}
