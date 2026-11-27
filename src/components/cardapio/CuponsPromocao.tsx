'use client';
/**
 * PROMOÇÕES EM CUPONS — o elemento de destaque do template.
 * Cada promoção vira um cupom destacável na cor de destaque da loja: foto (ou o preço
 * em tamanho grande, quando não há foto), linha picotada com recortes nas laterais,
 * preço antigo riscado e o novo preço.
 */
import { Plus, Ticket } from 'lucide-react';
import styled, { css } from 'styled-components';
import { Foto, IconeWhatsApp } from '@/components/ui';
import type { Item } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { useAcoesItem } from './acoesItem';
import { Container } from './Container';

const ALTURA_TOPO = 150; // altura da foto / bloco de preço
const PADDING = 8;
const RAIO_FURO = 11;
const Y_PICOTE = PADDING + ALTURA_TOPO + 10;

const Secao = styled.section`
  padding: 28px 0 8px;

  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: ${({ theme }) => theme.texto.xl};
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    letter-spacing: -0.01em;
    line-height: 1;
    svg { color: ${({ theme }) => theme.cor.destaqueTexto}; }
  }
`;

const Trilho = styled.ul<{ $unico: boolean }>`
  display: flex;
  gap: 12px;
  margin-top: 14px;
  padding: 2px max(16px, env(safe-area-inset-left)) 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 16px;
  overscroll-behavior-x: contain;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  > li {
    flex: 0 0 ${({ $unico }) => ($unico ? '100%' : 'min(78%, 292px)')};
    scroll-snap-align: start;
    display: flex;
  }

  ${({ theme }) => theme.mq.tablet} {
    padding-left: 32px;
    padding-right: 32px;
    scroll-padding-inline: 32px;
    > li { flex-basis: ${({ $unico }) => ($unico ? 'min(100%, 420px)' : '280px')}; }
  }

  /* No desktop, os cupons ficam alinhados à largura da página */
  ${({ theme }) => theme.mq.desktop} {
    max-width: var(--largura-pagina, ${({ theme }) => theme.largura.pagina});
    margin-left: auto;
    margin-right: auto;
  }
`;

const estiloCupom = css`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: ${PADDING}px;
  border: 0;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.destaque};
  color: ${({ theme }) => theme.cor.sobreDestaque};
  text-align: left;
  text-decoration: none;
  /* Recortes laterais na altura do picote */
  --r: ${RAIO_FURO}px;
  --y: ${Y_PICOTE}px;
  mask:
    radial-gradient(circle var(--r) at 0 var(--y), #0000 calc(var(--r) - 0.5px), #000 var(--r)) 0 0 / 51% 100% no-repeat,
    radial-gradient(circle var(--r) at 100% var(--y), #0000 calc(var(--r) - 0.5px), #000 var(--r)) 100% 0 / 51% 100% no-repeat;
  transition: transform ${({ theme }) => theme.duracao.rapida} ${({ theme }) => theme.curva.saida};
  touch-action: manipulation;

  /* Linha picotada */
  &::after {
    content: '';
    position: absolute;
    top: calc(var(--y) - 1px);
    left: calc(var(--r) + 6px);
    right: calc(var(--r) + 6px);
    border-top: 2px dashed color-mix(in srgb, currentColor 38%, transparent);
    pointer-events: none;
  }

  &:active { transform: scale(0.98); }

  &:focus-visible {
    outline: 3px solid ${({ theme }) => theme.cor.foco};
    outline-offset: 3px;
  }

  &[data-esgotado='true'] { cursor: default; }
`;

const CupomBotao = styled.button`
  ${estiloCupom}
`;
const CupomLink = styled.a`
  ${estiloCupom}
`;
const CupomEstatico = styled.div`
  ${estiloCupom}
`;

const Topo = styled.div`
  position: relative;
  height: ${ALTURA_TOPO}px;
  border-radius: calc(${({ theme }) => theme.raio.grande} - ${PADDING}px);
  overflow: hidden;
  background: color-mix(in srgb, currentColor 10%, transparent);

  img { object-fit: cover; }

  [data-esgotado='true'] & img { filter: grayscale(1); opacity: 0.6; }

  .preco-grande {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    text-align: center;
    gap: 2px;
    background:
      repeating-linear-gradient(-45deg, transparent 0 10px, color-mix(in srgb, currentColor 6%, transparent) 10px 20px);
    strong {
      font-size: clamp(2.4rem, 12vw, 3.2rem);
      font-weight: 800;
      font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
      line-height: 0.95;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    s { font-size: ${({ theme }) => theme.texto.sm}; opacity: 0.8; }
  }
`;

const Selo = styled.span`
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 1;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  background: ${({ theme }) => theme.cor.sobreDestaque};
  color: ${({ theme }) => theme.cor.destaque};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: 800;
  font-variant-numeric: tabular-nums;
`;

const Base = styled.div`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: 4px 10px;
  flex: 1;
  padding: 22px 6px 6px 8px;

  .nome {
    grid-column: 1 / -1;
    font-weight: 700;
    font-size: ${({ theme }) => theme.texto.md};
    line-height: 1.2;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .precos {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    font-variant-numeric: tabular-nums;
    strong { font-size: ${({ theme }) => theme.texto.xl}; font-weight: 800; letter-spacing: -0.01em; }
    s { font-size: ${({ theme }) => theme.texto.sm}; opacity: 0.8; }
    .consulta { font-weight: 650; opacity: 0.9; }
  }

  .acao {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: ${({ theme }) => theme.cor.sobreDestaque};
    color: ${({ theme }) => theme.cor.destaque};
  }

  .esgotado {
    padding: 6px 10px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: color-mix(in srgb, currentColor 16%, transparent);
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 700;
  }
`;

function desconto(item: Item) {
  if (!item.precoAnterior || item.preco === null) return null;
  const pct = Math.round((1 - item.preco / item.precoAnterior) * 100);
  return pct >= 1 ? pct : null;
}

function ConteudoCupom({ item, direto, primeiro }: { item: Item; direto: boolean; primeiro?: boolean }) {
  const pct = desconto(item);
  return (
    <>
      <Topo>
        {pct && <Selo aria-label={`${pct}% de desconto`}>−{pct}%</Selo>}
        {item.fotoUrl ? (
          <Foto src={item.fotoUrl} alt="" fill sizes="(min-width: 768px) 280px, 78vw" preload={primeiro} loading={primeiro ? "eager" : undefined} />
        ) : (
          <div className="preco-grande" aria-hidden>
            {item.preco !== null ? <strong>{formatarPreco(item.preco)}</strong> : <strong>Oferta</strong>}
            {item.precoAnterior && <s>{formatarPreco(item.precoAnterior)}</s>}
          </div>
        )}
      </Topo>
      <Base>
        <span className="nome">{item.nome}</span>
        <span className="precos">
          {item.preco === null ? (
            <span className="consulta">Sob consulta</span>
          ) : (
            <>
              <strong>{formatarPreco(item.preco)}</strong>
              {item.precoAnterior && (
                <s>
                  <span className="sr-only">De </span>
                  {formatarPreco(item.precoAnterior)}
                </s>
              )}
            </>
          )}
        </span>
        {!item.disponivel ? (
          <span className="esgotado">Esgotado</span>
        ) : (
          <span className="acao" aria-hidden>
            {direto ? <IconeWhatsApp size={20} /> : <Plus size={22} strokeWidth={2.6} />}
          </span>
        )}
      </Base>
    </>
  );
}

export function CuponsPromocao({ itens }: { itens: Item[] }) {
  const acoes = useAcoesItem();
  if (!itens.length) return null;
  const direto = acoes.modo === 'direto';

  return (
    <Secao aria-labelledby="titulo-promocoes">
      <Container>
        <h2 id="titulo-promocoes">
          <Ticket size={24} aria-hidden /> Promoções
        </h2>
      </Container>
      <Trilho $unico={itens.length === 1}>
        {itens.map((item, i) => (
          <li key={item.id}>
            {!item.disponivel && direto ? (
              <CupomEstatico data-esgotado="true">
                <ConteudoCupom item={item} direto />
              </CupomEstatico>
            ) : direto ? (
              <CupomLink href={acoes.linkDireto(item)} target="_blank" rel="noopener noreferrer" aria-label={`Pedir ${item.nome} pelo WhatsApp`}>
                <ConteudoCupom item={item} direto primeiro={i === 0} />
              </CupomLink>
            ) : (
              <CupomBotao
                type="button"
                onClick={() => acoes.abrir(item)}
                data-esgotado={!item.disponivel || undefined}
                aria-label={`${item.nome}${item.disponivel ? '' : ', esgotado'}. Ver detalhes`}
              >
                <ConteudoCupom item={item} direto={false} primeiro={i === 0} />
              </CupomBotao>
            )}
          </li>
        ))}
      </Trilho>
    </Secao>
  );
}
