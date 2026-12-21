'use client';
/**
 * Arrastar para mudar a ordem de uma lista, com o dedo ou o mouse, pela alça (⋮⋮) de cada
 * linha. As outras linhas abrem espaço enquanto arrasta; ao soltar, avisa de onde para onde.
 * Perto da borda da tela, a página rola sozinha. As setas continuam para quem usa teclado.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as EventoPonteiro } from 'react';

interface Medidas {
  de: number;
  /** Topo e altura de cada linha, na página (não na tela) */
  linhas: { topo: number; altura: number }[];
  inicioY: number;
  ultimoY: number;
  pointerId: number;
  quadro: number;
}

/** Até onde a linha pode ir e em que posição ela cairia. */
function calcular(m: Medidas) {
  const atual = m.ultimoY + window.scrollY;
  const arrastada = m.linhas[m.de];
  const primeira = m.linhas[0];
  const ultima = m.linhas[m.linhas.length - 1];
  const min = primeira.topo - arrastada.topo;
  const max = ultima.topo + ultima.altura - (arrastada.topo + arrastada.altura);
  const dy = Math.min(max, Math.max(min, atual - m.inicioY));
  const centro = arrastada.topo + arrastada.altura / 2 + dy;
  const para = m.linhas.filter((l, i) => i !== m.de && l.topo + l.altura / 2 < centro).length;
  return { dy, para };
}

const BORDA = 72;

export function useArrastar<T extends HTMLElement>(aoSoltar: (de: number, para: number) => void) {
  const lista = useRef<T>(null);
  const medidas = useRef<Medidas | null>(null);
  const [arrasto, setArrasto] = useState<{ de: number; para: number; dy: number; altura: number } | null>(null);

  useEffect(() => () => cancelAnimationFrame(medidas.current?.quadro ?? 0), []);

  const atualizar = () => {
    const m = medidas.current;
    if (!m) return;
    const { dy, para } = calcular(m);
    setArrasto((a) => (a && a.dy === dy && a.para === para ? a : { de: m.de, para, dy, altura: m.linhas[m.de].altura }));
  };

  // Rola a página quando o dedo chega perto da borda de cima ou de baixo.
  const rolar = () => {
    const m = medidas.current;
    if (!m) return;
    const y = m.ultimoY;
    const passo = y < BORDA ? -Math.ceil((BORDA - y) / 6) : y > window.innerHeight - BORDA ? Math.ceil((y - window.innerHeight + BORDA) / 6) : 0;
    if (passo) {
      window.scrollBy(0, passo);
      atualizar();
    }
    m.quadro = requestAnimationFrame(rolar);
  };

  const terminar = (soltar: boolean) => {
    const m = medidas.current;
    if (!m) return;
    cancelAnimationFrame(m.quadro);
    medidas.current = null;
    const { para } = calcular(m);
    setArrasto(null);
    if (soltar && para !== m.de) aoSoltar(m.de, para);
  };

  /** Propriedades da alça da linha `indice`. */
  const alca = (indice: number) => ({
    onPointerDown(e: EventoPonteiro<HTMLElement>) {
      if (e.button !== 0 || medidas.current || !lista.current) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      const linhas = [...lista.current.children].map((el) => {
        const r = el.getBoundingClientRect();
        return { topo: r.top + window.scrollY, altura: r.height };
      });
      medidas.current = { de: indice, linhas, inicioY: e.clientY + window.scrollY, ultimoY: e.clientY, pointerId: e.pointerId, quadro: 0 };
      setArrasto({ de: indice, para: indice, dy: 0, altura: linhas[indice].altura });
      medidas.current.quadro = requestAnimationFrame(rolar);
    },
    onPointerMove(e: EventoPonteiro<HTMLElement>) {
      const m = medidas.current;
      if (!m || e.pointerId !== m.pointerId) return;
      m.ultimoY = e.clientY;
      atualizar();
    },
    onPointerUp: () => terminar(true),
    onPointerCancel: () => terminar(false),
  });

  /** Deslocamento de cada linha enquanto arrasta (a arrastada segue o dedo, as outras abrem espaço). */
  const estilo = (indice: number): CSSProperties | undefined => {
    if (!arrasto) return undefined;
    const { de, para, dy, altura } = arrasto;
    if (indice === de) {
      return {
        transform: `translateY(${dy}px)`,
        position: 'relative',
        zIndex: 2,
        background: 'var(--c-superficie-elevada)',
        boxShadow: '0 10px 28px -10px rgb(0 0 0 / 0.35)',
      };
    }
    let desloca = 0;
    if (de < para && indice > de && indice <= para) desloca = -altura;
    if (de > para && indice >= para && indice < de) desloca = altura;
    return { transform: desloca ? `translateY(${desloca}px)` : undefined, transition: 'transform 160ms ease' };
  };

  return { lista, alca, estilo, arrastando: arrasto?.de ?? null };
}

/** Move um elemento de uma posição para outra (sem mudar a lista original). */
export function mover<T>(lista: readonly T[], de: number, para: number): T[] {
  const nova = [...lista];
  const [item] = nova.splice(de, 1);
  nova.splice(para, 0, item);
  return nova;
}
