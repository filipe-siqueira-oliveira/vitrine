'use client';
/**
 * Foto inteira em tela cheia (como no iFood): pinça para ampliar no celular, rodinha do mouse
 * no computador; fecha com ×, Esc ou tocando fora.
 *
 * Usa só o visualizador do Image do antd: a <img> dele fica escondida e só é montada na
 * primeira vez que abre, para não baixar a foto grande de quem nunca toca nela.
 */
import { Image as AntImage } from 'antd';
import { X } from 'lucide-react';
import { useState } from 'react';

interface VerFotoProps {
  src: string;
  alt: string;
  aberto: boolean;
  aoMudar: (aberto: boolean) => void;
}

export function VerFoto({ src, alt, aberto, aoMudar }: VerFotoProps) {
  const [jaAbriu, setJaAbriu] = useState(aberto);
  if (aberto && !jaAbriu) setJaAbriu(true);
  if (!jaAbriu) return null;

  return (
    <span hidden>
      <AntImage
        src={src}
        alt={alt}
        // Fundo quase preto, como no iFood: só a foto em destaque.
        styles={{ popup: { mask: { background: 'rgb(0 0 0 / 0.92)' } } }}
        preview={{
          open: aberto,
          onOpenChange: aoMudar,
          src,
          maxScale: 5,
          closeIcon: (
            <>
              <X size={22} aria-hidden />
              <span className="sr-only">Fechar foto</span>
            </>
          ),
          // Sem girar/espelhar: para o cliente, só ver e ampliar.
          actionsRender: () => null,
        }}
      />
    </span>
  );
}
