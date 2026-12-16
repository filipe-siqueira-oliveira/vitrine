'use client';
/**
 * Um item na lista do cardápio. Funciona bem com ou sem foto, preço ou descrição:
 * sem foto, o texto simplesmente ocupa a linha toda (nada de espaço vazio).
 * No estilo elegante, o nome (com serifa) e o preço ficam ligados por um pontilhado,
 * como num cardápio impresso, e o botão "+" é só um contorno.
 */
import { Plus } from 'lucide-react';
import styled, { css } from 'styled-components';
import { Foto, IconButton, IconeWhatsApp } from '@/components/ui';
import type { Item } from '@/domain/tipos';
import { useEstilo } from '@/state/pedido/ContextoPedido';
import { formatarPreco } from '@/lib/formatar';
import { estiloTitulo } from '@/theme/tipografia';
import { useAcoesItem } from './acoesItem';
import { anotarProporcao } from './proporcaoFoto';
import { Preco } from './Preco';

const Linha = styled.article<{ $elegante: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 72px;
  padding: 16px 0;
  border-bottom: 1px solid ${({ theme }) => theme.cor.borda};

  .texto {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 4px;
  }

  h3 {
    font-size: ${({ theme }) => theme.texto.md};
    font-weight: 650;
    line-height: 1.25;
    text-wrap: pretty;
  }

  /* O nome é o botão/link; a área de toque cobre a linha inteira */
  .abrir {
    all: unset;
    cursor: pointer;
    &::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: ${({ theme }) => theme.raio.medio};
    }
    &:focus-visible::after {
      outline: 3px solid ${({ theme }) => theme.cor.foco};
      outline-offset: 2px;
    }
    /* O anel aqui é desenhado no ::after, então a regra global não alcança */
    html[data-entrada='ponteiro'] &:focus-visible::after { outline: none; }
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

  .rodape {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 2px;
  }

  .esgotado {
    padding: 2px 8px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoSuave};
    font-size: ${({ theme }) => theme.texto.xs};
    font-weight: 700;
  }

  .foto {
    position: relative;
    flex-shrink: 0;
    width: 96px;
    height: 96px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    overflow: hidden;
    img { object-fit: cover; }

    ${({ theme }) => theme.mq.ateCelularPequeno} {
      width: 84px;
      height: 84px;
    }
    ${({ theme }) => theme.mq.tablet} {
      width: 108px;
      height: 108px;
    }
  }

  .acao {
    position: relative;
    z-index: 1;
    flex-shrink: 0;
  }

  /* Com foto, o botão "+" fica no canto da foto */
  .foto + .acao {
    position: absolute;
    right: -6px;
    bottom: 10px;
    border-radius: 50%;
    box-shadow: 0 0 0 4px ${({ theme }) => theme.cor.fundo};
  }

  .whats {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: ${({ theme }) => theme.cor.whatsapp};
    background: ${({ theme }) => theme.cor.superficie};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  }

  &[data-esgotado='true'] {
    h3 { color: ${({ theme }) => theme.cor.textoSuave}; }
    .foto img { filter: grayscale(1); opacity: 0.55; }
  }

  ${({ theme }) => theme.mq.mouse} {
    &:has(.abrir:hover) h3 { text-decoration: underline; text-underline-offset: 3px; }
  }

  /* -------- estilo elegante -------- */
  ${({ $elegante, theme }) =>
    $elegante &&
    css`
      align-items: flex-start;
      min-height: 0;
      padding: 14px 0;
      border-bottom: 0;

      /* nome ........ preço */
      .titulo {
        display: flex;
        align-items: flex-end;
        gap: 8px;
      }
      h3 {
        flex: 0 1 auto;
        min-width: 0;
        font-size: ${theme.texto.md};
        ${estiloTitulo}
        line-height: 1.25;
      }
      .pontos {
        flex: 1 1 16px;
        min-width: 16px;
        margin-bottom: 0.4em;
        border-bottom: 1.5px dotted ${theme.cor.bordaForte};
      }
      .valor {
        flex-shrink: 0;
        white-space: nowrap;
        p { flex-wrap: nowrap; }
        strong { font-weight: 600; }
        .consulta { font-weight: 450; font-style: italic; }
        /* "a partir de" pequeno, em cima do preço: ocupa metade da largura */
        p[data-a-partir] { flex-direction: column; align-items: flex-end; }
        p[data-a-partir] .a-partir { margin: 0 0 1px; line-height: 1.1; }
      }

      /* Coluna bem estreita (duas colunas no computador): o preço vai para a linha de baixo,
         sem pontilhado, para o nome não ficar espremido. */
      .texto { container-type: inline-size; }
      @container (max-width: 220px) {
        .titulo { flex-wrap: wrap; row-gap: 2px; }
        h3 { flex-basis: 100%; }
        .pontos { display: none; }
        .valor p[data-a-partir] { flex-direction: row; align-items: baseline; }
        .valor p[data-a-partir] .a-partir { margin: 0 -3px 0 0; }
      }
      .rodape { margin-top: 0; }
      .anterior { font-size: ${theme.texto.sm}; color: ${theme.cor.textoFraco}; font-variant-numeric: tabular-nums; }
      .rodape:empty { display: none; }

      .foto {
        width: 84px;
        height: 84px;
        margin-top: 2px;
        ${theme.mq.tablet} {
          width: 92px;
          height: 92px;
        }
      }
      .foto + .acao { bottom: -6px; }
      /* Sem foto, o "+" fica alinhado à primeira linha do nome */
      .texto + .acao { margin-top: -5px; }
    `}
`;

export function ItemLinha({ item }: { item: Item }) {
  const acoes = useAcoesItem();
  const elegante = useEstilo() === 'elegante';
  const direto = acoes.modo === 'direto';
  const podePedir = item.disponivel;

  const nome = (
    <h3>
      {direto && podePedir ? (
        <a
          className="abrir"
          href={acoes.linkDireto(item)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${item.nome}, pedir pelo WhatsApp`}
        >
          {item.nome}
        </a>
      ) : direto ? (
        item.nome
      ) : (
        <button type="button" className="abrir" onClick={() => acoes.abrir(item)} aria-label={`${item.nome}, ver detalhes`}>
          {item.nome}
        </button>
      )}
    </h3>
  );
  // No elegante, o preço antigo riscado vai para a linha de baixo (ao lado do pontilhado
  // só cabe o preço atual, senão o nome fica espremido no celular).
  const preco = (
    <Preco
      valor={item.preco}
      anterior={elegante ? null : item.precoAnterior}
      promocao={item.emPromocao}
      aPartirDe={item.aPartirDe}
      tamanho="sm"
    />
  );

  return (
    <Linha data-esgotado={!podePedir || undefined} $elegante={elegante}>
      <div className="texto">
        {elegante ? (
          <div className="titulo">
            {nome}
            <span className="pontos" aria-hidden />
            <span className="valor">{preco}</span>
          </div>
        ) : (
          nome
        )}
        {item.descricao && <p className="descricao">{item.descricao}</p>}
        <div className="rodape">
          {!elegante && preco}
          {elegante && item.precoAnterior && item.preco !== null && (
            <s className="anterior">
              <span className="sr-only">Preço antigo: </span>
              {formatarPreco(item.precoAnterior)}
            </s>
          )}
          {!podePedir && <span className="esgotado">Esgotado</span>}
        </div>
      </div>

      {item.fotoUrl && (
        <div className="foto">
          <Foto src={item.fotoUrl} alt="" fill sizes="(min-width: 768px) 108px, 96px" onLoad={(e) => item.fotoUrl && anotarProporcao(item.fotoUrl, e)} />
        </div>
      )}

      {podePedir &&
        (direto ? (
          <span className="acao whats" aria-hidden>
            <IconeWhatsApp size={18} />
          </span>
        ) : (
          <IconButton
            className="acao"
            rotulo={item.opcoes.length ? `${item.nome}: escolher opções` : `Adicionar ${item.nome} ao pedido`}
            variante={elegante ? 'contorno' : 'destaque'}
            tamanho={elegante ? 34 : 32}
            onClick={() => acoes.adicionarRapido(item)}
          >
            <Plus size={18} strokeWidth={elegante ? 2 : 2.6} />
          </IconButton>
        ))}
    </Linha>
  );
}
