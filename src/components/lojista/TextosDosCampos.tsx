'use client';
/**
 * Textos dos campos que o cliente preenche (pergunta, texto de exemplo e explicação),
 * um cartão por campo, com a prévia do campo do jeito que o cliente vê.
 */
import { Banknote, Bike, ChevronDown, CreditCard, QrCode, RotateCcw, Store } from 'lucide-react';
import styled from 'styled-components';
import { Campo, DataInput, Escolha, Input, TextArea } from '@/components/ui/antd';
import type { LojaEditavel } from '@/data/repositorios/lojista';
import { MAX_TEXTO, TEXTOS_PADRAO, type ChaveTexto, type TextosLoja } from '@/domain/textos';

type Tipo = 'linha' | 'caixa' | 'dinheiro' | 'data' | 'receber' | 'pagar';

interface GrupoTexto {
  id: string;
  titulo: string;
  tipo: Tipo;
  pergunta: ChaveTexto;
  exemplo?: ChaveTexto;
  ajuda?: ChaveTexto;
  /** Quando o campo aparece para o cliente, e se aparece hoje nesta loja */
  quando: (l: LojaEditavel) => { texto: string; hoje: boolean };
}

const temPagamento = (l: LojaEditavel) => l.aceita_pix || l.aceita_dinheiro || l.aceita_cartao;

export const GRUPOS_TEXTO: GrupoTexto[] = [
  { id: 'nome', titulo: 'Nome do cliente', tipo: 'linha', pergunta: 'nomePergunta', exemplo: 'nomeExemplo', quando: () => ({ texto: 'Sempre aparece.', hoje: true }) },
  {
    id: 'receber',
    titulo: 'Entrega ou retirada',
    tipo: 'receber',
    pergunta: 'receberPergunta',
    quando: (l) => ({ texto: 'Aparece quando você faz entrega e também deixa retirar na loja.', hoje: l.aceita_entrega && l.aceita_retirada }),
  },
  {
    id: 'endereco',
    titulo: 'Endereço de entrega',
    tipo: 'caixa',
    pergunta: 'enderecoPergunta',
    exemplo: 'enderecoExemplo',
    ajuda: 'enderecoAjuda',
    quando: (l) => ({ texto: 'Aparece quando o cliente escolhe entrega.', hoje: l.aceita_entrega }),
  },
  {
    id: 'pagar',
    titulo: 'Forma de pagamento',
    tipo: 'pagar',
    pergunta: 'pagarPergunta',
    quando: (l) => ({ texto: 'Aparece quando você aceita alguma forma de pagamento.', hoje: temPagamento(l) }),
  },
  {
    id: 'troco',
    titulo: 'Troco',
    tipo: 'dinheiro',
    pergunta: 'trocoPergunta',
    exemplo: 'trocoExemplo',
    ajuda: 'trocoAjuda',
    quando: (l) => ({ texto: 'Aparece quando o cliente escolhe pagar em dinheiro.', hoje: l.aceita_dinheiro }),
  },
  {
    id: 'data',
    titulo: 'Data desejada',
    tipo: 'data',
    pergunta: 'dataPergunta',
    ajuda: 'dataAjuda',
    quando: (l) => ({ texto: 'Aparece se “Perguntar a data desejada” estiver ligado em Dados da loja.', hoje: l.pede_data }),
  },
  {
    id: 'observacoes',
    titulo: 'Observações do pedido',
    tipo: 'caixa',
    pergunta: 'observacoesPergunta',
    exemplo: 'observacoesExemplo',
    quando: () => ({ texto: 'Sempre aparece, no fim do formulário.', hoje: true }),
  },
  {
    id: 'obs-item',
    titulo: 'Observação do item',
    tipo: 'caixa',
    pergunta: 'obsItemPergunta',
    exemplo: 'obsItemExemplo',
    quando: () => ({ texto: 'Aparece na janela do item, quando o cliente toca nele para pedir.', hoje: true }),
  },
];

const chavesDo = (g: GrupoTexto) => [g.pergunta, g.exemplo, g.ajuda].filter((c): c is ChaveTexto => !!c);

const Lista = styled.div`
  display: grid;
  gap: 10px;
`;

const Cartao = styled.details`
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  summary {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 16px;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker { display: none; }
  summary .textos { flex: 1; min-width: 0; display: grid; gap: 2px; }
  summary strong { font-size: ${({ theme }) => theme.texto.base}; }
  summary .atual { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; overflow-wrap: anywhere; }
  summary .seta { flex-shrink: 0; color: ${({ theme }) => theme.cor.textoSuave}; transition: transform ${({ theme }) => theme.duracao.rapida}; }
  &[open] summary .seta { transform: rotate(180deg); }
  &[open] summary { border-bottom: 1px solid ${({ theme }) => theme.cor.borda}; }

  .corpo {
    display: grid;
    gap: 20px;
    padding: 16px;

    ${({ theme }) => theme.mq.tablet} {
      grid-template-columns: minmax(0, 1fr) minmax(0, 260px);
      align-items: start;
    }
  }
  .editar { display: grid; gap: 14px; }
  .quando { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .quando strong { color: ${({ theme }) => theme.cor.texto}; }

  .previa {
    display: grid;
    gap: 8px;
    min-width: 0;
  }
  .previa > span { font-size: ${({ theme }) => theme.texto.sm}; font-weight: 650; }
  .previa .tela {
    padding: 16px 14px;
    border-radius: ${({ theme }) => theme.raio.grande};
    background: ${({ theme }) => theme.cor.fundo};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  }
`;

export const BotaoPadrao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  justify-self: start;
  padding: 4px 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.cor.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
`;

const Etiqueta = styled.span<{ $hoje: boolean }>`
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  font-size: ${({ theme }) => theme.texto.xs};
  font-weight: 650;
  background: ${({ theme, $hoje }) => ($hoje ? `color-mix(in srgb, ${theme.cor.sucesso} 14%, transparent)` : theme.cor.superficieAfundada)};
  color: ${({ theme, $hoje }) => ($hoje ? theme.cor.texto : theme.cor.textoSuave)};
`;

/** O campo desenhado como o cliente vê (sem dar para mexer: é só a prévia). */
function PreviaCampo({ grupo, textos }: { grupo: GrupoTexto; textos: TextosLoja }) {
  const pergunta = textos[grupo.pergunta] || TEXTOS_PADRAO[grupo.pergunta];
  const exemplo = grupo.exemplo ? textos[grupo.exemplo] || undefined : undefined;
  const ajuda = grupo.ajuda ? textos[grupo.ajuda] || undefined : undefined;
  const nome = `previa-${grupo.id}`;

  if (grupo.tipo === 'receber') {
    return (
      <Escolha
        nome={nome}
        rotulo={pergunta}
        valor={null}
        aoMudar={() => {}}
        opcoes={[
          { valor: 'entrega', titulo: 'Entrega', icone: <Bike size={18} /> },
          { valor: 'retirada', titulo: 'Retirada', descricao: 'Buscar na loja', icone: <Store size={18} /> },
        ]}
      />
    );
  }
  if (grupo.tipo === 'pagar') {
    return (
      <Escolha
        nome={nome}
        rotulo={pergunta}
        valor={null}
        aoMudar={() => {}}
        opcoes={[
          { valor: 'pix', titulo: 'Pix', icone: <QrCode size={18} /> },
          { valor: 'dinheiro', titulo: 'Dinheiro', icone: <Banknote size={18} /> },
          { valor: 'cartao', titulo: 'Cartão', icone: <CreditCard size={18} /> },
        ]}
      />
    );
  }
  return (
    <Campo rotulo={pergunta} htmlFor={nome} dica={ajuda} opcional={grupo.tipo !== 'linha' && grupo.id !== 'endereco'}>
      {grupo.tipo === 'caixa' ? (
        <TextArea id={nome} readOnly value="" placeholder={exemplo} />
      ) : grupo.tipo === 'data' ? (
        <DataInput id={nome} readOnly value="" />
      ) : (
        <Input id={nome} readOnly value="" placeholder={exemplo} prefix={grupo.tipo === 'dinheiro' ? 'R$' : undefined} />
      )}
    </Campo>
  );
}

interface Props {
  loja: LojaEditavel;
  textos: TextosLoja;
  aoMudar: (parcial: Partial<TextosLoja>) => void;
  /** Perguntas que ficaram vazias (não dá para salvar assim) */
  erros: ReadonlySet<ChaveTexto>;
}

export function TextosDosCampos({ loja, textos, aoMudar, erros }: Props) {
  return (
    <Lista>
      {GRUPOS_TEXTO.map((g) => {
        const { texto: quando, hoje: aparece } = g.quando(loja);
        // No jeito "Direto no WhatsApp" não existe formulário de pedido.
        const hoje = aparece && loja.modo_pedido === 'carrinho';
        const chaves = chavesDo(g);
        const mudou = chaves.some((c) => textos[c] !== TEXTOS_PADRAO[c]);
        const comErro = erros.has(g.pergunta);
        return (
          <Cartao key={g.id} open={comErro || undefined}>
            <summary>
              <span className="textos">
                <strong>{g.titulo}</strong>
                <span className="atual">“{textos[g.pergunta] || TEXTOS_PADRAO[g.pergunta]}”</span>
              </span>
              <Etiqueta $hoje={hoje}>{hoje ? 'Aparece hoje' : 'Não aparece hoje'}</Etiqueta>
              <ChevronDown className="seta" size={20} aria-hidden />
            </summary>
            <div className="corpo">
              <div className="editar">
                <p className="quando">
                  <strong>Quando aparece:</strong> {quando}
                </p>
                <Campo rotulo="Pergunta (o título do campo)" htmlFor={`texto-${g.pergunta}`} erro={comErro ? 'Escreva a pergunta: ela não pode ficar vazia.' : null}>
                  <Input
                    id={`texto-${g.pergunta}`}
                    value={textos[g.pergunta]}
                    maxLength={MAX_TEXTO}
                    erro={comErro}
                    onChange={(e) => aoMudar({ [g.pergunta]: e.target.value })}
                  />
                </Campo>
                {g.exemplo && (
                  <Campo
                    rotulo="Texto de exemplo dentro do campo"
                    htmlFor={`texto-${g.exemplo}`}
                    opcional
                    dica="Fica em cinza dentro do campo e some quando o cliente começa a digitar. Pode deixar vazio."
                  >
                    <Input id={`texto-${g.exemplo}`} value={textos[g.exemplo]} maxLength={MAX_TEXTO} onChange={(e) => aoMudar({ [g.exemplo!]: e.target.value })} />
                  </Campo>
                )}
                {g.ajuda && (
                  <Campo rotulo="Explicação embaixo do campo" htmlFor={`texto-${g.ajuda}`} opcional dica="Uma frase curta para ajudar o cliente. Pode deixar vazio.">
                    <Input id={`texto-${g.ajuda}`} value={textos[g.ajuda]} maxLength={MAX_TEXTO} onChange={(e) => aoMudar({ [g.ajuda!]: e.target.value })} />
                  </Campo>
                )}
                {mudou && (
                  <BotaoPadrao type="button" onClick={() => aoMudar(Object.fromEntries(chaves.map((c) => [c, TEXTOS_PADRAO[c]])))}>
                    <RotateCcw size={14} aria-hidden /> Voltar aos textos padrão
                  </BotaoPadrao>
                )}
              </div>
              <div className="previa">
                <span>Como o cliente vê:</span>
                {/* inert: a prévia não recebe toque nem foco e o leitor de tela pula (é repetição). */}
                <div className="tela" inert>
                  <PreviaCampo grupo={g} textos={textos} />
                </div>
              </div>
            </div>
          </Cartao>
        );
      })}
    </Lista>
  );
}
