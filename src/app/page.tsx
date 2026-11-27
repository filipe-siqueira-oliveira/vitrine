import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { EncaminharLogin } from '@/components/neutro/EncaminharLogin';
import { ambiente } from '@/config/ambiente';

export default function PaginaInicial() {
  return (
    <>
      <EncaminharLogin />
      <PaginaNeutra
        titulo={ambiente.nomeProduto}
        texto="Cardápios e catálogos digitais para quem vende pelo Instagram e WhatsApp."
        rodape={new URL(ambiente.siteUrl).host}
      />
    </>
  );
}
