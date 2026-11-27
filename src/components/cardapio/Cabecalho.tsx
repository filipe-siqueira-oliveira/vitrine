'use client';
/**
 * Topo da página, em dois estilos:
 *   vibrante: faixa na cor principal, selo do logo "recortado" dela, nome em letra de letreiro.
 *   elegante: fio fino na cor da marca, tudo centralizado como a capa de um cardápio
 *             impresso, nome com serifa.
 * Os dois mostram descrição, horário, endereço e formas de receber.
 */
import { Bike, Clock, MapPin, Store } from 'lucide-react';
import styled from 'styled-components';
import { BotaoTema, IconButton, IconeInstagram } from '@/components/ui';
import type { Loja } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { estiloTitulo } from '@/theme/tipografia';
import { Container } from './Container';
import { SeloLogo } from './SeloLogo';

/* ------------------------------ peças comuns ------------------------------ */

const ListaInfos = styled.ul`
  display: grid;
  gap: 6px;
  margin-top: 2px;

  li {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    white-space: pre-line;
  }

  svg {
    flex-shrink: 0;
    margin-top: 2px;
    color: ${({ theme }) => theme.cor.marcaTexto};
  }
`;

const ListaRecebimentos = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;

  li {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 34px;
    padding: 0 12px 0 10px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficie};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
  }

  .extra {
    font-weight: 450;
    color: ${({ theme }) => theme.cor.textoSuave};
  }
`;

function textoTaxa(taxa: number | null) {
  if (taxa === null) return 'taxa a combinar';
  if (taxa === 0) return 'grátis';
  return `taxa ${formatarPreco(taxa)}`;
}

function Infos({ loja, className }: { loja: Loja; className?: string }) {
  if (!loja.horario && !loja.endereco) return null;
  return (
    <ListaInfos className={className}>
      {loja.horario && (
        <li>
          <Clock size={16} aria-hidden />
          <span>
            <span className="sr-only">Horário: </span>
            {loja.horario}
          </span>
        </li>
      )}
      {loja.endereco && (
        <li>
          <MapPin size={16} aria-hidden />
          <span>
            <span className="sr-only">Endereço: </span>
            {loja.endereco}
          </span>
        </li>
      )}
    </ListaInfos>
  );
}

function Recebimentos({ loja, className }: { loja: Loja; className?: string }) {
  if (loja.modoPedido !== 'carrinho' || (!loja.entrega.aceitaEntrega && !loja.entrega.aceitaRetirada)) return null;
  return (
    <ListaRecebimentos aria-label="Formas de receber" className={className}>
      {loja.entrega.aceitaEntrega && (
        <li>
          <Bike size={16} aria-hidden /> Entrega <span className="extra">{textoTaxa(loja.entrega.taxa)}</span>
        </li>
      )}
      {loja.entrega.aceitaRetirada && (
        <li>
          <Store size={16} aria-hidden /> Retirada
        </li>
      )}
    </ListaRecebimentos>
  );
}

function Acoes({ loja, variante }: { loja: Loja; variante: 'faixa' | 'fantasma' }) {
  return (
    <>
      {loja.instagram && (
        <IconButton
          href={`https://instagram.com/${loja.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          rotulo={`Instagram de ${loja.nome}`}
          variante={variante}
        >
          <IconeInstagram size={20} />
        </IconButton>
      )}
      <BotaoTema variante={variante} />
    </>
  );
}

/* -------------------------------- vibrante -------------------------------- */

const Faixa = styled.div`
  background: ${({ theme }) => theme.cor.faixa};
  color: ${({ theme }) => theme.cor.sobreFaixa};
  /* Fio na base: separa a faixa do fundo mesmo quando a marca é quase da cor do fundo */
  box-shadow: inset 0 -1px 0 color-mix(in srgb, ${({ theme }) => theme.cor.texto} 8%, transparent);
  /* --recuo-topo: espaço do entalhe do iPhone (zerado quando há o aviso de prévia acima) */
  height: calc(clamp(116px, 32vw, 184px) + var(--recuo-topo, env(safe-area-inset-top)));
  padding-top: var(--recuo-topo, env(safe-area-inset-top));

  .acoes {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 12px;
  }

  ${({ theme }) => theme.mq.desktop} {
    height: 152px;
  }
`;

const Identidade = styled.div`
  --tamanho-selo: 104px;
  display: grid;
  gap: 10px;
  margin-top: calc(var(--tamanho-selo) / -2);
  padding-bottom: 8px;

  ${({ theme }) => theme.mq.ateCelularPequeno} {
    --tamanho-selo: 88px;
  }

  h1 {
    margin-top: 10px;
    font-size: clamp(2.25rem, 10.5vw, 3.5rem);
    ${estiloTitulo}
    line-height: 0.94;
    letter-spacing: -0.018em;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  .descricao {
    max-width: ${({ theme }) => theme.largura.texto};
    font-size: ${({ theme }) => theme.texto.md};
    line-height: 1.45;
    color: ${({ theme }) => theme.cor.textoSuave};
    text-wrap: pretty;
  }

  /* Computador: logo à esquerda e o texto ao lado, como num perfil (usa melhor a largura) */
  ${({ theme }) => theme.mq.desktop} {
    --tamanho-selo: 132px;
    grid-template-columns: var(--tamanho-selo) minmax(0, 1fr);
    column-gap: 28px;
    row-gap: 10px;
    padding-bottom: 4px;

    > .selo { grid-row: 1 / span 4; }
    > :not(.selo) { grid-column: 2; }
    h1 { margin-top: calc(var(--tamanho-selo) / 2 + 16px); }
  }
`;

function CabecalhoVibrante({ loja }: { loja: Loja }) {
  return (
    <header>
      <Faixa>
        <Container>
          <div className="acoes">
            <Acoes loja={loja} variante="faixa" />
          </div>
        </Container>
      </Faixa>
      <Container>
        <Identidade>
          <SeloLogo className="selo" nome={loja.nome} logoUrl={loja.logoUrl} />
          <h1>{loja.nome}</h1>
          {loja.descricao && <p className="descricao">{loja.descricao}</p>}
          <Infos loja={loja} />
          <Recebimentos loja={loja} />
        </Identidade>
      </Container>
    </header>
  );
}

/* -------------------------------- elegante -------------------------------- */

const Capa = styled.header`
  /* Fio fino na cor da marca, no alto da página */
  border-top: 4px solid ${({ theme }) => theme.cor.faixa};
  padding-top: var(--recuo-topo, env(safe-area-inset-top));

  .moldura { position: relative; }

  .acoes {
    position: absolute;
    top: 10px;
    /* Mesma margem lateral do Container */
    right: max(8px, calc(env(safe-area-inset-right) - 8px));
    display: flex;
    gap: 4px;

    ${({ theme }) => theme.mq.tablet} { right: 20px; }
  }
`;

const Centro = styled.div`
  --tamanho-selo: 88px;
  display: grid;
  justify-items: center;
  gap: 12px;
  padding: 28px 0 6px;
  text-align: center;

  ${({ theme }) => theme.mq.tablet} {
    --tamanho-selo: 104px;
    padding-top: 40px;
  }

  .selo {
    /* Sem o anel grosso do vibrante: só um contorno fino */
    box-shadow: 0 0 0 1px ${({ theme }) => theme.cor.borda}, 0 8px 24px -14px ${({ theme }) => theme.cor.sombra};
  }

  h1 {
    margin-top: 4px;
    font-size: clamp(2.1rem, 9vw, 3.25rem);
    ${estiloTitulo}
    line-height: 1.02;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  /* Fio curto na cor da marca: fecha o nome, como num cardápio impresso */
  .fio {
    width: 36px;
    height: 2px;
    border-radius: 2px;
    background: ${({ theme }) => theme.cor.marcaTexto};
  }

  .descricao {
    max-width: 52ch;
    font-size: ${({ theme }) => theme.texto.md};
    line-height: 1.5;
    color: ${({ theme }) => theme.cor.textoSuave};
    text-wrap: pretty;
  }

  .infos {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px 18px;
  }

  .recebimentos {
    justify-content: center;
    li {
      min-height: 32px;
      border-radius: ${({ theme }) => theme.raio.pequeno};
      background: transparent;
      font-weight: 550;
    }
  }
`;

function CabecalhoElegante({ loja }: { loja: Loja }) {
  return (
    <Capa>
      <Container className="moldura">
        <div className="acoes">
          <Acoes loja={loja} variante="fantasma" />
        </div>
        <Centro>
          <SeloLogo className="selo" nome={loja.nome} logoUrl={loja.logoUrl} />
          <h1>{loja.nome}</h1>
          <span className="fio" aria-hidden />
          {loja.descricao && <p className="descricao">{loja.descricao}</p>}
          <Infos loja={loja} className="infos" />
          <Recebimentos loja={loja} className="recebimentos" />
        </Centro>
      </Container>
    </Capa>
  );
}

export function Cabecalho({ loja }: { loja: Loja }) {
  return loja.estilo === 'elegante' ? <CabecalhoElegante loja={loja} /> : <CabecalhoVibrante loja={loja} />;
}
