'use client';
import { RefreshCw, WifiOff } from 'lucide-react';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { Button } from '@/components/ui';

/** Aparece se o cardápio não puder ser carregado (ex: internet instável). */
export default function ErroCardapio({ reset }: { error: Error; reset: () => void }) {
  return (
    <PaginaNeutra
      simbolo={<WifiOff size={26} />}
      titulo="Não foi possível abrir o cardápio"
      texto="Verifique sua internet e tente de novo."
      acoes={
        <div>
          <Button icone={<RefreshCw size={18} />} onClick={reset}>
            Tentar de novo
          </Button>
        </div>
      }
    />
  );
}
