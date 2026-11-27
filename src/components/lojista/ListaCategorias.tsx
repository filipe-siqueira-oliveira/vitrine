'use client';
/** Aba "Categorias": criar, renomear, esconder, apagar e ordenar as seções do cardápio. */
import { ArrowDown, ArrowUp, ArrowUpDown, Check, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useOptimistic, useState, useTransition } from 'react';
import styled from 'styled-components';
import { excluirCategoria, reordenarCategorias, salvarCategoria } from '@/app/(painel)/minha-loja/acoes';
import { Button, IconButton, mostrarAviso } from '@/components/ui';
import { Campo, Confirmacao, Input, Sheet } from '@/components/ui/antd';
import type { CategoriaEditavel, ItemEditavel } from '@/data/repositorios/lojista';
import { BarraLista, Cartao, CorpoJanela, Dica, Etiqueta, Linha, LinhaSwitch } from './comum';

const Explicacao = styled.p`
  margin-bottom: 14px;
  color: ${({ theme }) => theme.cor.textoSuave};
  font-size: ${({ theme }) => theme.texto.sm};
`;

function EditorCategoria({
  loja,
  categoria,
  quantidadeItens,
  aoFechar,
}: {
  loja: string;
  categoria: CategoriaEditavel | null;
  quantidadeItens: number;
  aoFechar: () => void;
}) {
  const [nome, setNome] = useState(categoria?.nome ?? '');
  const [visivel, setVisivel] = useState(categoria?.visivel ?? true);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [salvando, iniciarSalvar] = useTransition();
  const [excluindo, iniciarExcluir] = useTransition();

  const salvar = () => {
    if (!nome.trim()) return setErro('Dê um nome à categoria.');
    setErro(null);
    iniciarSalvar(async () => {
      const r = await salvarCategoria(loja, { id: categoria?.id, nome, visivel });
      if (!r.ok) return setErro(r.erro);
      mostrarAviso(categoria ? 'Categoria salva' : 'Categoria criada');
      aoFechar();
    });
  };

  const excluir = () =>
    iniciarExcluir(async () => {
      if (!categoria) return;
      const r = await excluirCategoria(loja, categoria.id);
      if (!r.ok) {
        setConfirmar(false);
        return setErro(r.erro);
      }
      mostrarAviso(`Categoria “${categoria.nome}” apagada`);
      aoFechar();
    });

  return (
    <>
      <Sheet
        aberto
        aoFechar={aoFechar}
        titulo={categoria ? 'Editar categoria' : 'Nova categoria'}
        largura={480}
        rodape={
          <Button bloco tamanho="lg" onClick={salvar} carregando={salvando}>
            {categoria ? 'Salvar' : 'Criar categoria'}
          </Button>
        }
      >
        <CorpoJanela>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <Campo rotulo="Nome" htmlFor="cat-nome" dica={categoria ? 'Os itens dela acompanham o nome novo.' : undefined}>
            <Input id="cat-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} placeholder="Ex: Lanches" />
          </Campo>
          <LinhaSwitch
            rotulo="Mostrar no cardápio"
            dica="Desligada, a categoria e os itens dela somem do cardápio (útil para itens de época)."
            ligado={visivel}
            aoMudar={setVisivel}
          />
          {categoria && (
            <Button className="excluir" variante="perigo" icone={<Trash2 size={18} />} onClick={() => setConfirmar(true)}>
              Apagar categoria
            </Button>
          )}
        </CorpoJanela>
      </Sheet>
      {categoria && (
        <Confirmacao
          aberto={confirmar}
          titulo={`Apagar “${categoria.nome}”?`}
          texto={
            quantidadeItens > 0
              ? `Os ${quantidadeItens} itens dela continuam no cardápio, só que sem categoria. Você pode mudá-los depois.`
              : 'Ela não tem itens.'
          }
          textoConfirmar="Apagar"
          perigo
          carregando={excluindo}
          aoConfirmar={excluir}
          aoCancelar={() => setConfirmar(false)}
        />
      )}
    </>
  );
}

type Acao = { ids: string[] };
const aplicar = (cats: CategoriaEditavel[], { ids }: Acao) => {
  const pos = new Map(ids.map((id, n) => [id, n + 1]));
  return cats.map((c) => (pos.has(c.id) ? { ...c, ordem: pos.get(c.id)! } : c));
};

interface Props {
  loja: string;
  categorias: CategoriaEditavel[];
  itens: Pick<ItemEditavel, 'categoria'>[];
}

export function ListaCategorias({ loja, categorias, itens }: Props) {
  const [lista, mudarOtimista] = useOptimistic(categorias, aplicar);
  const [, iniciar] = useTransition();
  const [ordenando, setOrdenando] = useState(false);
  const [editando, setEditando] = useState<{ categoria: CategoriaEditavel | null } | null>(null);

  const ordenadas = [...lista].sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR'));
  const contar = (nome: string) => itens.filter((i) => i.categoria === nome).length;

  const mover = (indice: number, direcao: -1 | 1) => {
    const ids = ordenadas.map((c) => c.id);
    const destino = indice + direcao;
    if (destino < 0 || destino >= ids.length) return;
    [ids[indice], ids[destino]] = [ids[destino], ids[indice]];
    iniciar(async () => {
      mudarOtimista({ ids });
      const r = await reordenarCategorias(loja, ids);
      if (!r.ok) mostrarAviso(r.erro);
    });
  };

  return (
    <>
      <BarraLista>
        <span className="contagem">{ordenadas.length === 1 ? '1 categoria' : `${ordenadas.length} categorias`}</span>
        <div className="botoes">
          {ordenadas.length > 1 && (
            <Button
              variante="secundario"
              tamanho="sm"
              icone={ordenando ? <Check size={16} /> : <ArrowUpDown size={16} />}
              onClick={() => setOrdenando((v) => !v)}
              aria-pressed={ordenando}
            >
              {ordenando ? 'Pronto' : 'Ordenar'}
            </Button>
          )}
          {!ordenando && (
            <Button tamanho="sm" icone={<Plus size={16} />} onClick={() => setEditando({ categoria: null })}>
              Nova categoria
            </Button>
          )}
        </div>
      </BarraLista>

      {ordenando ? (
        <Dica>Use as setas para mudar a ordem das seções. Ela muda no cardápio na hora.</Dica>
      ) : (
        <Explicacao>
          {ordenadas.length
            ? 'As categorias separam o cardápio em seções, nesta ordem.'
            : 'Sem categorias, o cardápio aparece como uma lista única. Crie categorias para separar em seções (ex: Lanches, Bebidas).'}
        </Explicacao>
      )}

      {ordenadas.length > 0 && (
        <Cartao>
          {ordenadas.map((c, indice) => {
            const n = contar(c.nome);
            return (
              <Linha key={c.id} $apagada={!c.visivel}>
                <button type="button" className="abrir" onClick={() => setEditando({ categoria: c })} aria-label={`Editar categoria ${c.nome}`}>
                  <span className="texto">
                    <span className="nome">{c.nome}</span>
                    <span className="detalhe">
                      {n === 1 ? '1 item' : `${n} itens`}
                      {!c.visivel && <Etiqueta>Escondida</Etiqueta>}
                    </span>
                  </span>
                </button>
                <div className="controle">
                  {ordenando ? (
                    <>
                      <IconButton rotulo={`Subir ${c.nome}`} variante="fantasma" disabled={indice === 0} onClick={() => mover(indice, -1)}>
                        <ArrowUp size={20} />
                      </IconButton>
                      <IconButton
                        rotulo={`Descer ${c.nome}`}
                        variante="fantasma"
                        disabled={indice === ordenadas.length - 1}
                        onClick={() => mover(indice, 1)}
                      >
                        <ArrowDown size={20} />
                      </IconButton>
                    </>
                  ) : (
                    <ChevronRight size={20} aria-hidden style={{ opacity: 0.5 }} />
                  )}
                </div>
              </Linha>
            );
          })}
        </Cartao>
      )}

      {editando && (
        <EditorCategoria
          key={editando.categoria?.id ?? 'nova'}
          loja={loja}
          categoria={editando.categoria}
          quantidadeItens={editando.categoria ? contar(editando.categoria.nome) : 0}
          aoFechar={() => setEditando(null)}
        />
      )}
    </>
  );
}
