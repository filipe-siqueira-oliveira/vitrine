import { Store } from 'lucide-react';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';

/** Página neutra para loja desativada (não expõe o motivo nem o nome da loja). */
export function CardapioIndisponivel() {
  return (
    <PaginaNeutra
      simbolo={<Store size={26} />}
      titulo="Cardápio indisponível no momento"
      texto="Tente novamente mais tarde."
    />
  );
}
