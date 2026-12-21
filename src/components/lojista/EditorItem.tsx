'use client';
/** Janela para criar ou editar um item: foto, nome, preço, descrição, categoria, opções e situação. */
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import styled from 'styled-components';
import { excluirItem, salvarItem } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Confirmacao, Input, Select, Sheet, TextArea } from '@/components/ui/antd';
import type { CategoriaEditavel, ItemEditavel } from '@/data/repositorios/lojista';
import { lerPercentual, percentualDesconto, precoComDesconto } from '@/domain/promocao';
import type { ModoPedido } from '@/domain/tipos';
import { formatarPreco, lerValor } from '@/lib/formatar';
import { urlDaFoto } from '@/lib/fotos';
import { useMediaQuery } from '@/lib/hooks/useMediaQuery';
import { enviarImagem } from '@/lib/imagens/enviarFoto';
import { ID_ITEM_NOVO, type FocoPrevia, type RascunhoPrevia } from '@/lib/previa';
import { breakpoints } from '@/theme/tokens';
import { ConfirmarDescarte, useAvisarSeSair } from './AlteracoesPendentes';
import { CampoFoto, type MudancaFoto } from './CampoFoto';
import { PreviaTelaCheia } from './ComPrevia';
import { CorpoJanela, LinhaSwitch, precoParaCampo } from './comum';
import { EditorOpcoes } from './EditorOpcoes';
import { PreviaCardapio, type PropsPrevia } from './PreviaCardapio';
import { CamposPromocao, PreviaPromocao } from './PreviaPromocao';
import { deEdicao, opcoesParaPrevia, paraEdicao } from './opcoesEdicao';

/** No computador: formulário à esquerda, prévia do cardápio à direita (presa no topo ao rolar). */
const DuasColunas = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  align-items: start;

  > aside {
    position: sticky;
    top: 0;
    padding: 16px 20px 16px 4px;
    /* O celular da prévia cabe inteiro na altura da janela. */
    --largura-celular: min(280px, calc((min(72vh, 760px) - 130px) / 2));
  }
`;

const Rodape = styled.div`
  display: flex;
  gap: 8px;
  > :last-child { flex: 1; }
`;

const Escondido = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cor.superficieAfundada};
  font-size: ${({ theme }) => theme.texto.sm};
`;

const SEM_CATEGORIA = '__sem__';

interface Props {
  loja: string;
  /** No carrinho, a prévia também mostra a janela do item ("Aberto") */
  modoPedido: ModoPedido;
  /** null = item novo */
  item: ItemEditavel | null;
  categorias: CategoriaEditavel[];
  /** Categoria já escolhida ao criar pelo botão de uma categoria */
  categoriaInicial?: string | null;
  aoFechar: () => void;
}

export function EditorItem({ loja, modoPedido, item, categorias, categoriaInicial = null, aoFechar }: Props) {
  const [nome, setNome] = useState(item?.nome ?? '');
  const [preco, setPreco] = useState(precoParaCampo(item?.preco ?? null));
  const [descricao, setDescricao] = useState(item?.descricao ?? '');
  const [categoria, setCategoria] = useState<string | null>(item ? item.categoria : categoriaInicial);
  const [disponivel, setDisponivel] = useState(item?.disponivel ?? true);
  const [visivel, setVisivel] = useState(item?.visivel ?? true);
  const [promocao, setPromocao] = useState(item?.promocao ?? false);
  const [precoPromo, setPrecoPromo] = useState(precoParaCampo(item?.preco_promocional ?? null));
  // Campo de % (ajuda a calcular o preço da promoção). Quem a lojista digitou por último "manda":
  // se foi o %, mudar o preço normal recalcula a promoção; se foi o valor, recalcula o %.
  const [desconto, setDesconto] = useState(() => String(percentualDesconto(item?.preco ?? null, item?.preco_promocional ?? null) ?? ''));
  const [guiaPromo, setGuiaPromo] = useState<'percentual' | 'valor'>('valor');
  const [foto, setFoto] = useState<MudancaFoto>({ tipo: 'manter' });
  const [opcoesIniciais] = useState(() => paraEdicao(item?.opcoes ?? []));
  const [grupos, setGrupos] = useState(opcoesIniciais.grupos);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [salvando, iniciarSalvar] = useTransition();
  const [excluindo, iniciarExcluir] = useTransition();
  const computador = useMediaQuery(`(min-width: ${breakpoints.desktop}px)`);
  const [vista, setVista] = useState<'lista' | 'aberto'>('lista');
  const [previaAberta, setPreviaAberta] = useState(false);
  const [descartar, setDescartar] = useState(false);

  // Mudou algo desde que abriu? Fechar pergunta antes de jogar fora.
  const retrato = JSON.stringify([nome.trim(), preco.trim(), descricao.trim(), categoria, disponivel, visivel, promocao, precoPromo.trim(), grupos, foto.tipo]);
  const [retratoInicial] = useState(retrato);
  const mudou = retrato !== retratoInicial;
  useAvisarSeSair(mudou);
  const fechar = () => (mudou ? setDescartar(true) : aoFechar());

  const nomesCategorias = categorias.map((c) => c.nome);
  // Categoria que não existe mais na lista (ex.: apagada em outra aba) vira "sem categoria".
  const categoriaValida = categoria !== null && nomesCategorias.includes(categoria) ? categoria : null;

  const valorNormal = lerValor(preco);
  const valorPromocional = lerValor(precoPromo);
  const erroPromo =
    valorNormal !== null && valorPromocional !== null && valorPromocional >= valorNormal
      ? `Precisa ser menor que o preço normal (${formatarPreco(valorNormal)}).`
      : null;
  const erroDesconto = desconto.trim() && lerPercentual(desconto) === null ? 'Use um número de 1 a 99.' : null;

  const opcoesEditadas = deEdicao(grupos);
  const opcoesPrevia = opcoesEditadas.ok ? opcoesEditadas.opcoes : [];

  // O que a prévia mostra: o item como está nos campos agora, antes de salvar.
  const promoValida = promocao && !erroPromo && valorPromocional !== null;
  const rascunho: RascunhoPrevia = {
    item: {
      linha: {
        id: item?.id ?? null,
        nome: nome.trim() || 'Nome do item',
        descricao,
        preco: valorNormal,
        promocao: promoValida,
        preco_promocional: promoValida ? valorPromocional : null,
        categoria: categoriaValida,
        disponivel,
        visivel,
        foto: item?.foto ?? null,
        opcoes: opcoesParaPrevia(grupos),
      },
      ...(foto.tipo === 'nova' ? { fotoUrl: foto.imagem.previa } : foto.tipo === 'remover' ? { fotoUrl: null } : {}),
    },
  };
  const carrinho = modoPedido === 'carrinho';
  const focoPrevia: FocoPrevia = { tipo: 'item', id: item?.id ?? ID_ITEM_NOVO, abrir: carrinho && vista === 'aberto' };
  const extraPrevia = (
    <>
      {!visivel && (
        <Escondido>
          <EyeOff size={16} aria-hidden /> Escondido: não aparece no cardápio.
        </Escondido>
      )}
      {visivel && carrinho && (
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="alternar" role="group" aria-label="O que mostrar na prévia">
            <button type="button" aria-pressed={vista === 'lista'} onClick={() => setVista('lista')}>
              Na lista
            </button>
            <button type="button" aria-pressed={vista === 'aberto'} onClick={() => setVista('aberto')}>
              Aberto
            </button>
          </div>
        </div>
      )}
    </>
  );
  const previa: PropsPrevia = { loja, rascunho, foco: focoPrevia, extra: extraPrevia };

  const textoDesconto = (normal: number | null, promo: number | null) => String(percentualDesconto(normal, promo) ?? '');

  const mudarPreco = (texto: string) => {
    setPreco(texto);
    const normal = lerValor(texto);
    const pct = lerPercentual(desconto);
    if (guiaPromo === 'percentual' && pct !== null && normal !== null) setPrecoPromo(precoParaCampo(precoComDesconto(normal, pct)));
    else setDesconto(textoDesconto(normal, lerValor(precoPromo)));
  };

  const mudarDesconto = (texto: string) => {
    setDesconto(texto);
    setGuiaPromo('percentual');
    const pct = lerPercentual(texto);
    if (pct !== null && valorNormal !== null) setPrecoPromo(precoParaCampo(precoComDesconto(valorNormal, pct)));
  };

  const mudarPrecoPromo = (texto: string) => {
    setPrecoPromo(texto);
    setGuiaPromo('valor');
    setDesconto(textoDesconto(valorNormal, lerValor(texto)));
  };

  const salvar = () => {
    const valorPreco = lerValor(preco);
    const valorPromo = lerValor(precoPromo);
    if (!nome.trim()) return setErro('Dê um nome ao item.');
    if (preco.trim() && valorPreco === null) return setErro('O preço não está certo. Use só números, ex: 24,90.');
    if (promocao && precoPromo.trim() && valorPromo === null) return setErro('O preço da promoção não está certo. Ex: 19,90.');
    if (promocao && erroPromo) return setErro('O preço da promoção precisa ser menor que o preço normal.');
    const opcoes = deEdicao(grupos);
    if (!opcoes.ok) return setErro(opcoes.erro);
    setErro(null);

    iniciarSalvar(async () => {
      let novaFoto: string | null | undefined;
      if (foto.tipo === 'remover') novaFoto = null;
      if (foto.tipo === 'nova') {
        try {
          novaFoto = await enviarImagem(loja, foto.imagem, nome);
        } catch (e) {
          setErro(e instanceof Error ? e.message : 'Não foi possível enviar a foto.');
          return;
        }
      }
      const r = await salvarItem(loja, {
        id: item?.id,
        nome,
        descricao,
        preco: valorPreco,
        categoria: categoriaValida,
        disponivel,
        visivel,
        promocao,
        precoPromocional: valorPromo,
        foto: novaFoto,
        opcoes: opcoes.opcoes,
      });
      if (!r.ok) return setErro(r.erro);
      mostrarAviso(item ? 'Item salvo. Já está no cardápio.' : 'Item criado. Já está no cardápio.');
      aoFechar();
    });
  };

  const excluir = () =>
    iniciarExcluir(async () => {
      if (!item) return;
      const r = await excluirItem(loja, item.id);
      if (!r.ok) {
        setConfirmarExclusao(false);
        return setErro(r.erro);
      }
      mostrarAviso(`“${item.nome}” foi excluído`);
      aoFechar();
    });

  return (
    <>
      <Sheet
        aberto
        aoFechar={fechar}
        titulo={item ? 'Editar item' : 'Novo item'}
        largura={computador ? 1000 : 540}
        rodape={
          <Rodape>
            {!computador && (
              <Button variante="secundario" tamanho="lg" icone={<Eye size={18} />} onClick={() => setPreviaAberta(true)}>
                Ver como fica
              </Button>
            )}
            <Button bloco tamanho="lg" onClick={salvar} carregando={salvando}>
              {item ? 'Salvar' : 'Criar item'}
            </Button>
          </Rodape>
        }
      >
        <DuasColunas style={computador ? undefined : { display: 'block' }}>
          <CorpoJanela>
            {erro && (
              <p className="erro" role="alert">
                {erro}
              </p>
            )}
            <CampoFoto tipo="foto" urlAtual={urlDaFoto(loja, item?.foto)} mudanca={foto} aoMudar={setFoto} />

            <Campo rotulo="Nome" htmlFor="item-nome">
              <Input id="item-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={120} placeholder="Ex: X-Bacon" />
            </Campo>

            <Campo rotulo="Preço" htmlFor="item-preco" opcional dica="Deixe vazio para mostrar “sob consulta”.">
              <Input id="item-preco" inputMode="decimal" prefix="R$" value={preco} onChange={(e) => mudarPreco(e.target.value)} placeholder="0,00" />
            </Campo>

            <Campo rotulo="Descrição" htmlFor="item-descricao" opcional>
              <TextArea
                id="item-descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                maxLength={600}
                placeholder="Ex: Pão brioche, hambúrguer 150 g, bacon e queijo."
              />
            </Campo>

            {categorias.length > 0 && (
              <Campo rotulo="Categoria" htmlFor="item-categoria">
                <Select
                  id="item-categoria"
                  value={categoriaValida ?? SEM_CATEGORIA}
                  onChange={(v) => setCategoria(v === SEM_CATEGORIA ? null : v)}
                  options={[
                    ...categorias.map((c) => ({ value: c.nome, label: c.nome })),
                    { value: SEM_CATEGORIA, label: 'Sem categoria' },
                  ]}
                />
              </Campo>
            )}

            <EditorOpcoes grupos={grupos} aoMudar={setGrupos} formatoInvalido={!opcoesIniciais.valido} />

            <LinhaSwitch rotulo="À venda" dica="Desligado, aparece como esgotado e não dá para pedir." ligado={disponivel} aoMudar={setDisponivel} />

            <LinhaSwitch
              rotulo="Em promoção"
              dica="Aparece em destaque no topo do cardápio."
              ligado={promocao}
              aoMudar={setPromocao}
            >
              <CamposPromocao $comPercentual={valorNormal !== null}>
                {valorNormal !== null && (
                  <Campo rotulo="Desconto" htmlFor="item-desconto" erro={erroDesconto}>
                    <Input
                      id="item-desconto"
                      inputMode="decimal"
                      suffix="%"
                      value={desconto}
                      onChange={(e) => mudarDesconto(e.target.value)}
                      placeholder="10"
                      erro={!!erroDesconto}
                    />
                  </Campo>
                )}
                <Campo rotulo="Preço na promoção" htmlFor="item-promo" erro={erroPromo}>
                  <Input
                    id="item-promo"
                    inputMode="decimal"
                    prefix="R$"
                    value={precoPromo}
                    onChange={(e) => mudarPrecoPromo(e.target.value)}
                    placeholder="0,00"
                    erro={!!erroPromo}
                  />
                </Campo>
              </CamposPromocao>
              {!erroPromo && !erroDesconto && (
                <PreviaPromocao normal={valorNormal} promocional={valorPromocional} opcoes={opcoesPrevia} />
              )}
            </LinhaSwitch>

            <LinhaSwitch
              rotulo="Mostrar no cardápio"
              dica="Desligado, o item fica guardado aqui, mas some do cardápio."
              ligado={visivel}
              aoMudar={setVisivel}
            />

            {item && (
              <Button className="excluir" variante="perigo" icone={<Trash2 size={18} />} onClick={() => setConfirmarExclusao(true)}>
                Excluir item
              </Button>
            )}
          </CorpoJanela>
          {computador && (
            <aside aria-label="Prévia do cardápio">
              <PreviaCardapio {...previa} />
            </aside>
          )}
        </DuasColunas>
      </Sheet>

      {!computador && <PreviaTelaCheia aberta={previaAberta} aoFechar={() => setPreviaAberta(false)} previa={previa} />}

      <ConfirmarDescarte aberto={descartar} aoSair={aoFechar} aoFicar={() => setDescartar(false)} />

      {item && (
        <Confirmacao
          aberto={confirmarExclusao}
          titulo={`Excluir “${item.nome}”?`}
          texto="Ele sai do cardápio na hora e não dá para desfazer. Se só acabou por hoje, desligue “À venda”."
          textoConfirmar="Excluir"
          perigo
          carregando={excluindo}
          aoConfirmar={excluir}
          aoCancelar={() => setConfirmarExclusao(false)}
        />
      )}
    </>
  );
}
