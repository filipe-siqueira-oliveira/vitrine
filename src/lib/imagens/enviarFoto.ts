/**
 * Fotos enviadas pelo painel do lojista: diminui e comprime NO CELULAR dele (uma foto de
 * 5 MB vira ~150 KB) e manda direto para o Supabase Storage, na pasta da loja.
 * Mesmos tamanhos do script `npm run fotos`: foto até 800×1000, logo quadrado 512×512.
 * Só roda no navegador.
 */
import { clienteNavegador } from '@/data/supabase/navegador';
import { BUCKET_FOTOS } from '@/lib/fotos';

export type TipoImagem = 'foto' | 'logo';

const LIMITE_BYTES: Record<TipoImagem, number> = { foto: 200_000, logo: 120_000 };

function abrirImagem(arquivo: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Não consegui abrir essa imagem. Tente outra foto (JPG ou PNG).'));
    };
    img.src = url;
  });
}

const paraBlob = (canvas: HTMLCanvasElement, tipo: string, qualidade: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, tipo, qualidade));

export interface ImagemComprimida {
  blob: Blob;
  extensao: 'webp' | 'jpg';
  /** Endereço temporário para mostrar a prévia antes de salvar */
  previa: string;
}

export async function comprimirImagem(arquivo: File, tipo: TipoImagem): Promise<ImagemComprimida> {
  if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem.');
  const img = await abrirImagem(arquivo);
  const largura = img.naturalWidth;
  const altura = img.naturalHeight;

  // Recorte e tamanho final
  let sx = 0, sy = 0, sw = largura, sh = altura, w: number, h: number;
  if (tipo === 'logo') {
    const lado = Math.min(largura, altura);
    sx = (largura - lado) / 2;
    sy = (altura - lado) / 2;
    sw = sh = lado;
    w = h = Math.min(512, lado);
  } else {
    const escala = Math.min(1, 800 / largura, 1000 / altura);
    w = Math.round(largura * escala);
    h = Math.round(altura * escala);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Seu navegador não conseguiu preparar a foto. Tente em outro navegador.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);

  // WebP é bem menor; navegadores antigos que não geram WebP recebem JPG (fundo branco).
  let tipoSaida: 'image/webp' | 'image/jpeg' = 'image/webp';
  const teste = await paraBlob(canvas, 'image/webp', 0.82);
  if (!teste || teste.type !== 'image/webp') {
    tipoSaida = 'image/jpeg';
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
  }

  // Vai baixando a qualidade até caber no limite (quase sempre já cabe na primeira).
  let blob: Blob | null = null;
  for (const qualidade of [0.82, 0.72, 0.62, 0.52]) {
    blob = await paraBlob(canvas, tipoSaida, qualidade);
    if (blob && blob.size <= LIMITE_BYTES[tipo]) break;
  }
  if (!blob) throw new Error('Não consegui comprimir essa foto. Tente outra.');

  return { blob, extensao: tipoSaida === 'image/webp' ? 'webp' : 'jpg', previa: URL.createObjectURL(blob) };
}

/** Sufixo aleatório: cada foto nova ganha um nome novo, então nunca aparece a antiga do cache. */
function sufixo() {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 6);
}

/** Envia para cardapios/<loja>/<nome>-<sufixo>.<ext> e devolve só o nome do arquivo. */
export async function enviarImagem(loja: string, imagem: ImagemComprimida, nomeBase: string): Promise<string> {
  const base =
    nomeBase
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
      .replace(/-+$/, '') || 'foto';
  const arquivo = `${base}-${sufixo()}.${imagem.extensao}`;
  const { error } = await clienteNavegador()
    .storage.from(BUCKET_FOTOS)
    .upload(`${loja}/${arquivo}`, imagem.blob, {
      contentType: imagem.blob.type,
      cacheControl: '31536000',
      upsert: false,
    });
  if (error) throw new Error(`Não foi possível enviar a foto: ${error.message}`);
  return arquivo;
}
