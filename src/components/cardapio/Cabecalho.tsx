'use client';
/**
 * Topo da página: faixa na cor principal, selo do logo, nome em letra de letreiro,
 * descrição, horário, endereço e formas de receber.
 */
import { Bike, Clock, MapPin, Store } from 'lucide-react';
import styled from 'styled-components';
import { BotaoTema, IconButton, IconeInstagram } from '@/components/ui';
import type { Loja } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { Container } from './Container';
import { SeloLogo } from './SeloLogo';

const Faixa = styled.div`
  background: ${({ theme }) => theme.cor.faixa};
  color: ${({ theme }) => theme.cor.sobreFaixa};
  height: calc(clamp(116px, 32vw, 184px) + env(safe-area-inset-top));
  padding-top: env(safe-area-inset-top);

  ${({ theme }) => theme.mq.desktop} {
    height: 200px;
  }
`;

const Acoes = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 12px;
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
  ${({ theme }) => theme.mq.desktop} {
    --tamanho-selo: 132px;
  }

  h1 {
    margin-top: 10px;
    font-size: clamp(2.25rem, 10.5vw, 3.5rem);
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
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
`;

const Infos = styled.ul`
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

const Recebimentos = styled.ul`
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

export function Cabecalho({ loja }: { loja: Loja }) {
  const carrinho = loja.modoPedido === 'carrinho';
  return (
    <header>
      <Faixa>
        <Container>
          <Acoes>
            {loja.instagram && (
              <IconButton
                href={`https://instagram.com/${loja.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                rotulo={`Instagram de ${loja.nome}`}
                variante="faixa"
              >
                <IconeInstagram size={20} />
              </IconButton>
            )}
            <BotaoTema variante="faixa" />
          </Acoes>
        </Container>
      </Faixa>
      <Container>
        <Identidade>
          <SeloLogo nome={loja.nome} logoUrl={loja.logoUrl} />
          <h1>{loja.nome}</h1>
          {loja.descricao && <p className="descricao">{loja.descricao}</p>}
          {(loja.horario || loja.endereco) && (
            <Infos>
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
            </Infos>
          )}
          {carrinho && (loja.entrega.aceitaEntrega || loja.entrega.aceitaRetirada) && (
            <Recebimentos aria-label="Formas de receber">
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
            </Recebimentos>
          )}
        </Identidade>
      </Container>
    </header>
  );
}
