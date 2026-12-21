'use client';
/** Monta a página pública da loja. */
import dynamic from 'next/dynamic';
import { useEffect, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { Avisos } from '@/components/ui';
import { BarraPedido } from '@/components/pedido/BarraPedido';
import { PainelPedido } from '@/components/pedido/PainelPedido';
import { ambiente } from '@/config/ambiente';
import type { Cardapio } from '@/domain/tipos';
import { linkWhatsApp, mensagemContato } from '@/lib/whatsapp/mensagens';
import { ProvedorPedido, useCardapio, useResumoPedido } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import type { TemaCompleto } from '@/theme/montarTema';
import { BotaoContato } from './BotaoContato';
import { Cabecalho } from './Cabecalho';
import { Container } from './Container';
import { CuponsPromocao } from './CuponsPromocao';
import { Destaques } from './Destaques';
import { ListaCardapio } from './ListaCardapio';
import { NavCategorias } from './NavCategorias';

const carregarOverlays = () => import('./Overlays');
const Overlays = dynamic(carregarOverlays, { ssr: false });

const Grade = styled.div<{ $comLateral: boolean; $comNav: boolean }>`
  padding-bottom: 32px;

  ${({ theme }) => theme.mq.desktop} {
    padding-bottom: 56px;
    display: ${({ $comLateral }) => ($comLateral ? 'grid' : 'block')};
    grid-template-columns: minmax(0, 1fr) ${({ theme }) => theme.largura.lateral};
    gap: 40px;

    aside { top: ${({ $comNav, theme }) => ($comNav ? `calc(${theme.altura.nav} + 20px)` : '24px')}; }
  }
`;

const Rodape = styled.footer`
  padding: 8px 0 calc(32px + env(safe-area-inset-bottom));
  text-align: center;
  font-size: ${({ theme }) => theme.texto.xs};
  color: ${({ theme }) => theme.cor.textoFraco};
  a { color: inherit; text-underline-offset: 3px; }

  /* Espaço para a barra do pedido e o botão de WhatsApp não cobrirem o fim da página */
  ${({ theme }) => theme.mq.ateDesktop} {
    padding-bottom: calc(120px + env(safe-area-inset-bottom));
  }
`;

/** Aviso das prévias de demonstração: na cor da faixa, para parecer parte do cabeçalho. */
const AvisoPrevia = styled.p<{ $calmo: boolean }>`
  margin: 0;
  padding: calc(7px + env(safe-area-inset-top)) 16px 7px;
  text-align: center;
  font-size: ${({ theme }) => theme.texto.xs};
  line-height: 1.35;
  /* Vibrante: na cor da faixa. Elegante (sem faixa): discreto, num tom de fundo. */
  background: ${({ $calmo, theme }) => ($calmo ? theme.cor.superficieAfundada : theme.cor.faixa)};
  color: ${({ $calmo, theme }) => ($calmo ? theme.cor.textoSuave : theme.cor.sobreFaixa)};
  border-bottom: 1px dashed currentColor;

  span { opacity: 0.82; }
  strong { font-weight: 700; }
`;

/** Fim da lista nas prévias: deixa claro que é só uma amostra do cardápio. */
const NotaPrevia = styled.p`
  margin-top: 32px;
  padding: 16px 18px;
  border-radius: ${({ theme }) => theme.raio.medio};
  border: 1.5px dashed ${({ theme }) => theme.cor.bordaForte};
  text-align: center;
  font-size: ${({ theme }) => theme.texto.sm};
  line-height: 1.5;
  color: ${({ theme }) => theme.cor.textoSuave};
  text-wrap: balance;

  strong { color: ${({ theme }) => theme.cor.texto}; }
`;

const Pagina = styled.div<{ $estreita: boolean; $previa: boolean }>`
  --largura-pagina: ${({ $estreita }) => ($estreita ? '820px' : '1140px')};
  ${({ $previa }) => $previa && '--recuo-topo: 0px;'}
`;

function Estrutura() {
  const { cardapio, carregado } = useCardapio();
  const loja = cardapio.loja;
  const carrinho = loja.modoPedido === 'carrinho';
  const resumo = useResumoPedido();
  const itemAberto = useInterface((e) => e.itemAberto);
  const etapa = useInterface((e) => e.etapa);
  const abrirPedido = useInterface((e) => e.abrirPedido);
  const [overlaysPreCarregados, setOverlaysPreCarregados] = useState(false);

  // Baixa as janelas (antd) em segundo plano, só DEPOIS que a página e as fotos da
  // primeira tela terminaram de carregar, para não disputar a internet do celular.
  useEffect(() => {
    if (!carrinho) return;
    let cancelado = false;
    let idOcioso: number | undefined;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const pre = () => {
      if (!cancelado) carregarOverlays().then(() => !cancelado && setOverlaysPreCarregados(true));
    };
    const agendar = () => {
      if (typeof window.requestIdleCallback === 'function') idOcioso = window.requestIdleCallback(pre, { timeout: 3000 });
      else temporizador = setTimeout(pre, 800);
    };
    if (document.readyState === 'complete') agendar();
    else window.addEventListener('load', agendar, { once: true });
    return () => {
      cancelado = true;
      window.removeEventListener('load', agendar);
      if (idOcioso !== undefined) window.cancelIdleCallback(idOcioso);
      clearTimeout(temporizador);
    };
  }, [carrinho]);

  const temItens = carrinho && carregado && resumo.quantidadeItens > 0;
  const comNav = cardapio.usaCategorias && cardapio.secoes.length > 1;
  const linkContato = linkWhatsApp(loja.whatsapp, mensagemContato(loja));

  return (
    <Pagina $estreita={!carrinho} $previa={loja.demonstracao}>
      {loja.demonstracao && (
        <AvisoPrevia $calmo={loja.estilo === 'elegante'}>
          <strong>Prévia de demonstração.</strong> <span>Ainda não é o cardápio oficial da loja.</span>
        </AvisoPrevia>
      )}
      <Cabecalho loja={loja} />
      {loja.estilo === 'elegante' ? <Destaques itens={cardapio.promocoes} /> : <CuponsPromocao itens={cardapio.promocoes} />}
      {comNav && <NavCategorias secoes={cardapio.secoes} />}
      <Container>
        <Grade $comLateral={carrinho} $comNav={comNav}>
          <main>
            <ListaCardapio secoes={cardapio.secoes} semPainelLateral={!carrinho} />
            {loja.demonstracao && (
              <NotaPrevia>
                <strong>Esta prévia mostra só uma parte do cardápio.</strong> A versão completa entra no ar quando a loja
                ativar.
              </NotaPrevia>
            )}
          </main>
          {carrinho && <PainelPedido linkContato={linkContato} />}
        </Grade>
      </Container>
      <Rodape>
        Feito com <a href={ambiente.siteUrl}>{ambiente.nomeProduto}</a>
      </Rodape>

      <BotaoContato href={linkContato} acimaDaBarra={temItens} esconderNoDesktop={carrinho} />
      {temItens && <BarraPedido resumo={resumo} aoAbrir={() => abrirPedido('pedido')} />}
      {carrinho && (overlaysPreCarregados || itemAberto || etapa) && <Overlays />}
      <Avisos acimaDaBarra={temItens} />
    </Pagina>
  );
}

interface Props {
  cardapio: Cardapio;
  tema: TemaCompleto;
  /** Prévia do painel: pedido de teste guardado à parte; `children` controla o que a prévia mostra */
  previa?: boolean;
  children?: ReactNode;
}

export function PaginaCardapio({ cardapio, tema, previa = false, children }: Props) {
  return (
    <ProvedorPedido cardapio={cardapio} tema={tema} previa={previa}>
      <Estrutura />
      {children}
    </ProvedorPedido>
  );
}
