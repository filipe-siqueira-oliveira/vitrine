'use client';
/** Janela para criar ou editar um item: foto, nome, preço, descrição, categoria, opções e situação. */
import { Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { excluirItem, salvarItem } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Confirmacao, Input, Select, Sheet, TextArea } from '@/components/ui/antd';
import type { CategoriaEditavel, ItemEditavel } from '@/data/repositorios/lojista';
import { lerValor } from '@/lib/formatar';
import { urlDaFoto } from '@/lib/fotos';
import { enviarImagem } from '@/lib/imagens/enviarFoto';
import { CampoFoto, type MudancaFoto } from './CampoFoto';
import { CorpoJanela, LinhaSwitch, precoParaCampo } from './comum';
import { EditorOpcoes } from './EditorOpcoes';
import { deEdicao, paraEdicao } from './opcoesEdicao';

const SEM_CATEGORIA = '__sem__';

interface Props {
  loja: string;
  /** null = item novo */
  item: ItemEditavel | null;
  categorias: CategoriaEditavel[];
  /** Categoria já escolhida ao criar pelo botão de uma categoria */
  categoriaInicial?: string | null;
  aoFechar: () => void;
}

export function EditorItem({ loja, item, categorias, categoriaInicial = null, aoFechar }: Props) {
  const [nome, setNome] = useState(item?.nome ?? '');
  const [preco, setPreco] = useState(precoParaCampo(item?.preco ?? null));
  const [descricao, setDescricao] = useState(item?.descricao ?? '');
  const [categoria, setCategoria] = useState<string | null>(item ? item.categoria : categoriaInicial);
  const [disponivel, setDisponivel] = useState(item?.disponivel ?? true);
  const [visivel, setVisivel] = useState(item?.visivel ?? true);
  const [promocao, setPromocao] = useState(item?.promocao ?? false);
  const [precoPromo, setPrecoPromo] = useState(precoParaCampo(item?.preco_promocional ?? null));
  const [foto, setFoto] = useState<MudancaFoto>({ tipo: 'manter' });
  const [opcoesIniciais] = useState(() => paraEdicao(item?.opcoes ?? []));
  const [grupos, setGrupos] = useState(opcoesIniciais.grupos);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);
  const [salvando, iniciarSalvar] = useTransition();
  const [excluindo, iniciarExcluir] = useTransition();

  const nomesCategorias = categorias.map((c) => c.nome);
  // Categoria que não existe mais na lista (ex.: apagada em outra aba) vira "sem categoria".
  const categoriaValida = categoria !== null && nomesCategorias.includes(categoria) ? categoria : null;

  const salvar = () => {
    const valorPreco = lerValor(preco);
    const valorPromo = lerValor(precoPromo);
    if (!nome.trim()) return setErro('Dê um nome ao item.');
    if (preco.trim() && valorPreco === null) return setErro('O preço não está certo. Use só números, ex: 24,90.');
    if (promocao && precoPromo.trim() && valorPromo === null) return setErro('O preço da promoção não está certo. Ex: 19,90.');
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
        aoFechar={aoFechar}
        titulo={item ? 'Editar item' : 'Novo item'}
        largura={540}
        rodape={
          <Button bloco tamanho="lg" onClick={salvar} carregando={salvando}>
            {item ? 'Salvar' : 'Criar item'}
          </Button>
        }
      >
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
            <Input id="item-preco" inputMode="decimal" prefix="R$" value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="0,00" />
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
            <div style={{ marginTop: 12 }}>
              <Campo
                rotulo="Preço na promoção"
                htmlFor="item-promo"
                dica={lerValor(preco) !== null ? 'O preço normal aparece riscado ao lado.' : undefined}
              >
                <Input id="item-promo" inputMode="decimal" prefix="R$" value={precoPromo} onChange={(e) => setPrecoPromo(e.target.value)} placeholder="0,00" />
              </Campo>
            </div>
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
      </Sheet>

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
