import { SearchX } from 'lucide-react';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';

export const metadata = { title: 'Página não encontrada', robots: { index: false } };

export default function NaoEncontrada() {
  return (
    <PaginaNeutra
      simbolo={<SearchX size={26} />}
      titulo="Página não encontrada"
      texto="Confira se o endereço está certinho. O link do cardápio costuma estar na bio do Instagram da loja."
    />
  );
}
