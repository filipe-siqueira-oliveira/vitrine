'use client';
/** Detalhe do item: foto maior, descrição, opções, quantidade, observação e "Adicionar ao pedido". */
import { useState, type CSSProperties } from 'react';
import { estiloTitulo } from '@/theme/tipografia';
import styled from 'styled-components';
import { Button, Foto, Stepper, mostrarAviso } from '@/components/ui';
import { Campo, Escolha, Sheet, TextArea } from '@/components/ui/antd';
import { escolhasIniciais, precoComEscolhas } from '@/domain/opcoes';
import type { Item } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { useCardapio } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import { Preco } from './Preco';
import { PROPORCAO_PADRAO, anotarProporcao, limitarProporcao, proporcaoConhecida } from './proporcaoFoto';

/**
 * A foto aparece INTEIRA, no formato dela (em pé fica mais alta), até um limite de altura.
 * Se passar do limite, as laterais mostram a própria foto desfocada em vez de faixas vazias.
 */
const Imagem = styled.div`
  position: relative;
  overflow: hidden;
  /* largura fixa: se a altura bater no limite, a foto centraliza e as laterais ficam desfocadas */
  width: 100%;
  aspect-ratio: var(--proporcao, ${PROPORCAO_PADRAO});
  max-height: 62dvh;
  background: ${({ theme }) => theme.cor.superficieAfundada};
  ${({ theme }) => theme.mq.tablet} { max-height: min(56vh, 520px); }

  img { object-fit: contain; }
  img.fundo { object-fit: cover; filter: blur(24px) saturate(1.1); transform: scale(1.15); opacity: 0.55; }
  &[data-esgotado='true'] img { filter: grayscale(1); opacity: 0.6; }
  &[data-esgotado='true'] img.fundo { filter: blur(24px) grayscale(1); opacity: 0.3; }
`;

const Corpo = styled.div<{ $semFoto: boolean }>`
  display: grid;
  gap: 14px;
  padding: ${({ $semFoto }) => ($semFoto ? '68px' : '20px')} 20px 24px;

  h2 {
    font-size: ${({ theme }) => theme.texto.xxl};
    ${estiloTitulo}
    line-height: 1;
    letter-spacing: -0.015em;
    text-wrap: balance;
  }

  .descricao {
    color: ${({ theme }) => theme.cor.textoSuave};
    line-height: 1.55;
    white-space: pre-line;
  }

  .quantidade {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-top: 1px solid ${({ theme }) => theme.cor.borda};
    border-bottom: 1px solid ${({ theme }) => theme.cor.borda};
    font-weight: 650;
  }

  .esgotado {
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.textoSuave};
    font-weight: 600;
  }
`;

const BotaoAdicionar = styled(Button)`
  justify-content: space-between;
  > span:last-child { font-variant-numeric: tabular-nums; }
`;

function JanelaItem({ item, aberto, aoFechar }: { item: Item; aberto: boolean; aoFechar: () => void }) {
  const { store } = useCardapio();
  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');
  const [escolhas, setEscolhas] = useState(() => escolhasIniciais(item.opcoes));
  const [proporcao, setProporcao] = useState(() => (item.fotoUrl && proporcaoConhecida(item.fotoUrl)) || PROPORCAO_PADRAO);
  const unitario = precoComEscolhas(item, escolhas);
  const total = unitario === null ? null : unitario * quantidade;

  const escolher = (grupo: number, nome: string) => setEscolhas((atual) => atual.map((e, i) => (i === grupo ? nome : e)));

  const adicionar = () => {
    store.getState().adicionar(item.id, quantidade, observacao, escolhas);
    mostrarAviso(`${quantidade > 1 ? `${quantidade}× ` : ''}${item.nome} adicionado ao pedido`);
    aoFechar();
  };

  const rodape = item.disponivel ? (
    <BotaoAdicionar
      bloco
      tamanho="lg"
      onClick={adicionar}
      iconeFim={<span>{total === null ? 'a combinar' : formatarPreco(total)}</span>}
    >
      Adicionar ao pedido
    </BotaoAdicionar>
  ) : (
    <Button bloco tamanho="lg" variante="secundario" onClick={aoFechar}>
      Voltar ao cardápio
    </Button>
  );

  return (
    <Sheet aberto={aberto} aoFechar={aoFechar} rotulo={item.nome} rodape={rodape}>
      {item.fotoUrl && (
        <Imagem
          data-esgotado={!item.disponivel || undefined}
          style={{ '--proporcao': limitarProporcao(proporcao) } as CSSProperties}
        >
          <Foto className="fundo" src={item.fotoUrl} alt="" aria-hidden fill sizes="(min-width: 768px) 520px, 100vw" />
          <Foto
            src={item.fotoUrl}
            alt={item.nome}
            fill
            sizes="(min-width: 768px) 520px, 100vw"
            onLoad={(e) => {
              const medida = item.fotoUrl && anotarProporcao(item.fotoUrl, e);
              if (medida) setProporcao(medida);
            }}
          />
        </Imagem>
      )}
      <Corpo $semFoto={!item.fotoUrl}>
        <h2>{item.nome}</h2>
        <Preco valor={item.preco} anterior={item.precoAnterior} promocao={item.emPromocao} aPartirDe={item.aPartirDe} tamanho="lg" />
        {item.descricao && <p className="descricao">{item.descricao}</p>}
        {item.disponivel ? (
          <>
            {item.opcoes.map((grupo, i) => {
              // Se alguma escolha do grupo custa a mais, TODAS mostram o valor (inclusive "+ R$ 0,00"),
              // para ficar claro que é uma OU outra, e não um adicional.
              const mostraValor = item.preco !== null && grupo.escolhas.some((e) => e.acrescimo > 0);
              return (
                <Escolha
                  key={grupo.titulo}
                  nome={`opcao-${i}`}
                  rotulo={grupo.titulo}
                  opcoes={grupo.escolhas.map((e) => ({
                    valor: e.nome,
                    titulo: e.nome,
                    descricao: mostraValor ? `+ ${formatarPreco(e.acrescimo)}` : undefined,
                  }))}
                  valor={escolhas[i] ?? null}
                  aoMudar={(nome) => escolher(i, nome)}
                />
              );
            })}
            <div className="quantidade">
              <span>Quantidade</span>
              <Stepper valor={quantidade} aoMudar={setQuantidade} />
            </div>
            <Campo rotulo="Alguma observação?" htmlFor="observacao-item" opcional>
              <TextArea
                id="observacao-item"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex.: um detalhe ou pedido especial"
                maxLength={140}
                autoSize={{ minRows: 1, maxRows: 4 }}
              />
            </Campo>
          </>
        ) : (
          <p className="esgotado">Esgotado no momento. Que tal escolher outra opção?</p>
        )}
      </Corpo>
    </Sheet>
  );
}

export function DetalheItem() {
  const { itensPorId } = useCardapio();
  const itemAberto = useInterface((e) => e.itemAberto);
  const fecharItem = useInterface((e) => e.fecharItem);
  const item = itemAberto ? itensPorId.get(itemAberto) : undefined;

  // Mantém o último item na tela durante a animação de fechar, e reinicia
  // quantidade/observação a cada nova abertura.
  const [ultimo, setUltimo] = useState<Item | undefined>(undefined);
  const [sessao, setSessao] = useState(0);
  const [abertoAntes, setAbertoAntes] = useState(false);
  if (!!item !== abertoAntes || (item && item !== ultimo)) {
    setAbertoAntes(!!item);
    if (item) {
      setUltimo(item);
      setSessao((s) => s + 1);
    }
  }
  const exibido = item ?? ultimo;
  if (!exibido) return null;

  return <JanelaItem key={`${exibido.id}-${sessao}`} item={exibido} aberto={!!item} aoFechar={fecharItem} />;
}
