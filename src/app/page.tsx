import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { ambiente } from '@/config/ambiente';

export default function PaginaInicial() {
  return (
    <PaginaNeutra
      titulo={ambiente.nomeProduto}
      texto="Cardápios e catálogos digitais para quem vende pelo Instagram e WhatsApp."
      rodape={new URL(ambiente.siteUrl).host}
    />
  );
}
