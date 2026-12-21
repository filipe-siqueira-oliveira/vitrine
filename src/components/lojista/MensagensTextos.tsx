'use client';
/**
 * Aba "Mensagens e textos": o lojista escreve o que vai para o WhatsApp e os textos dos
 * campos que o cliente preenche, vendo ao lado como fica. Vale para os clientes ao salvar.
 *
 * Na tela as informações automáticas aparecem com nomes claros ({nome da loja}); ao gravar
 * viram os nomes curtos do banco ({loja}).
 */
import { RotateCcw } from 'lucide-react';
import { useMemo, useRef, useState, useTransition, type SyntheticEvent } from 'react';
import styled from 'styled-components';
import { salvarMensagensETextos } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, TextArea } from '@/components/ui/antd';
import { esquemaItem, esquemaLoja } from '@/data/esquemas/cardapio';
import { MAX_MENSAGEM } from '@/data/esquemas/lojista';
import type { ItemEditavel, LojaEditavel } from '@/data/repositorios/lojista';
import { escolhasIniciais } from '@/domain/opcoes';
import { calcularPedido, type DadosCliente, type LinhaPedido } from '@/domain/pedido';
import { ehPergunta, CHAVES_TEXTO, textosDaLoja, type ChaveTexto, type TextosLoja } from '@/domain/textos';
import type { Item, Loja } from '@/domain/tipos';
import { mensagemContato, mensagemItem, mensagemPedido } from '@/lib/whatsapp/mensagens';
import { MENSAGENS_PADRAO } from '@/lib/whatsapp/mensagens-padrao';
import { modeloParaBanco, modeloParaTela, VARIAVEIS, type Variavel } from '@/lib/whatsapp/variaveis';
import { LinkPainel, useAvisarSeSair } from './AlteracoesPendentes';
import { BalaoWhatsApp } from './BalaoWhatsApp';
import { BotaoPadrao, TextosDosCampos } from './TextosDosCampos';

type ChaveMensagem = keyof typeof MENSAGENS_PADRAO;
type Mensagens = Record<ChaveMensagem, string>;

const COLUNA = { item: 'msg_item', pedidoInicio: 'msg_pedido_inicio', pedidoFim: 'msg_pedido_fim', contato: 'msg_contato' } as const;
const CHAVES_MENSAGEM = Object.keys(COLUNA) as ChaveMensagem[];
const padraoNaTela = (c: ChaveMensagem) => modeloParaTela(MENSAGENS_PADRAO[c]);

const Secao = styled.section`
  display: grid;
  gap: 16px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  & + & { margin-top: 14px; }
  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -8px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .sub strong { color: ${({ theme }) => theme.cor.texto}; }
  .fora-de-uso {
    padding: 10px 14px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    font-size: ${({ theme }) => theme.texto.sm};
  }
`;

const Introducao = styled.div`
  display: grid;
  gap: 6px;
  margin-bottom: 14px;
  padding: 14px 16px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.destaqueSuave};
  font-size: ${({ theme }) => theme.texto.sm};
  strong { font-size: ${({ theme }) => theme.texto.base}; }
`;

/** Editor à esquerda, prévia à direita (no celular, a prévia vem embaixo). */
const LadoALado = styled.div`
  display: grid;
  gap: 18px;

  .editores { display: grid; gap: 18px; align-content: start; min-width: 0; }

  ${({ theme }) => theme.mq.tablet} {
    grid-template-columns: minmax(0, 1fr) minmax(0, 300px);
    align-items: start;
    .previa { position: sticky; top: 16px; }
  }
`;

const CaixaMensagem = styled.div`
  display: grid;
  gap: 8px;

  .inserir { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: ${({ theme }) => theme.texto.sm}; }
  .inserir > span { color: ${({ theme }) => theme.cor.textoSuave}; }
  .inserir button {
    min-height: 32px;
    padding: 0 12px;
    border: 0;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    color: ${({ theme }) => theme.cor.texto};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
    cursor: pointer;
  }
`;

/** Barra de salvar presa no rodapé da tela, para não precisar rolar até o fim. */
const BarraSalvar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: grid;
  gap: 8px;
  margin: 14px -4px 0;
  padding: 12px 4px calc(12px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, ${({ theme }) => theme.cor.fundo} 70%, transparent);

  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; font-size: ${({ theme }) => theme.texto.sm}; }
`;

interface EditorProps {
  id: string;
  rotulo: string;
  dica: string;
  valor: string;
  padrao: string;
  variaveis: Variavel[];
  aoMudar: (v: string) => void;
}

function EditorMensagem({ id, rotulo, dica, valor, padrao, variaveis, aoMudar }: EditorProps) {
  // Onde o cursor estava no texto, para os botões colocarem a informação ali.
  const cursor = useRef<number | null>(null);
  const guardar = (e: SyntheticEvent<HTMLTextAreaElement>) => {
    cursor.current = e.currentTarget.selectionStart;
  };

  const inserir = (v: Variavel) => {
    const marca = `{${VARIAVEIS[v]}}`;
    const pos = Math.min(cursor.current ?? valor.length, valor.length);
    const antes = valor.slice(0, pos);
    const espaco = antes && !/\s$/.test(antes) ? ' ' : '';
    cursor.current = pos + espaco.length + marca.length;
    aoMudar(`${antes}${espaco}${marca}${valor.slice(pos)}`.slice(0, MAX_MENSAGEM));
  };

  return (
    <CaixaMensagem>
      <Campo rotulo={rotulo} htmlFor={id} dica={dica}>
        <TextArea
          id={id}
          value={valor}
          maxLength={MAX_MENSAGEM}
          autoSize={{ minRows: 2, maxRows: 8 }}
          onChange={(e) => {
            cursor.current = e.target.selectionStart;
            aoMudar(e.target.value);
          }}
          onSelect={guardar}
        />
      </Campo>
      <div className="inserir" role="group" aria-label={`Colocar informação em “${rotulo}”`}>
        <span>Colocar:</span>
        {variaveis.map((v) => (
          <button key={v} type="button" onClick={() => inserir(v)}>
            + {VARIAVEIS[v]}
          </button>
        ))}
      </div>
      {valor !== padrao && (
        <BotaoPadrao type="button" onClick={() => aoMudar(padrao)}>
          <RotateCcw size={14} aria-hidden /> Voltar ao texto padrão
        </BotaoPadrao>
      )}
    </CaixaMensagem>
  );
}

/** Para a prévia de uma loja ainda sem itens. */
const ITEM_EXEMPLO: Item = {
  id: 'exemplo',
  nome: 'Item de exemplo',
  descricao: null,
  categoria: null,
  fotoUrl: null,
  disponivel: true,
  emPromocao: false,
  preco: 20,
  precoAnterior: null,
  ordem: 1,
  opcoes: [],
  aPartirDe: false,
};

/** Um pedido de exemplo com os itens da própria loja, para a prévia da mensagem. */
function useExemploPedido(loja: LojaEditavel, itens: ItemEditavel[]) {
  return useMemo(() => {
    const lida = esquemaLoja.safeParse(loja);
    if (!lida.success) return null;
    const base: Loja = lida.data;
    const validos = itens
      .filter((i) => i.visivel && i.disponivel)
      .map((i) => esquemaItem(loja.slug).safeParse(i))
      .flatMap((r) => (r.success ? [r.data] : []));
    const exemplo: Item[] = validos.length
      ? validos.slice(0, 2)
      : [ITEM_EXEMPLO];
    const linhas: LinhaPedido[] = exemplo.map((item, i) => ({
      chave: item.id,
      itemId: item.id,
      escolhas: escolhasIniciais(item.opcoes),
      quantidade: i === 0 ? 1 : 2,
      observacao: '',
    }));
    const cliente: DadosCliente = {
      nome: 'Maria',
      recebimento: base.entrega.aceitaEntrega ? 'entrega' : base.entrega.aceitaRetirada ? 'retirada' : null,
      endereco: 'Rua das Flores, 120, Centro',
      pagamento: base.pagamento.pix ? 'pix' : base.pagamento.dinheiro ? 'dinheiro' : base.pagamento.cartao ? 'cartao' : null,
      trocoPara: null,
      data: null,
      observacoes: '',
    };
    const resumo = calcularPedido(linhas, new Map(exemplo.map((i) => [i.id, i])), base, cliente.recebimento);
    return { base, item: exemplo[0], resumo, cliente };
  }, [loja, itens]);
}

interface Props {
  loja: LojaEditavel;
  itens: ItemEditavel[];
}

export function MensagensTextos({ loja, itens }: Props) {
  const salvas = useMemo(() => {
    const m = {} as Mensagens;
    for (const c of CHAVES_MENSAGEM) m[c] = modeloParaTela(loja[COLUNA[c]] ?? MENSAGENS_PADRAO[c]);
    return { mensagens: m, textos: textosDaLoja(loja.textos) };
  }, [loja]);

  const [mensagens, setMensagens] = useState<Mensagens>(salvas.mensagens);
  const [textos, setTextos] = useState<TextosLoja>(salvas.textos);
  const [mostrarErros, setMostrarErros] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  const exemplo = useExemploPedido(loja, itens);
  const carrinho = loja.modo_pedido === 'carrinho';

  const mudar = (c: ChaveMensagem) => (v: string) => setMensagens((m) => ({ ...m, [c]: v }));
  const mudou =
    CHAVES_MENSAGEM.some((c) => modeloParaBanco(mensagens[c]).trim() !== modeloParaBanco(salvas.mensagens[c])) ||
    CHAVES_TEXTO.some((c) => textos[c].trim() !== salvas.textos[c]);
  useAvisarSeSair(mudou);

  const perguntasVazias = useMemo(
    () => new Set(CHAVES_TEXTO.filter((c) => ehPergunta(c) && !textos[c].trim())) as ReadonlySet<ChaveTexto>,
    [textos],
  );

  // A prévia usa o que está escrito agora, antes de salvar.
  const previa = useMemo(() => {
    if (!exemplo) return null;
    const l: Loja = {
      ...exemplo.base,
      mensagens: {
        item: modeloParaBanco(mensagens.item),
        pedidoInicio: modeloParaBanco(mensagens.pedidoInicio),
        pedidoFim: modeloParaBanco(mensagens.pedidoFim),
        contato: modeloParaBanco(mensagens.contato),
      },
    };
    return {
      pedido: mensagemPedido(l, exemplo.resumo, exemplo.cliente),
      contato: mensagemContato(l),
      item: mensagemItem(l, exemplo.item),
    };
  }, [exemplo, mensagens]);

  const salvar = () => {
    if (perguntasVazias.size) {
      setMostrarErros(true);
      return setErro('Tem pergunta vazia nos textos do formulário. Escreva a pergunta ou toque em “Voltar aos textos padrão”.');
    }
    setErro(null);
    iniciar(async () => {
      const r = await salvarMensagensETextos(loja.slug, { mensagens, textos });
      if (!r.ok) return setErro(r.erro);
      setMostrarErros(false);
      mostrarAviso('Salvo! Já vale para os próximos pedidos.');
    });
  };

  const linkAparencia = <LinkPainel href={`/minha-loja/${loja.slug}/aparencia`}>Aparência</LinkPainel>;
  const foraDeUso = (jeito: string) => (
    <p className="fora-de-uso">
      Hoje esta mensagem <strong>não é usada</strong>: seu cardápio está no jeito “{jeito}”. Ela passa a valer se você mudar em{' '}
      {linkAparencia}.
    </p>
  );

  const secaoPedido = (
    <Secao aria-labelledby="sec-msg-pedido" key="pedido">
      <h2 id="sec-msg-pedido">Mensagem do pedido</h2>
      <p className="sub">
        Quando o cliente toca em <strong>“Enviar pedido”</strong>, o WhatsApp dele abre com esta mensagem pronta para você. O meio
        (itens, total, entrega e pagamento) o site monta sozinho; você escolhe o começo e o fim.
      </p>
      {!carrinho && foraDeUso('Direto no WhatsApp')}
      <LadoALado>
        <div className="editores">
          <EditorMensagem
            id="msg-pedido-inicio"
            rotulo="Começo da mensagem"
            dica="A primeira linha, antes da lista de itens. Pode apagar tudo: aí a mensagem começa direto nos itens."
            valor={mensagens.pedidoInicio}
            padrao={padraoNaTela('pedidoInicio')}
            variaveis={['loja', 'cliente']}
            aoMudar={mudar('pedidoInicio')}
          />
          <EditorMensagem
            id="msg-pedido-fim"
            rotulo="Fim da mensagem"
            dica="A última linha, depois dos dados do cliente. Pode apagar tudo: aí não vai nada no fim."
            valor={mensagens.pedidoFim}
            padrao={padraoNaTela('pedidoFim')}
            variaveis={['loja', 'cliente']}
            aoMudar={mudar('pedidoFim')}
          />
        </div>
        <div className="previa">
          <BalaoWhatsApp texto={previa?.pedido ?? ''} legenda="Exemplo de pedido, como chega no seu WhatsApp:" />
        </div>
      </LadoALado>
    </Secao>
  );

  const secaoItem = (
    <Secao aria-labelledby="sec-msg-item" key="item">
      <h2 id="sec-msg-item">Mensagem do item</h2>
      <p className="sub">
        No jeito <strong>“Direto no WhatsApp”</strong>, cada item tem um botão que abre o WhatsApp do cliente com esta mensagem.
      </p>
      {carrinho && foraDeUso('Carrinho')}
      <LadoALado>
        <div className="editores">
          <EditorMensagem
            id="msg-item"
            rotulo="Mensagem"
            dica="Trechos entre [ ] só aparecem quando a informação existe. Ex.: [ - {preço}] some nos itens sem preço."
            valor={mensagens.item}
            padrao={padraoNaTela('item')}
            variaveis={['loja', 'item', 'preco', 'categoria']}
            aoMudar={mudar('item')}
          />
        </div>
        <div className="previa">
          <BalaoWhatsApp texto={previa?.item ?? ''} legenda={`Exemplo com “${exemplo?.item.nome ?? 'um item'}”:`} />
        </div>
      </LadoALado>
    </Secao>
  );

  return (
    <>
      <Introducao>
        <strong>Você escreve, o cliente manda.</strong>
        <span>
          Aqui você muda as mensagens que chegam no seu WhatsApp e as perguntas que o cliente responde. Junto de cada uma aparece
          como fica. Os botões “+ nome da loja”, “+ nome do cliente” e outros colocam essa informação sozinha na mensagem: no
          WhatsApp, {'{nome da loja}'} vira “{loja.nome}”.
        </span>
      </Introducao>

      {carrinho ? secaoPedido : secaoItem}

      <Secao aria-labelledby="sec-msg-contato">
        <h2 id="sec-msg-contato">Mensagem do botão de dúvida</h2>
        <p className="sub">
          O cardápio tem um botão de WhatsApp para o cliente <strong>tirar dúvidas</strong>. Esta é a mensagem que já vem escrita.
        </p>
        <LadoALado>
          <div className="editores">
            <EditorMensagem
              id="msg-contato"
              rotulo="Mensagem"
              dica="Pode apagar tudo: aí o WhatsApp abre com a conversa em branco."
              valor={mensagens.contato}
              padrao={padraoNaTela('contato')}
              variaveis={['loja']}
              aoMudar={mudar('contato')}
            />
          </div>
          <div className="previa">
            <BalaoWhatsApp texto={previa?.contato ?? ''} />
          </div>
        </LadoALado>
      </Secao>

      <Secao aria-labelledby="sec-textos">
        <h2 id="sec-textos">Perguntas do pedido</h2>
        <p className="sub">
          O que o cliente responde ao finalizar o pedido. Toque num campo para mudar a <strong>pergunta</strong>, o{' '}
          <strong>texto de exemplo</strong> (aquele cinza, dentro do campo) e a <strong>explicação</strong> embaixo dele.
        </p>
        {!carrinho && (
          <p className="fora-de-uso">
            Hoje estas perguntas <strong>não aparecem</strong>: no jeito “Direto no WhatsApp” não tem formulário de pedido. Elas
            passam a valer se você mudar para “Carrinho” em {linkAparencia}.
          </p>
        )}
        <TextosDosCampos
          loja={loja}
          textos={textos}
          aoMudar={(parcial) => setTextos((t) => ({ ...t, ...parcial }))}
          erros={mostrarErros ? perguntasVazias : new Set()}
        />
      </Secao>

      {carrinho ? secaoItem : secaoPedido}

      <BarraSalvar>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <Button bloco tamanho="lg" onClick={salvar} carregando={salvando} disabled={!mudou}>
          {mudou ? 'Salvar mensagens e textos' : 'Tudo salvo'}
        </Button>
      </BarraSalvar>
    </>
  );
}
