'use client';
/**
 * Escolher, trocar ou tirar uma foto. A foto é comprimida na hora em que é escolhida
 * (no próprio celular) e só é enviada quando a pessoa salva.
 */
import { ImagePlus, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Button } from '@/components/ui';
import { comprimirImagem, type ImagemComprimida, type TipoImagem } from '@/lib/imagens/enviarFoto';

export type MudancaFoto = { tipo: 'manter' } | { tipo: 'nova'; imagem: ImagemComprimida } | { tipo: 'remover' };

const Caixa = styled.div<{ $redonda: boolean }>`
  display: flex;
  align-items: center;
  gap: 16px;

  .previa {
    flex-shrink: 0;
    display: grid;
    place-items: center;
    width: 104px;
    height: 104px;
    border-radius: ${({ $redonda, theme }) => ($redonda ? '50%' : theme.raio.grande)};
    overflow: hidden;
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoFraco};
  }
  .previa img { width: 100%; height: 100%; object-fit: cover; }
  .botoes { display: grid; gap: 6px; justify-items: start; }
  .estado { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .erro { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; }
`;

interface Props {
  tipo: TipoImagem;
  /** Foto que já está salva (endereço público), se houver */
  urlAtual: string | null;
  mudanca: MudancaFoto;
  aoMudar: (m: MudancaFoto) => void;
  /** Texto do botão quando não há foto */
  rotuloEscolher?: string;
}

export function CampoFoto({ tipo, urlAtual, mudanca, aoMudar, rotuloEscolher = 'Escolher foto' }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [preparando, setPreparando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const palavra = tipo === 'logo' ? 'logo' : 'foto';
  const previa = mudanca.tipo === 'nova' ? mudanca.imagem.previa : mudanca.tipo === 'remover' ? null : urlAtual;

  // Libera da memória a prévia temporária quando ela deixa de ser usada.
  useEffect(() => {
    if (mudanca.tipo !== 'nova') return;
    const url = mudanca.imagem.previa;
    return () => URL.revokeObjectURL(url);
  }, [mudanca]);

  const escolher = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setErro(null);
    setPreparando(true);
    try {
      aoMudar({ tipo: 'nova', imagem: await comprimirImagem(arquivo, tipo) });
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não consegui usar essa foto. Tente outra.');
    } finally {
      setPreparando(false);
      if (entrada.current) entrada.current.value = '';
    }
  };

  return (
    <Caixa $redonda={tipo === 'logo'}>
      <span className="previa">
        {/* eslint-disable-next-line @next/next/no-img-element -- prévia local (blob) ou foto já otimizada */}
        {previa ? <img src={previa} alt="" /> : <ImagePlus size={30} aria-hidden />}
      </span>
      <div className="botoes">
        <input
          ref={entrada}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => escolher(e.target.files?.[0])}
        />
        <Button variante="secundario" tamanho="sm" carregando={preparando} onClick={() => entrada.current?.click()}>
          {previa ? `Trocar ${palavra}` : rotuloEscolher}
        </Button>
        {previa && (
          <Button variante="perigo" tamanho="sm" icone={<Trash2 size={16} />} onClick={() => aoMudar({ tipo: 'remover' })}>
            Tirar {palavra}
          </Button>
        )}
        {preparando && <span className="estado">Preparando a {palavra === 'logo' ? 'imagem' : 'foto'}…</span>}
        {erro && (
          <span className="erro" role="alert">
            {erro}
          </span>
        )}
      </div>
    </Caixa>
  );
}
