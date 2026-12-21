'use client';
/**
 * Aba "Aparência": estilo, cores e jeito de pedir, com a página real ao lado numa moldura
 * de celular (ou de computador), atualizando a cada escolha. Nada muda para os clientes
 * até tocar em "Colocar no ar".
 *
 * As cores são escolhidas tocando na paleta ou no seletor do aparelho; o código (#RRGGBB)
 * fica guardado em "Tenho o código da cor", para quem tiver.
 */
import { Check, Monitor, Palette, Smartphone } from 'lucide-react';
import { useEffect, useRef, useState, useTransition } from 'react';
import styled from 'styled-components';
import { salvarAparencia } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Escolha, Input } from '@/components/ui/antd';
import type { LojaEditavel } from '@/data/repositorios/lojista';
import type { EstiloVisual, ModoPedido } from '@/domain/tipos';
import { corValida, urlPrevia, type Aparencia } from '@/lib/previa';

const TELA = { celular: { largura: 390, altura: 780 }, computador: { largura: 1280, altura: 800 } } as const;
type Tamanho = keyof typeof TELA;

/** Cores prontas: tocar e pronto. Nomes em português para quem usa leitor de tela. */
const PALETA = [
  { cor: '#C62828', nome: 'Vermelho' },
  { cor: '#E4572E', nome: 'Laranja' },
  { cor: '#F4AB10', nome: 'Amarelo' },
  { cor: '#2E7D32', nome: 'Verde' },
  { cor: '#7A9A65', nome: 'Verde-oliva' },
  { cor: '#00838F', nome: 'Azul-petróleo' },
  { cor: '#1565C0', nome: 'Azul' },
  { cor: '#1F3A5F', nome: 'Azul-marinho' },
  { cor: '#6A1B9A', nome: 'Roxo' },
  { cor: '#D81B60', nome: 'Rosa' },
  { cor: '#6B1022', nome: 'Vinho' },
  { cor: '#5D4037', nome: 'Marrom' },
  { cor: '#1F2937', nome: 'Grafite' },
] as const;

const Secao = styled.section`
  display: grid;
  gap: 18px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -10px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; font-size: ${({ theme }) => theme.texto.sm}; }
`;

const Grade = styled.div<{ $tamanho: Tamanho }>`
  display: grid;
  gap: 24px;

  .opcoes { display: grid; gap: 22px; align-content: start; }
  .botoes { display: flex; flex-wrap: wrap; gap: 8px; }

  ${({ theme }) => theme.mq.tablet} {
    grid-template-columns: ${({ $tamanho }) => ($tamanho === 'celular' ? 'minmax(0, 1fr) 290px' : '1fr')};
  }
`;

const LadoPrevia = styled.div`
  display: grid;
  gap: 10px;
  justify-items: center;
  align-content: start;

  ${({ theme }) => theme.mq.tablet} {
    position: sticky;
    top: 16px;
  }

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
  .legenda { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 650; }
  .tela-cheia { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; text-underline-offset: 3px; }
`;

const Moldura = styled.div<{ $tamanho: Tamanho }>`
  position: relative;
  width: ${({ $tamanho }) => ($tamanho === 'celular' ? 'min(100%, 300px)' : '100%')};
  overflow: hidden;
  border-radius: ${({ $tamanho }) => ($tamanho === 'celular' ? '30px' : '12px')};
  background: ${({ theme }) => theme.cor.fundo};
  box-shadow:
    0 0 0 ${({ $tamanho }) => ($tamanho === 'celular' ? '6px' : '1px')} ${({ theme }) => theme.cor.texto},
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

const CaixaCor = styled.fieldset`
  display: grid;
  gap: 10px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  legend { padding: 0; margin-bottom: 2px; font-weight: 650; }
  .dica { margin-top: -6px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }

  .paleta { display: flex; flex-wrap: wrap; gap: 8px; }
  .amostra {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
  }
  .amostra[aria-pressed='true'] {
    box-shadow:
      inset 0 0 0 1px rgb(0 0 0 / 0.15),
      0 0 0 3px ${({ theme }) => theme.cor.superficie},
      0 0 0 5px ${({ theme }) => theme.cor.texto};
  }
  .amostra svg { filter: drop-shadow(0 0 2px rgb(0 0 0 / 0.6)); }

  /* O seletor de cor do aparelho fica invisível por cima do botão: tocar no botão abre o seletor. */
  .outra {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    justify-self: start;
    min-height: 44px;
    padding: 6px 16px 6px 6px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.bordaForte};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 650;
    cursor: pointer;
  }
  .outra:focus-within { outline: 3px solid ${({ theme }) => theme.cor.foco}; outline-offset: 2px; }
  .outra input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .outra .bolinha {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    color: #fff;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
  }
  .outra .bolinha svg { filter: drop-shadow(0 0 2px rgb(0 0 0 / 0.6)); }

  details summary {
    width: fit-content;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  details[open] summary { margin-bottom: 8px; }
  details .codigo { max-width: 200px; }
`;

function EscolherCor({ id, rotulo, dica, valor, aoMudar }: { id: string; rotulo: string; dica: string; valor: string; aoMudar: (v: string) => void }) {
  const invalida = !corValida(valor);
  const atual = valor.toUpperCase();
  const naPaleta = PALETA.some((p) => p.cor === atual);

  return (
    <CaixaCor>
      <legend>{rotulo}</legend>
      <p className="dica">{dica}</p>
      <div className="paleta">
        {PALETA.map((p) => (
          <button
            key={p.cor}
            type="button"
            className="amostra"
            style={{ background: p.cor }}
            aria-pressed={atual === p.cor}
            aria-label={p.nome}
            title={p.nome}
            onClick={() => aoMudar(p.cor)}
          >
            {atual === p.cor && <Check size={20} strokeWidth={3} aria-hidden />}
          </button>
        ))}
      </div>
      <label className="outra">
        <span className="bolinha" style={{ background: invalida || naPaleta ? undefined : atual }} aria-hidden>
          {invalida || naPaleta ? <Palette size={18} /> : <Check size={18} strokeWidth={3} />}
        </span>
        {naPaleta || invalida ? 'Escolher outra cor' : 'Sua cor (tocar para trocar)'}
        <input type="color" aria-label={`${rotulo}: escolher outra cor`} value={invalida ? '#000000' : atual.toLowerCase()} onChange={(e) => aoMudar(e.target.value.toUpperCase())} />
      </label>
      <details open={invalida || undefined}>
        <summary>Tenho o código da cor</summary>
        <Campo rotulo="Código da cor" htmlFor={id} dica="Começa com # e tem 6 letras ou números. Ex: #E4572E" erro={invalida ? 'Esse código não está completo. Ex: #E4572E' : null}>
          <div className="codigo">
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
          </div>
        </Campo>
      </details>
    </CaixaCor>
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

type Props = { loja: Pick<LojaEditavel, 'slug' | 'estilo' | 'cor_principal' | 'cor_destaque' | 'modo_pedido'> };

export function AparenciaLoja({ loja }: Props) {
  const salvo: Aparencia = { estilo: loja.estilo, modo: loja.modo_pedido, principal: loja.cor_principal, destaque: loja.cor_destaque };
  const [estilo, setEstilo] = useState<EstiloVisual>(salvo.estilo);
  const [modoPedido, setModoPedido] = useState<ModoPedido>(salvo.modo);
  const [principal, setPrincipal] = useState(salvo.principal);
  const [destaque, setDestaque] = useState(salvo.destaque ?? salvo.principal);
  const [tamanho, setTamanho] = useState<Tamanho>('celular');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  // O que a prévia mostra: cor digitada pela metade não quebra a prévia (fica a última válida).
  const escolhido: Aparencia = {
    estilo,
    modo: modoPedido,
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
  const tela = TELA[tamanho];
  const escala = largura ? largura / tela.largura : 0;

  const mudou =
    estilo !== salvo.estilo ||
    modoPedido !== salvo.modo ||
    principal.toUpperCase() !== salvo.principal.toUpperCase() ||
    destaque.toUpperCase() !== (salvo.destaque ?? salvo.principal).toUpperCase();

  const desfazer = () => {
    setEstilo(salvo.estilo);
    setModoPedido(salvo.modo);
    setPrincipal(salvo.principal);
    setDestaque(salvo.destaque ?? salvo.principal);
    setErro(null);
  };

  const colocarNoAr = () => {
    if (!corValida(principal) || !corValida(destaque)) return setErro('Confira as cores: escolha uma na paleta ou corrija o código.');
    setErro(null);
    iniciar(async () => {
      const r = await salvarAparencia(loja.slug, { estilo, principal, destaque, modoPedido });
      if (!r.ok) return setErro(r.erro);
      mostrarAviso('Pronto! O cardápio já está com a aparência nova.');
    });
  };

  return (
    <Secao aria-labelledby="sec-aparencia">
      <h2 id="sec-aparencia">Aparência e jeito de pedir</h2>
      <p className="sub">
        Escolha e veja na prévia como fica. Os clientes só veem a mudança quando você tocar em “Colocar no ar”.
      </p>

      <Grade $tamanho={tamanho}>
        <div className="opcoes">
          <Escolha
            nome="estilo"
            rotulo="Estilo"
            valor={estilo}
            aoMudar={setEstilo}
            colunas={2}
            opcoes={[
              { valor: 'vibrante', titulo: 'Vibrante', descricao: 'Faixa colorida no topo. Combina com lanchonete, açaí, pastel.' },
              { valor: 'elegante', titulo: 'Elegante', descricao: 'Fundo claro e letras finas. Combina com doceria, café, presentes.' },
            ]}
          />
          <EscolherCor
            id="cor-principal"
            rotulo="Cor principal"
            dica="A faixa do topo (no Vibrante) ou o fio fino do topo (no Elegante)."
            valor={principal}
            aoMudar={setPrincipal}
          />
          <EscolherCor
            id="cor-destaque"
            rotulo="Cor de destaque"
            dica="Os botões, as promoções e a barra do pedido."
            valor={destaque}
            aoMudar={setDestaque}
          />
          <Escolha
            nome="modo-pedido"
            rotulo="Como o cliente faz o pedido"
            valor={modoPedido}
            aoMudar={setModoPedido}
            opcoes={[
              {
                valor: 'carrinho',
                titulo: 'Carrinho (o mais usado)',
                descricao: 'O cliente junta vários itens, diz como quer receber e pagar, e manda tudo numa mensagem só no seu WhatsApp.',
              },
              {
                valor: 'direto',
                titulo: 'Direto no WhatsApp',
                descricao: 'Sem carrinho: cada item tem um botão que abre o seu WhatsApp já com o nome do item. Bom para orçamento e encomenda.',
              },
            ]}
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
          <span className="legenda">Prévia: assim o cliente vê</span>
          <div className="alternar" role="group" aria-label="Tamanho da prévia">
            <button type="button" aria-pressed={tamanho === 'celular'} onClick={() => setTamanho('celular')}>
              <Smartphone size={16} aria-hidden /> Celular
            </button>
            <button type="button" aria-pressed={tamanho === 'computador'} onClick={() => setTamanho('computador')}>
              <Monitor size={16} aria-hidden /> Computador
            </button>
          </div>
          <Moldura ref={refMoldura} $tamanho={tamanho} style={{ height: escala ? tela.altura * escala : tela.altura * 0.6 }}>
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
