'use client';
/** Detalhe do item: foto maior, descrição, opções, quantidade, observação e "Adicionar ao pedido". */
import { Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { estiloTitulo } from '@/theme/tipografia';
import styled from 'styled-components';
import { Button, Foto, Stepper, mostrarAviso } from '@/components/ui';
import { Campo, Escolha, Sheet, TextArea, VerFoto } from '@/components/ui/antd';
import { escolhasIniciais, precoComEscolhas } from '@/domain/opcoes';
import type { Item } from '@/domain/tipos';
import { formatarPreco } from '@/lib/formatar';
import { useCardapio } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import { Preco } from './Preco';

/** Foto deitada (4:3), como sempre. Tocar nela abre a foto INTEIRA em tela cheia (`VerFoto`). */
const Imagem = styled.button`
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  padding: 0;
  border: 0;
  background: ${({ theme }) => theme.cor.superficieAfundada};
  cursor: zoom-in;
  &:focus-visible { outline-offset: -4px; }
  img { object-fit: cover; }
  &[data-esgotado='true'] img { filter: grayscale(1); opacity: 0.6; }

  /* Ícone que avisa que dá para ampliar */
  .ampliar {
    position: absolute;
    right: 12px;
    bottom: 12px;
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 999px;
    background: rgb(0 0 0 / 0.5);
    color: #fff;
    pointer-events: none;
  }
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
  const { store, cardapio } = useCardapio();
  const { textos } = cardapio.loja;
  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');
  const [escolhas, setEscolhas] = useState(() => escolhasIniciais(item.opcoes));
  const [verFoto, setVerFoto] = useState(false);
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
        <>
          <Imagem
            type="button"
            data-esgotado={!item.disponivel || undefined}
            onClick={() => setVerFoto(true)}
            aria-label={`Ver foto inteira: ${item.nome}`}
          >
            <Foto src={item.fotoUrl} alt="" fill sizes="(min-width: 768px) 520px, 100vw" />
            <span className="ampliar" aria-hidden>
              <Maximize2 size={18} />
            </span>
          </Imagem>
          <VerFoto src={item.fotoUrl} alt={item.nome} aberto={verFoto} aoMudar={setVerFoto} />
        </>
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
            <Campo rotulo={textos.obsItemPergunta} htmlFor="observacao-item" opcional>
              <TextArea
                id="observacao-item"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder={textos.obsItemExemplo || undefined}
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
