'use client';
/**
 * Aba "Itens": todos os itens agrupados por categoria, na ordem do cardápio.
 * - Toque no item para editar.
 * - O botão à direita liga/desliga "à venda" (esgotado) na hora.
 * - "Ordenar" troca os botões por setas para subir/descer.
 */
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Plus } from 'lucide-react';
import { useOptimistic, useState, useTransition } from 'react';
import styled from 'styled-components';
import { alterarDisponivel, reordenarItens } from '@/app/(painel)/minha-loja/acoes';
import { Button, Foto, IconButton, mostrarAviso } from '@/components/ui';
import { Switch } from '@/components/ui/antd';
import type { CategoriaEditavel, ItemEditavel } from '@/data/repositorios/lojista';
import type { ModoPedido } from '@/domain/tipos';
import { formatarPreco, iniciais } from '@/lib/formatar';
import { urlDaFoto } from '@/lib/fotos';
import { BarraLista, Cartao, Dica, Etiqueta, Linha, Miniatura, TituloGrupo } from './comum';
import { EditorItem } from './EditorItem';

const Vazio = styled.div`
  display: grid;
  justify-items: start;
  gap: 14px;
  padding: 24px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  p { color: ${({ theme }) => theme.cor.textoSuave}; }
`;

const AdicionarNaCategoria = styled.div`
  margin-top: 6px;
`;

type Acao = { tipo: 'disponivel'; id: string; valor: boolean } | { tipo: 'ordem'; ids: string[] };

function aplicar(itens: ItemEditavel[], acao: Acao): ItemEditavel[] {
  if (acao.tipo === 'disponivel') return itens.map((i) => (i.id === acao.id ? { ...i, disponivel: acao.valor } : i));
  const posicao = new Map(acao.ids.map((id, n) => [id, n + 1]));
  return itens.map((i) => (posicao.has(i.id) ? { ...i, ordem: posicao.get(i.id)! } : i));
}

const porOrdem = (a: ItemEditavel, b: ItemEditavel) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, 'pt-BR');

interface Grupo {
  chave: string;
  titulo: string | null;
  categoria: string | null;
  escondida: boolean;
  itens: ItemEditavel[];
}

/** Mesma organização do cardápio público: categorias na ordem, depois os itens sem categoria. */
function agrupar(itens: ItemEditavel[], categorias: CategoriaEditavel[]): Grupo[] {
  const ordenados = [...itens].sort(porOrdem);
  if (!categorias.length) return [{ chave: 'todos', titulo: null, categoria: null, escondida: false, itens: ordenados }];
  const nomes = new Set(categorias.map((c) => c.nome));
  const grupos: Grupo[] = categorias.map((c) => ({
    chave: c.id,
    titulo: c.nome,
    categoria: c.nome,
    escondida: !c.visivel,
    itens: ordenados.filter((i) => i.categoria === c.nome),
  }));
  const soltos = ordenados.filter((i) => !i.categoria || !nomes.has(i.categoria));
  if (soltos.length) grupos.push({ chave: 'sem', titulo: 'Sem categoria', categoria: null, escondida: false, itens: soltos });
  return grupos;
}

function textoPreco(i: ItemEditavel) {
  if (i.promocao && i.preco_promocional !== null) {
    return (
      <>
        {formatarPreco(i.preco_promocional)}
        {i.preco !== null && i.preco > i.preco_promocional && <s>{formatarPreco(i.preco)}</s>}
      </>
    );
  }
  return i.preco !== null ? formatarPreco(i.preco) : 'Sob consulta';
}

interface Props {
  loja: string;
  /** Jeito de pedir da loja: no carrinho, a prévia do item também mostra a janela dele */
  modoPedido: ModoPedido;
  itens: ItemEditavel[];
  categorias: CategoriaEditavel[];
}

export function ListaItens({ loja, modoPedido, itens, categorias }: Props) {
  const [lista, mudarOtimista] = useOptimistic(itens, aplicar);
  const [, iniciar] = useTransition();
  const [ordenando, setOrdenando] = useState(false);
  const [editando, setEditando] = useState<{ item: ItemEditavel | null; categoria: string | null } | null>(null);

  const grupos = agrupar(lista, categorias);

  const alternarVenda = (item: ItemEditavel, valor: boolean) =>
    iniciar(async () => {
      mudarOtimista({ tipo: 'disponivel', id: item.id, valor });
      const r = await alterarDisponivel(loja, item.id, valor);
      mostrarAviso(r.ok ? `${item.nome}: ${valor ? 'à venda' : 'esgotado'}` : r.erro);
    });

  const mover = (grupo: Grupo, indice: number, direcao: -1 | 1) => {
    const ids = grupo.itens.map((i) => i.id);
    const destino = indice + direcao;
    if (destino < 0 || destino >= ids.length) return;
    [ids[indice], ids[destino]] = [ids[destino], ids[indice]];
    iniciar(async () => {
      mudarOtimista({ tipo: 'ordem', ids });
      const r = await reordenarItens(loja, ids);
      if (!r.ok) mostrarAviso(r.erro);
    });
  };

  const total = lista.length;
  const esgotados = lista.filter((i) => !i.disponivel).length;

  return (
    <>
      <BarraLista>
        <span className="contagem">
          {total === 1 ? '1 item' : `${total} itens`}
          {esgotados > 0 && (esgotados === 1 ? ', 1 esgotado' : `, ${esgotados} esgotados`)}
        </span>
        <div className="botoes">
          {total > 1 && (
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
            <Button tamanho="sm" icone={<Plus size={16} />} onClick={() => setEditando({ item: null, categoria: null })}>
              Novo item
            </Button>
          )}
        </div>
      </BarraLista>

      {ordenando && <Dica>Use as setas para mudar a ordem. Ela muda no cardápio na hora.</Dica>}

      {total === 0 ? (
        <Vazio>
          <p>Nenhum item ainda. Cadastre o primeiro: só o nome é obrigatório.</p>
          <Button icone={<Plus size={18} />} onClick={() => setEditando({ item: null, categoria: null })}>
            Novo item
          </Button>
        </Vazio>
      ) : (
        grupos.map((g) => (
          <section key={g.chave} aria-label={g.titulo ?? 'Itens'}>
            {g.titulo && (
              <TituloGrupo>
                {g.titulo}
                <span className="n">{g.itens.length}</span>
                {g.escondida && <Etiqueta>Categoria escondida</Etiqueta>}
              </TituloGrupo>
            )}
            {g.itens.length > 0 && (
              <Cartao>
                {g.itens.map((item, indice) => {
                  const foto = urlDaFoto(loja, item.foto);
                  return (
                    <Linha key={item.id} $apagada={!item.visivel}>
                      <button
                        type="button"
                        className="abrir"
                        onClick={() => setEditando({ item, categoria: item.categoria })}
                        aria-label={`Editar ${item.nome}`}
                      >
                        <Miniatura>
                          {foto ? <Foto src={foto} alt="" fill sizes="52px" /> : iniciais(item.nome)}
                        </Miniatura>
                        <span className="texto">
                          <span className="nome">{item.nome}</span>
                          <span className="detalhe">
                            {textoPreco(item)}
                            {!item.disponivel && <Etiqueta $tom="perigo">Esgotado</Etiqueta>}
                            {item.promocao && <Etiqueta $tom="destaque">Promoção</Etiqueta>}
                            {!item.visivel && <Etiqueta>Escondido</Etiqueta>}
                          </span>
                        </span>
                      </button>
                      <div className="controle">
                        {ordenando ? (
                          <>
                            <IconButton rotulo={`Subir ${item.nome}`} variante="fantasma" disabled={indice === 0} onClick={() => mover(g, indice, -1)}>
                              <ArrowUp size={20} />
                            </IconButton>
                            <IconButton
                              rotulo={`Descer ${item.nome}`}
                              variante="fantasma"
                              disabled={indice === g.itens.length - 1}
                              onClick={() => mover(g, indice, 1)}
                            >
                              <ArrowDown size={20} />
                            </IconButton>
                          </>
                        ) : (
                          <span className="venda">
                            <Switch ligado={item.disponivel} aoMudar={(v) => alternarVenda(item, v)} rotulo={`${item.nome} à venda`} />
                            {item.disponivel ? 'À venda' : 'Esgotado'}
                          </span>
                        )}
                      </div>
                    </Linha>
                  );
                })}
              </Cartao>
            )}
            {!ordenando && g.categoria !== null && (
              <AdicionarNaCategoria>
                <Button variante="fantasma" tamanho="sm" icone={<Plus size={16} />} onClick={() => setEditando({ item: null, categoria: g.categoria })}>
                  Adicionar em {g.titulo}
                </Button>
              </AdicionarNaCategoria>
            )}
          </section>
        ))
      )}

      {editando && (
        <EditorItem
          key={editando.item?.id ?? `novo-${editando.categoria ?? ''}`}
          loja={loja}
          modoPedido={modoPedido}
          item={editando.item}
          categorias={categorias}
          categoriaInicial={editando.categoria}
          aoFechar={() => setEditando(null)}
        />
      )}
    </>
  );
}
