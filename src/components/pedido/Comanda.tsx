'use client';
/**
 * O pedido em formato de COMANDA de papel: quantidade, item e valor alinhados com
 * pontilhado, observações e totais. É exatamente o que vai para o WhatsApp.
 */
import styled, { css } from 'styled-components';
import { Stepper } from '@/components/ui';
import { descreverEscolhas } from '@/domain/opcoes';
import type { ResumoPedido } from '@/domain/pedido';
import { formatarPreco } from '@/lib/formatar';
import { useEstilo } from '@/state/pedido/ContextoPedido';

const Papel = styled.div<{ $elegante: boolean }>`
  --zigue: 8px;
  position: relative;
  padding: 18px 16px calc(18px + var(--zigue));
  background: ${({ theme }) => theme.cor.superficieAfundada};
  border-radius: ${({ theme }) => theme.raio.medio} ${({ theme }) => theme.raio.medio} 0 0;
  /* Borda serrilhada embaixo, como papel de comanda destacado */
  mask:
    linear-gradient(#000 0 0) top / 100% calc(100% - var(--zigue)) no-repeat,
    conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom / calc(2 * var(--zigue)) var(--zigue) repeat-x;

  /* Elegante: um cartão limpo, sem o papel serrilhado e sem tracejados */
  ${({ $elegante, theme }) =>
    $elegante &&
    css`
      padding-bottom: 18px;
      border-radius: ${theme.raio.medio};
      mask: none;
      /* && aumenta a prioridade: as listas abaixo são definidas depois e venceriam */
      && .qtd { color: ${theme.cor.texto}; font-weight: 650; }
      && .pontilhado { border-bottom-width: 1px; }
      && .totais { border-top-style: solid; border-top-width: 1px; }
    `}
`;

const Linhas = styled.ul`
  display: grid;
  gap: 16px;

  li { display: grid; gap: 6px; }

  .topo {
    display: flex;
    align-items: baseline;
    gap: 8px;
    font-variant-numeric: tabular-nums;
  }
  .qtd { font-weight: 800; color: ${({ theme }) => theme.cor.destaqueTexto}; min-width: 2.2ch; }
  .nome { font-weight: 650; overflow-wrap: anywhere; }
  .pontilhado {
    flex: 1;
    min-width: 12px;
    border-bottom: 2px dotted ${({ theme }) => theme.cor.bordaForte};
    transform: translateY(-4px);
  }
  .valor { font-weight: 650; white-space: nowrap; }
  .a-combinar { font-weight: 500; color: ${({ theme }) => theme.cor.textoSuave}; }
  .escolhas {
    padding-left: calc(2.2ch + 8px);
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
  }
  .obs {
    padding-left: calc(2.2ch + 8px);
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    font-style: italic;
  }
  .controles { padding-left: calc(2.2ch + 8px); }
`;

const Totais = styled.div`
  display: grid;
  gap: 4px;
  margin-top: 18px;
  padding-top: 14px;
  border-top: 2px dashed ${({ theme }) => theme.cor.bordaForte};
  font-variant-numeric: tabular-nums;

  dl { display: grid; gap: 4px; margin: 0; }
  dl > div { display: flex; justify-content: space-between; gap: 12px; }
  dt, dd { margin: 0; }
  dt { color: ${({ theme }) => theme.cor.textoSuave}; }
  .total {
    margin-top: 4px;
    align-items: baseline;
    dt { color: ${({ theme }) => theme.cor.texto}; font-weight: 700; }
    dd { font-size: ${({ theme }) => theme.texto.xl}; font-weight: 800; letter-spacing: -0.01em; }
  }
  .aviso {
    margin-top: 6px;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
  }
`;

interface ComandaProps {
  resumo: ResumoPedido;
  /** Com controles de quantidade (editável) ou só leitura */
  editavel?: boolean;
  aoMudarQuantidade?: (chave: string, quantidade: number) => void;
  aoRemover?: (chave: string) => void;
}

export function Comanda({ resumo, editavel = false, aoMudarQuantidade, aoRemover }: ComandaProps) {
  const elegante = useEstilo() === 'elegante';
  const semPreco = resumo.subtotal === 0 && resumo.temACombinar && typeof resumo.taxaEntrega !== 'number';
  return (
    <Papel $elegante={elegante}>
      <Linhas>
        {resumo.linhas.map((l) => (
          <li key={l.chave}>
            <div className="topo">
              <span className="qtd">{l.quantidade}×</span>
              <span className="nome">{l.item.nome}</span>
              <span className="pontilhado" aria-hidden />
              {l.total === null ? (
                <span className="valor a-combinar">a combinar</span>
              ) : (
                <span className="valor">{formatarPreco(l.total)}</span>
              )}
            </div>
            {l.item.opcoes.length > 0 && <p className="escolhas">{descreverEscolhas(l.item.opcoes, l.escolhas)}</p>}
            {l.observacao && <p className="obs">“{l.observacao}”</p>}
            {editavel && aoMudarQuantidade && (
              <div className="controles">
                <Stepper
                  tamanho="sm"
                  valor={l.quantidade}
                  aoMudar={(q) => aoMudarQuantidade(l.chave, q)}
                  aoRemover={aoRemover ? () => aoRemover(l.chave) : undefined}
                  rotulo={`Quantidade de ${l.item.nome}`}
                />
              </div>
            )}
          </li>
        ))}
      </Linhas>

      <Totais className="totais">
        <dl>
        {resumo.taxaEntrega !== null && (
          <>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatarPreco(resumo.subtotal)}</dd>
            </div>
            <div>
              <dt>Taxa de entrega</dt>
              <dd>
                {resumo.taxaEntrega === 'a_combinar'
                  ? 'a combinar'
                  : resumo.taxaEntrega === 0
                    ? 'grátis'
                    : formatarPreco(resumo.taxaEntrega)}
              </dd>
            </div>
          </>
        )}
        <div className="total">
          <dt>Total</dt>
          <dd>{semPreco ? 'A combinar' : formatarPreco(resumo.total)}</dd>
        </div>
        </dl>
        {resumo.temACombinar && !semPreco && (
          <p className="aviso">Há itens com valor a combinar com a loja pelo WhatsApp.</p>
        )}
      </Totais>
    </Papel>
  );
}
