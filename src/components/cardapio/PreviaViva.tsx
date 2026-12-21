'use client';
/**
 * Página de prévia que obedece ao painel. Ela fica dentro de um iframe no /minha-loja e
 * recebe, por postMessage, o rascunho (o que a pessoa está digitando) e o foco (o que
 * mostrar: o topo, um item ou o formulário do pedido). Monta o cardápio com as mesmas
 * regras da página de verdade.
 */
import { useEffect, useMemo, useState } from 'react';
import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { escolhasIniciais } from '@/domain/opcoes';
import {
  aplicarFotos,
  aplicarRascunho,
  lerMensagemRascunho,
  MSG_PRONTA,
  type FocoPrevia,
  type LinhaLoja,
  type RascunhoPrevia,
} from '@/lib/previa';
import { useCardapio } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import { EstiloTema } from '@/theme/EstiloTema';
import { montarTema } from '@/theme/montarTema';
import { PaginaCardapio } from './PaginaCardapio';

/** Faz a prévia rolar até um item, abrir a janela dele ou abrir o formulário do pedido. */
function ControleFoco({ foco, vez }: { foco: FocoPrevia | null; vez: number }) {
  const { cardapio, store, carregado } = useCardapio();

  useEffect(() => {
    if (!foco || !carregado) return;
    const ui = useInterface.getState();
    if (foco.tipo === 'topo') {
      ui.fecharItem();
      ui.fecharPedido();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (foco.tipo === 'item') {
      ui.fecharPedido();
      if (foco.abrir && cardapio.loja.modoPedido === 'carrinho') return ui.abrirItem(foco.id);
      ui.fecharItem();
      requestAnimationFrame(() =>
        document.querySelector(`[data-item="${CSS.escape(foco.id)}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
      );
      return;
    }
    // Formulário do pedido: precisa de pelo menos um item no pedido de teste.
    if (cardapio.loja.modoPedido !== 'carrinho') return;
    ui.fecharItem();
    if (!store.getState().linhas.length) {
      const item = [...cardapio.promocoes, ...cardapio.secoes.flatMap((s) => s.itens)].find((i) => i.disponivel);
      if (!item) return;
      store.getState().adicionar(item.id, 1, '', escolhasIniciais(item.opcoes));
    }
    ui.abrirPedido('dados');
    // Só quando o foco muda (vez), não a cada letra digitada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vez, carregado]);

  return null;
}

interface Props {
  linha: LinhaLoja;
  /** Estilo, cores e jeito de pedir vindos do endereço (?estilo=...), antes do painel falar */
  inicial: RascunhoPrevia;
}

export function PreviaViva({ linha, inicial }: Props) {
  const [rascunho, setRascunho] = useState<RascunhoPrevia>(inicial);
  const [foco, setFoco] = useState<{ foco: FocoPrevia | null; vez: number }>({ foco: null, vez: 0 });

  useEffect(() => {
    const ouvir = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== window.parent) return;
      const msg = lerMensagemRascunho(e.data);
      if (!msg) return;
      setRascunho({ ...msg.rascunho, loja: { ...inicial.loja, ...msg.rascunho.loja } });
      setFoco((atual) => (atual.vez === msg.vezFoco ? atual : { foco: msg.foco, vez: msg.vezFoco }));
    };
    window.addEventListener('message', ouvir);
    // Avisa o painel que já dá para mandar o rascunho.
    if (window.parent !== window) window.parent.postMessage({ tipo: MSG_PRONTA }, window.location.origin);
    return () => window.removeEventListener('message', ouvir);
  }, [inicial]);

  const salvo = useMemo(() => validarCardapio(linha).cardapio, [linha]);
  // Rascunho que não fecha (ex.: dado fora do formato) não quebra a prévia: mostra o salvo.
  const cardapio = useMemo(() => {
    const montado = validarCardapio(aplicarRascunho(linha, rascunho)).cardapio;
    return montado ? aplicarFotos(montado, rascunho) : salvo;
  }, [linha, rascunho, salvo]);

  // O tema só é recalculado quando as cores mudam (não a cada letra digitada).
  const principal = cardapio?.loja.cores.principal;
  const destaque = cardapio?.loja.cores.destaque ?? null;
  const tema = useMemo(() => (principal ? montarTema({ principal, destaque }) : null), [principal, destaque]);
  if (!cardapio || !tema) return <p style={{ padding: 24 }}>Não foi possível montar a prévia.</p>;

  return (
    <>
      <EstiloTema tema={tema} loja estilo={cardapio.loja.estilo} />
      <PaginaCardapio cardapio={cardapio} tema={tema} previa>
        <ControleFoco foco={foco.foco} vez={foco.vez} />
      </PaginaCardapio>
    </>
  );
}
