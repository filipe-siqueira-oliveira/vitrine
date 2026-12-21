'use client';
/**
 * Aba "Aparência": estilo, cores e jeito de pedir, com a página real ao lado numa moldura
 * de celular (ou de computador), atualizando a cada escolha. Nada muda para os clientes
 * até tocar em "Salvar aparência".
 *
 * As cores são escolhidas tocando na paleta ou no seletor do aparelho; o código (#RRGGBB)
 * fica guardado em "Tenho o código da cor", para quem tiver.
 */
import { Check, Palette } from 'lucide-react';
import { useState, useTransition } from 'react';
import styled from 'styled-components';
import { salvarAparencia } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Escolha, Input } from '@/components/ui/antd';
import type { LojaEditavel } from '@/data/repositorios/lojista';
import type { EstiloVisual, ModoPedido } from '@/domain/tipos';
import { corValida, type Aparencia } from '@/lib/previa';
import { useAvisarSeSair } from './AlteracoesPendentes';
import { ComPrevia } from './ComPrevia';

/** Cores prontas: tocar e pronto. Nomes em português para quem usa leitor de tela. */
const PALETA = [
  { cor: '#C62828', nome: 'Vermelho' },
  { cor: '#E4572E', nome: 'Laranja' },
  { cor: '#F4AB10', nome: 'Amarelo' },
  { cor: '#2E7D32', nome: 'Verde' },
  { cor: '#7A9A65', nome: 'Verde-oliva' },
  { cor: '#00838F', nome: 'Azul-petróleo' },
  { cor: '#1565C0', nome: 'Azul' },
  { cor: '#1F3A5F', nome: 'Azul-marinho' },
  { cor: '#6A1B9A', nome: 'Roxo' },
  { cor: '#D81B60', nome: 'Rosa' },
  { cor: '#6B1022', nome: 'Vinho' },
  { cor: '#5D4037', nome: 'Marrom' },
  { cor: '#1F2937', nome: 'Grafite' },
] as const;

const Secao = styled.section`
  display: grid;
  gap: 18px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -10px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; font-size: ${({ theme }) => theme.texto.sm}; }
`;

const Opcoes = styled.div`
  display: grid;
  gap: 22px;
  align-content: start;

  .botoes { display: flex; flex-wrap: wrap; gap: 8px; }
`;

const CaixaCor = styled.fieldset`
  display: grid;
  gap: 10px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;

  legend { padding: 0; margin-bottom: 2px; font-weight: 650; }
  .dica { margin-top: -6px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }

  .paleta { display: flex; flex-wrap: wrap; gap: 8px; }
  .amostra {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    color: #fff;
    cursor: pointer;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
  }
  .amostra[aria-pressed='true'] {
    box-shadow:
      inset 0 0 0 1px rgb(0 0 0 / 0.15),
      0 0 0 3px ${({ theme }) => theme.cor.superficie},
      0 0 0 5px ${({ theme }) => theme.cor.texto};
  }
  .amostra svg { filter: drop-shadow(0 0 2px rgb(0 0 0 / 0.6)); }

  /* O seletor de cor do aparelho fica invisível por cima do botão: tocar no botão abre o seletor. */
  .outra {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    justify-self: start;
    min-height: 44px;
    padding: 6px 16px 6px 6px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.bordaForte};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 650;
    cursor: pointer;
  }
  .outra:focus-within { outline: 3px solid ${({ theme }) => theme.cor.foco}; outline-offset: 2px; }
  .outra input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    cursor: pointer;
  }
  .outra .bolinha {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    color: #fff;
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.15);
  }
  .outra .bolinha svg { filter: drop-shadow(0 0 2px rgb(0 0 0 / 0.6)); }

  details summary {
    width: fit-content;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }
  details[open] summary { margin-bottom: 8px; }
  details .codigo { max-width: 200px; }
`;

function EscolherCor({ id, rotulo, dica, valor, aoMudar }: { id: string; rotulo: string; dica: string; valor: string; aoMudar: (v: string) => void }) {
  const invalida = !corValida(valor);
  const atual = valor.toUpperCase();
  const naPaleta = PALETA.some((p) => p.cor === atual);

  return (
    <CaixaCor>
      <legend>{rotulo}</legend>
      <p className="dica">{dica}</p>
      <div className="paleta">
        {PALETA.map((p) => (
          <button
            key={p.cor}
            type="button"
            className="amostra"
            style={{ background: p.cor }}
            aria-pressed={atual === p.cor}
            aria-label={p.nome}
            title={p.nome}
            onClick={() => aoMudar(p.cor)}
          >
            {atual === p.cor && <Check size={20} strokeWidth={3} aria-hidden />}
          </button>
        ))}
      </div>
      <label className="outra">
        <span className="bolinha" style={{ background: invalida || naPaleta ? undefined : atual }} aria-hidden>
          {invalida || naPaleta ? <Palette size={18} /> : <Check size={18} strokeWidth={3} />}
        </span>
        {naPaleta || invalida ? 'Escolher outra cor' : 'Sua cor (tocar para trocar)'}
        <input type="color" aria-label={`${rotulo}: escolher outra cor`} value={invalida ? '#000000' : atual.toLowerCase()} onChange={(e) => aoMudar(e.target.value.toUpperCase())} />
      </label>
      <details open={invalida || undefined}>
        <summary>Tenho o código da cor</summary>
        <Campo rotulo="Código da cor" htmlFor={id} dica="Começa com # e tem 6 letras ou números. Ex: #E4572E" erro={invalida ? 'Esse código não está completo. Ex: #E4572E' : null}>
          <div className="codigo">
            <Input
              id={id}
              value={valor}
              maxLength={7}
              autoCapitalize="characters"
              spellCheck={false}
              erro={invalida}
              onChange={(e) => {
                const v = e.target.value.trim().toUpperCase();
                aoMudar(v.startsWith('#') || v === '' ? v : `#${v}`);
              }}
            />
          </div>
        </Campo>
      </details>
    </CaixaCor>
  );
}

type Props = { loja: Pick<LojaEditavel, 'slug' | 'estilo' | 'cor_principal' | 'cor_destaque' | 'modo_pedido'> };

export function AparenciaLoja({ loja }: Props) {
  const salvo: Aparencia = { estilo: loja.estilo, modo: loja.modo_pedido, principal: loja.cor_principal, destaque: loja.cor_destaque };
  const [estilo, setEstilo] = useState<EstiloVisual>(salvo.estilo);
  const [modoPedido, setModoPedido] = useState<ModoPedido>(salvo.modo);
  const [principal, setPrincipal] = useState(salvo.principal);
  const [destaque, setDestaque] = useState(salvo.destaque ?? salvo.principal);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  // O que a prévia mostra, na hora: cor digitada pela metade não quebra a prévia (fica a última válida).
  const rascunho = {
    loja: {
      estilo,
      modo_pedido: modoPedido,
      cor_principal: (corValida(principal) ? principal : salvo.principal).toUpperCase(),
      cor_destaque: (corValida(destaque) ? destaque : (salvo.destaque ?? salvo.principal)).toUpperCase(),
    },
  };

  const mudou =
    estilo !== salvo.estilo ||
    modoPedido !== salvo.modo ||
    principal.toUpperCase() !== salvo.principal.toUpperCase() ||
    destaque.toUpperCase() !== (salvo.destaque ?? salvo.principal).toUpperCase();
  useAvisarSeSair(mudou);

  const desfazer = () => {
    setEstilo(salvo.estilo);
    setModoPedido(salvo.modo);
    setPrincipal(salvo.principal);
    setDestaque(salvo.destaque ?? salvo.principal);
    setErro(null);
  };

  const colocarNoAr = () => {
    if (!corValida(principal) || !corValida(destaque)) return setErro('Confira as cores: escolha uma na paleta ou corrija o código.');
    setErro(null);
    iniciar(async () => {
      const r = await salvarAparencia(loja.slug, { estilo, principal, destaque, modoPedido });
      if (!r.ok) return setErro(r.erro);
      mostrarAviso('Pronto! O cardápio já está com a aparência nova.');
    });
  };

  return (
    <ComPrevia previa={{ loja: loja.slug, rascunho, foco: { tipo: 'topo' } }}>
      <Secao aria-labelledby="sec-aparencia">
        <h2 id="sec-aparencia">Aparência e jeito de pedir</h2>
        <p className="sub">
          Escolha e veja na prévia como fica. Os clientes só veem a mudança quando você tocar em “Salvar aparência”.
        </p>

        <Opcoes>
          <Escolha
            nome="estilo"
            rotulo="Estilo"
            valor={estilo}
            aoMudar={setEstilo}
            colunas={2}
            opcoes={[
              { valor: 'vibrante', titulo: 'Vibrante', descricao: 'Faixa colorida no topo. Combina com lanchonete, açaí, pastel.' },
              { valor: 'elegante', titulo: 'Elegante', descricao: 'Fundo claro e letras finas. Combina com doceria, café, presentes.' },
            ]}
          />
          <EscolherCor
            id="cor-principal"
            rotulo="Cor principal"
            dica="A faixa do topo (no Vibrante) ou o fio fino do topo (no Elegante)."
            valor={principal}
            aoMudar={setPrincipal}
          />
          <EscolherCor
            id="cor-destaque"
            rotulo="Cor de destaque"
            dica="Os botões, as promoções e a barra do pedido."
            valor={destaque}
            aoMudar={setDestaque}
          />
          <Escolha
            nome="modo-pedido"
            rotulo="Como o cliente faz o pedido"
            valor={modoPedido}
            aoMudar={setModoPedido}
            opcoes={[
              {
                valor: 'carrinho',
                titulo: 'Carrinho (o mais usado)',
                descricao: 'O cliente junta vários itens, diz como quer receber e pagar, e manda tudo numa mensagem só no seu WhatsApp.',
              },
              {
                valor: 'direto',
                titulo: 'Direto no WhatsApp',
                descricao: 'Sem carrinho: cada item tem um botão que abre o seu WhatsApp já com o nome do item. Bom para orçamento e encomenda.',
              },
            ]}
          />
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <div className="botoes">
            <Button onClick={colocarNoAr} carregando={salvando} disabled={!mudou}>
              {mudou ? 'Salvar aparência' : 'Tudo salvo'}
            </Button>
            {mudou && (
              <Button variante="fantasma" onClick={desfazer} disabled={salvando}>
                Desfazer
              </Button>
            )}
          </div>
        </Opcoes>
      </Secao>
    </ComPrevia>
  );
}
