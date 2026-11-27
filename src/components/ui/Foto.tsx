/**
 * Foto otimizada (WebP/AVIF no tamanho certo para cada tela, carregamento preguiçoso).
 * Links de fora do nosso Supabase são exibidos sem otimização.
 */
import Image, { type ImageProps } from 'next/image';
import { ehFotoDoSupabase } from '@/lib/fotos';

export type FotoProps = Omit<ImageProps, 'src'> & { src: string };

export function Foto({ src, alt, ...props }: FotoProps) {
  return <Image src={src} alt={alt} unoptimized={!ehFotoDoSupabase(src)} {...props} />;
}
