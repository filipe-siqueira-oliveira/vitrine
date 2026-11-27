'use client';
/**
 * Um item na lista do cardápio. Funciona bem com ou sem foto, preço ou descrição:
 * sem foto, o texto simplesmente ocupa a linha toda (nada de espaço vazio).
 */
import { Plus } from 'lucide-react';
import styled from 'styled-components';
import { Foto, IconButton, IconeWhatsApp } from '@/components/ui';
import type { Item } from '@/domain/tipos';
import { useAcoesItem } from './acoesItem';
import { Preco } from './Preco';

const Linha = styled.article`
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
`;

export function ItemLinha({ item }: { item: Item }) {
  const acoes = useAcoesItem();
  const direto = acoes.modo === 'direto';
  const podePedir = item.disponivel;

  return (
    <Linha data-esgotado={!podePedir || undefined}>
      <div className="texto">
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
        {item.descricao && <p className="descricao">{item.descricao}</p>}
        <div className="rodape">
          <Preco valor={item.preco} anterior={item.precoAnterior} promocao={item.emPromocao} tamanho="sm" />
          {!podePedir && <span className="esgotado">Esgotado</span>}
        </div>
      </div>

      {item.fotoUrl && (
        <div className="foto">
          <Foto src={item.fotoUrl} alt="" fill sizes="(min-width: 768px) 108px, 96px" />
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
            rotulo={`Adicionar ${item.nome} ao pedido`}
            variante="destaque"
            tamanho={36}
            onClick={() => acoes.adicionarRapido(item)}
          >
            <Plus size={20} strokeWidth={2.6} />
          </IconButton>
        ))}
    </Linha>
  );
}
