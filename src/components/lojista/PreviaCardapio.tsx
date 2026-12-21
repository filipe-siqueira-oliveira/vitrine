'use client';
/**
 * Prévia do cardápio no painel: a página real da loja num iframe (/previa/<loja>), numa
 * moldura de celular ou de computador. O que a pessoa está digitando (o rascunho) é mandado
 * para a página por postMessage e aparece na hora, sem recarregar e sem salvar.
 */
import { Monitor, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { MSG_PRONTA, MSG_RASCUNHO, type FocoPrevia, type MensagemRascunho, type RascunhoPrevia } from '@/lib/previa';

const TELA = { celular: { largura: 390, altura: 780 }, computador: { largura: 1280, altura: 800 } } as const;
type Tamanho = keyof typeof TELA;

const Caixa = styled.div<{ $telaCheia: boolean }>`
  display: grid;
  gap: 10px;
  justify-items: center;
  align-content: start;
  min-width: 0;
  /* Tela toda: a moldura ocupa o espaço que sobra embaixo do "Na lista | Aberto" */
  ${({ $telaCheia }) =>
    $telaCheia &&
    `
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;

    .extra { padding: 10px 16px 0; }
  `}

  .legenda { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 650; }
  .extra { justify-self: stretch; }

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
    height: 32px;
    padding: 0 12px;
    border: 0;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: none;
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
    color: ${({ theme }) => theme.cor.textoSuave};
    cursor: pointer;
  }
  .alternar button[aria-pressed='true'] {
    background: ${({ theme }) => theme.cor.superficieElevada};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: 0 1px 3px ${({ theme }) => theme.cor.sombra};
  }
`;

const Moldura = styled.div<{ $tamanho: Tamanho; $telaCheia: boolean }>`
  position: relative;
  width: ${({ $tamanho }) => ($tamanho === 'celular' ? 'min(100%, var(--largura-celular, 300px))' : '100%')};
  overflow: hidden;
  border-radius: ${({ $tamanho }) => ($tamanho === 'celular' ? '30px' : '12px')};
  background: ${({ theme }) => theme.cor.fundo};
  box-shadow:
    0 0 0 ${({ $tamanho }) => ($tamanho === 'celular' ? '6px' : '1px')} ${({ theme }) => theme.cor.texto},
    0 18px 40px -20px ${({ theme }) => theme.cor.sombra};

  ${({ $telaCheia }) =>
    $telaCheia &&
    `
    flex: 1;
    min-height: 0;
    width: 100%;
    border-radius: 0;
    box-shadow: none;
  `}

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
    white-space: nowrap;
    pointer-events: none;
  }
`;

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

/** Conta quantas vezes o foco mudou: a prévia só rola/abre quando ele muda de verdade. */
function useVezFoco(foco: FocoPrevia | null) {
  const chave = JSON.stringify(foco);
  const [estado, setEstado] = useState({ chave, vez: 1 });
  if (estado.chave !== chave) setEstado({ chave, vez: estado.vez + 1 });
  return estado.vez;
}

export interface PropsPrevia {
  loja: string;
  /** O que ainda não foi salvo e deve aparecer na prévia */
  rascunho?: RascunhoPrevia;
  /** O que mostrar: o topo, um item ou o formulário do pedido */
  foco?: FocoPrevia | null;
  /** Muda quando algo foi salvo: a prévia recarrega com os dados novos */
  versao?: string;
  /** Algo a mais embaixo da legenda (ex.: "Na lista | Aberto") */
  extra?: ReactNode;
}

export function PreviaCardapio({ loja, rascunho, foco = null, versao, extra, telaCheia = false }: PropsPrevia & { telaCheia?: boolean }) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [pronta, setPronta] = useState(false);
  const [tamanho, setTamanho] = useState<Tamanho>('celular');
  const [refMoldura, largura] = useLargura<HTMLDivElement>();
  const vezFoco = useVezFoco(foco);
  const chaveRascunho = JSON.stringify(rascunho ?? {});

  // A página de prévia avisa quando terminou de carregar.
  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== iframe.current?.contentWindow) return;
      if ((e.data as { tipo?: string } | null)?.tipo === MSG_PRONTA) setPronta(true);
    };
    window.addEventListener('message', ouvir);
    return () => window.removeEventListener('message', ouvir);
  }, []);

  // Manda o rascunho a cada mudança (e de novo sempre que a página recarrega).
  useEffect(() => {
    if (!pronta) return;
    const msg: MensagemRascunho = { tipo: MSG_RASCUNHO, rascunho: JSON.parse(chaveRascunho), foco, vezFoco };
    iframe.current?.contentWindow?.postMessage(msg, window.location.origin);
    // `foco` acompanha `vezFoco`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pronta, chaveRascunho, vezFoco]);

  // Algo foi salvo: recarrega a página de prévia (pula a primeira vez).
  const [versaoAnterior, setVersaoAnterior] = useState(versao);
  if (versao !== versaoAnterior) {
    setVersaoAnterior(versao);
    setPronta(false);
  }
  const primeiraVersao = useRef(versao);
  useEffect(() => {
    if (primeiraVersao.current === versao) return;
    primeiraVersao.current = versao;
    iframe.current?.contentWindow?.location.reload();
  }, [versao]);

  const tela = TELA[telaCheia ? 'celular' : tamanho];
  const escala = telaCheia ? 1 : largura ? largura / tela.largura : 0;
  const alturaMoldura = telaCheia ? undefined : escala ? tela.altura * escala : tela.altura * 0.6;

  return (
    <Caixa $telaCheia={telaCheia}>
      {!telaCheia && (
        <>
          <span className="legenda">Prévia: assim o cliente vê</span>
          <div className="alternar" role="group" aria-label="Tamanho da prévia">
            <button type="button" aria-pressed={tamanho === 'celular'} onClick={() => setTamanho('celular')}>
              <Smartphone size={16} aria-hidden /> Celular
            </button>
            <button type="button" aria-pressed={tamanho === 'computador'} onClick={() => setTamanho('computador')}>
              <Monitor size={16} aria-hidden /> Computador
            </button>
          </div>
        </>
      )}
      {extra && <div className="extra">{extra}</div>}
      <Moldura ref={refMoldura} $tamanho={tamanho} $telaCheia={telaCheia} style={{ height: alturaMoldura }}>
        {escala > 0 && (
          <iframe
            ref={iframe}
            src={`/previa/${encodeURIComponent(loja)}`}
            title="Prévia do cardápio"
            style={
              telaCheia
                ? { width: '100%', height: '100%' }
                : { width: tela.largura, height: tela.altura, transform: `scale(${escala})` }
            }
          />
        )}
        {!pronta && <span className="carregando">Carregando a prévia…</span>}
      </Moldura>
    </Caixa>
  );
}
