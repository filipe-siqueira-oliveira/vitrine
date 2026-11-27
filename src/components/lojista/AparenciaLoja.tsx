'use client';
/**
 * "Aparência" (só administrador): estilo e cores da loja, com a página real ao lado numa
 * moldura de celular (ou de computador), atualizando a cada escolha. Nada muda para os
 * clientes até tocar em "Colocar no ar".
 */
import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import styled from 'styled-components';
import { salvarAparencia } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Escolha, Input } from '@/components/ui/antd';
import type { LojaEditavel } from '@/data/repositorios/lojista';
import type { EstiloVisual } from '@/domain/tipos';
import { corValida, urlPrevia, type Aparencia } from '@/lib/previa';
import { Etiqueta } from './comum';

const TELA = { celular: { largura: 390, altura: 780 }, computador: { largura: 1280, altura: 800 } } as const;
type Modo = keyof typeof TELA;

const Secao = styled.section`
  display: grid;
  gap: 18px;
  padding: 20px;
  margin-bottom: 14px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.cor.destaqueSuave};

  .titulo { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -10px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; font-size: ${({ theme }) => theme.texto.sm}; }
`;

const Grade = styled.div<{ $modo: Modo }>`
  display: grid;
  gap: 20px;

  .opcoes { display: grid; gap: 16px; align-content: start; }
  .botoes { display: flex; flex-wrap: wrap; gap: 8px; }

  ${({ theme }) => theme.mq.tablet} {
    grid-template-columns: ${({ $modo }) => ($modo === 'celular' ? 'minmax(0, 1fr) 290px' : '1fr')};
  }
`;

const LadoPrevia = styled.div`
  display: grid;
  gap: 10px;
  justify-items: center;

  .alternar {
    display: inline-flex;
    padding: 3px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficieAfundada};
  }
  .alternar button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 34px;
    padding: 0 12px;
    border: 0;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: none;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.cor.textoSuave};
  }
  .alternar button[aria-pressed='true'] {
    background: ${({ theme }) => theme.cor.superficieElevada};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: 0 1px 3px ${({ theme }) => theme.cor.sombra};
  }
  .tela-cheia { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; text-underline-offset: 3px; }
`;

const Moldura = styled.div<{ $modo: Modo }>`
  position: relative;
  width: ${({ $modo }) => ($modo === 'celular' ? 'min(100%, 300px)' : '100%')};
  overflow: hidden;
  border-radius: ${({ $modo }) => ($modo === 'celular' ? '30px' : '12px')};
  background: ${({ theme }) => theme.cor.fundo};
  box-shadow:
    0 0 0 ${({ $modo }) => ($modo === 'celular' ? '6px' : '1px')} ${({ theme }) => theme.cor.texto},
    0 18px 40px -20px ${({ theme }) => theme.cor.sombra};

  iframe {
    position: absolute;
    top: 0;
    left: 0;
    border: 0;
    transform-origin: 0 0;
    background: ${({ theme }) => theme.cor.fundo};
  }

  .carregando {
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    padding: 4px 12px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.texto};
    color: ${({ theme }) => theme.cor.fundo};
    font-size: ${({ theme }) => theme.texto.xs};
    font-weight: 600;
    pointer-events: none;
  }
`;

const CaixaCor = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;

  input[type='color'] {
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 0;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: none;
    cursor: pointer;
  }
  input[type='color']::-webkit-color-swatch-wrapper { padding: 0; }
  input[type='color']::-webkit-color-swatch {
    border: 1px solid ${({ theme }) => theme.cor.bordaForte};
    border-radius: ${({ theme }) => theme.raio.medio};
  }
  input[type='color']::-moz-color-swatch {
    border: 1px solid ${({ theme }) => theme.cor.bordaForte};
    border-radius: ${({ theme }) => theme.raio.medio};
  }
`;

function CampoCor({ id, rotulo, dica, valor, aoMudar }: { id: string; rotulo: string; dica: string; valor: string; aoMudar: (v: string) => void }) {
  const invalida = !corValida(valor);
  return (
    <Campo rotulo={rotulo} htmlFor={id} dica={dica} erro={invalida ? 'Use o formato #RRGGBB (ex: #E4572E).' : null}>
      <CaixaCor>
        <input
          type="color"
          aria-label={`${rotulo}: escolher no seletor`}
          value={invalida ? '#000000' : valor.toLowerCase()}
          onChange={(e) => aoMudar(e.target.value.toUpperCase())}
        />
        <Input
          id={id}
          value={valor}
          maxLength={7}
          autoCapitalize="characters"
          spellCheck={false}
          erro={invalida}
          onChange={(e) => {
            const v = e.target.value.trim().toUpperCase();
            aoMudar(v.startsWith('#') || v === '' ? v : `#${v}`);
          }}
        />
      </CaixaCor>
    </Campo>
  );
}

/** Mede a largura da moldura para encaixar a "tela" inteira dentro dela. */
function useLargura<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [largura, setLargura] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new ResizeObserver(([e]) => setLargura(e.contentRect.width));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, largura] as const;
}

export function AparenciaLoja({ loja }: { loja: Pick<LojaEditavel, 'slug' | 'estilo' | 'cor_principal' | 'cor_destaque'> }) {
  const salvo: Aparencia = { estilo: loja.estilo, principal: loja.cor_principal, destaque: loja.cor_destaque };
  const [estilo, setEstilo] = useState<EstiloVisual>(salvo.estilo);
  const [principal, setPrincipal] = useState(salvo.principal);
  const [destaque, setDestaque] = useState(salvo.destaque ?? salvo.principal);
  const [modo, setModo] = useState<Modo>('celular');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  // O que a prévia mostra: cor digitada pela metade não quebra a prévia (fica a última válida).
  const escolhido: Aparencia = {
    estilo,
    principal: corValida(principal) ? principal : salvo.principal,
    destaque: corValida(destaque) ? destaque : (salvo.destaque ?? salvo.principal),
  };
  const destino = urlPrevia(loja.slug, escolhido);

  // Espera a pessoa parar de mexer (ex: arrastando no seletor de cor) antes de recarregar.
  const [url, setUrl] = useState(destino);
  const [carregando, setCarregando] = useState(true);
  useEffect(() => {
    if (destino === url) return;
    const t = setTimeout(() => {
      setCarregando(true);
      setUrl(destino);
    }, 350);
    return () => clearTimeout(t);
  }, [destino, url]);

  const [refMoldura, largura] = useLargura<HTMLDivElement>();
  const tela = TELA[modo];
  const escala = largura ? largura / tela.largura : 0;

  const mudou =
    estilo !== salvo.estilo ||
    principal.toUpperCase() !== salvo.principal.toUpperCase() ||
    destaque.toUpperCase() !== (salvo.destaque ?? salvo.principal).toUpperCase();

  const desfazer = () => {
    setEstilo(salvo.estilo);
    setPrincipal(salvo.principal);
    setDestaque(salvo.destaque ?? salvo.principal);
    setErro(null);
  };

  const colocarNoAr = () => {
    if (!corValida(principal) || !corValida(destaque)) return setErro('Confira as cores: use o formato #RRGGBB.');
    setErro(null);
    iniciar(async () => {
      const r = await salvarAparencia(loja.slug, { estilo, principal, destaque });
      if (!r.ok) return setErro(r.erro);
      mostrarAviso('Aparência no ar. O cardápio já mudou.');
    });
  };

  return (
    <Secao aria-labelledby="sec-aparencia">
      <div className="titulo">
        <h2 id="sec-aparencia">Aparência</h2>
        <Etiqueta $tom="destaque">Só você vê esta parte</Etiqueta>
      </div>
      <p className="sub">Escolha e veja como fica. Os clientes só veem a mudança quando você tocar em “Colocar no ar”.</p>

      <Grade $modo={modo}>
        <div className="opcoes">
          <Escolha
            nome="estilo"
            rotulo="Estilo"
            valor={estilo}
            aoMudar={setEstilo}
            colunas={2}
            opcoes={[
              { valor: 'vibrante', titulo: 'Vibrante', descricao: 'Lanchonete, açaí, pastel, podrão' },
              { valor: 'elegante', titulo: 'Elegante', descricao: 'Doceria, café, bistrô, artesanal' },
            ]}
          />
          <CampoCor
            id="cor-principal"
            rotulo="Cor principal"
            dica="A faixa do topo (vibrante) ou o fio do topo (elegante)."
            valor={principal}
            aoMudar={setPrincipal}
          />
          <CampoCor
            id="cor-destaque"
            rotulo="Cor de destaque"
            dica="Botões, promoções e a barra do pedido."
            valor={destaque}
            aoMudar={setDestaque}
          />
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <div className="botoes">
            <Button onClick={colocarNoAr} carregando={salvando} disabled={!mudou}>
              Colocar no ar
            </Button>
            {mudou && (
              <Button variante="fantasma" onClick={desfazer} disabled={salvando}>
                Desfazer
              </Button>
            )}
          </div>
        </div>

        <LadoPrevia>
          <div className="alternar" role="group" aria-label="Tamanho da prévia">
            <button type="button" aria-pressed={modo === 'celular'} onClick={() => setModo('celular')}>
              <Smartphone size={16} aria-hidden /> Celular
            </button>
            <button type="button" aria-pressed={modo === 'computador'} onClick={() => setModo('computador')}>
              <Monitor size={16} aria-hidden /> Computador
            </button>
          </div>
          <Moldura ref={refMoldura} $modo={modo} style={{ height: escala ? tela.altura * escala : tela.altura * 0.6 }}>
            {escala > 0 && (
              <iframe
                src={url}
                title="Prévia do cardápio com a aparência escolhida"
                style={{ width: tela.largura, height: tela.altura, transform: `scale(${escala})` }}
                onLoad={() => setCarregando(false)}
              />
            )}
            {carregando && <span className="carregando">Atualizando a prévia…</span>}
          </Moldura>
          <a className="tela-cheia" href={destino} target="_blank" rel="noopener">
            Abrir a prévia em tela cheia
          </a>
        </LadoPrevia>
      </Grade>
    </Secao>
  );
}
