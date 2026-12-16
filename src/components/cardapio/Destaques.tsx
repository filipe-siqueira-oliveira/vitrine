'use client';
/**
 * PROMOÇÕES NO ESTILO ELEGANTE ("Destaques").
 * Cartões calmos: foto, nome com serifa, uma linha de descrição e o preço (com o antigo
 * riscado). Sem foto, o cartão vira só texto: nada de preço gigante nem listras.
 */
import { Plus } from 'lucide-react';
import styled, { css } from 'styled-components';
import { Foto, IconeWhatsApp } from '@/components/ui';
import type { Item } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { estiloTitulo } from '@/theme/tipografia';
import { useAcoesItem } from './acoesItem';
import { anotarProporcao } from './proporcaoFoto';
import { Container } from './Container';
import { Trilho } from './Trilho';

const Secao = styled.section`
  padding: 32px 0 4px;

  h2 {
    font-size: ${({ theme }) => theme.texto.xl};
    ${estiloTitulo}
    line-height: 1.1;
  }
`;

const estiloCartao = css`
  /* relative: o texto escondido para leitores de tela ("De R$ ...") fica preso ao cartão
     e não "vaza" para fora do trilho, alargando a página no celular */
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 8px;
  border: 0;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  color: inherit;
  text-align: left;
  text-decoration: none;
  touch-action: manipulation;
  transition: box-shadow ${({ theme }) => theme.duracao.rapida};

  &:active { box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.bordaForte}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.cor.foco}; outline-offset: 3px; }
  &[data-esgotado='true'] { cursor: default; }
`;

const CartaoBotao = styled.button`
  ${estiloCartao}
`;
const CartaoLink = styled.a`
  ${estiloCartao}
`;
const CartaoEstatico = styled.div`
  ${estiloCartao}
`;

const Imagem = styled.div`
  position: relative;
  aspect-ratio: 4 / 3;
  border-radius: calc(${({ theme }) => theme.raio.grande} - 8px);
  overflow: hidden;
  background: ${({ theme }) => theme.cor.superficieAfundada};
  img { object-fit: cover; }
  [data-esgotado='true'] & img { filter: grayscale(1); opacity: 0.6; }

  .desconto {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 1;
    padding: 3px 9px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficieElevada};
    color: ${({ theme }) => theme.cor.texto};
    font-size: ${({ theme }) => theme.texto.xs};
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
`;

const Texto = styled.div<{ $semFoto: boolean }>`
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 6px;
  padding: ${({ $semFoto }) => ($semFoto ? '12px 8px 4px' : '12px 6px 4px')};

  .nome {
    font-size: ${({ $semFoto, theme }) => ($semFoto ? theme.texto.xl : theme.texto.lg)};
    ${estiloTitulo}
    line-height: 1.15;
    display: -webkit-box;
    -webkit-line-clamp: ${({ $semFoto }) => ($semFoto ? 3 : 2)};
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .descricao {
    font-size: ${({ theme }) => theme.texto.sm};
    line-height: 1.45;
    color: ${({ theme }) => theme.cor.textoSuave};
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .base {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: auto;
    padding-top: 6px;
  }

  .precos {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: 8px;
    font-variant-numeric: tabular-nums;
    strong { font-size: ${({ theme }) => theme.texto.md}; font-weight: 650; color: ${({ theme }) => theme.cor.destaqueTexto}; }
    s { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoFraco}; }
    .consulta { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; font-style: italic; }
    .a-partir { margin-right: -3px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  }

  .acao {
    display: grid;
    place-items: center;
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.bordaForte};
    color: ${({ theme }) => theme.cor.texto};
  }
  .acao.whats { color: ${({ theme }) => theme.cor.whatsapp}; }

  .esgotado {
    padding: 3px 10px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoSuave};
    font-size: ${({ theme }) => theme.texto.xs};
    font-weight: 700;
  }
`;

function desconto(item: Item) {
  if (!item.precoAnterior || item.preco === null) return null;
  const pct = Math.round((1 - item.preco / item.precoAnterior) * 100);
  return pct >= 1 ? pct : null;
}

function Conteudo({ item, direto, primeiro }: { item: Item; direto: boolean; primeiro?: boolean }) {
  const pct = desconto(item);
  return (
    <>
      {item.fotoUrl && (
        <Imagem>
          {pct && (
            <span className="desconto" aria-label={`${pct}% de desconto`}>
              −{pct}%
            </span>
          )}
          <Foto
            src={item.fotoUrl}
            alt=""
            fill
            sizes="(min-width: 768px) 280px, 78vw"
            preload={primeiro}
            loading={primeiro ? 'eager' : undefined}
            onLoad={(e) => item.fotoUrl && anotarProporcao(item.fotoUrl, e)}
          />
        </Imagem>
      )}
      <Texto $semFoto={!item.fotoUrl}>
        <span className="nome">{item.nome}</span>
        {item.descricao && <span className="descricao">{item.descricao}</span>}
        <span className="base">
          <span className="precos">
            {item.preco === null ? (
              <span className="consulta">sob consulta</span>
            ) : (
              <>
                {item.aPartirDe && <span className="a-partir">a partir de</span>}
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
          ) : direto ? (
            <span className="acao whats" aria-hidden>
              <IconeWhatsApp size={18} />
            </span>
          ) : (
            <span className="acao" aria-hidden>
              <Plus size={18} strokeWidth={2} />
            </span>
          )}
        </span>
      </Texto>
    </>
  );
}

export function Destaques({ itens }: { itens: Item[] }) {
  const acoes = useAcoesItem();
  if (!itens.length) return null;
  const direto = acoes.modo === 'direto';

  return (
    <Secao aria-labelledby="titulo-destaques">
      <Container>
        <h2 id="titulo-destaques">Destaques</h2>
      </Container>
      <Trilho $unico={itens.length === 1}>
        {itens.map((item, i) => (
          <li key={item.id}>
            {!item.disponivel && direto ? (
              <CartaoEstatico data-esgotado="true">
                <Conteudo item={item} direto />
              </CartaoEstatico>
            ) : direto ? (
              <CartaoLink href={acoes.linkDireto(item)} target="_blank" rel="noopener noreferrer" aria-label={`Pedir ${item.nome} pelo WhatsApp`}>
                <Conteudo item={item} direto primeiro={i === 0} />
              </CartaoLink>
            ) : (
              <CartaoBotao
                type="button"
                onClick={() => acoes.abrir(item)}
                data-esgotado={!item.disponivel || undefined}
                aria-label={`${item.nome}${item.disponivel ? '' : ', esgotado'}. Ver detalhes`}
              >
                <Conteudo item={item} direto={false} primeiro={i === 0} />
              </CartaoBotao>
            )}
          </li>
        ))}
      </Trilho>
    </Secao>
  );
}
