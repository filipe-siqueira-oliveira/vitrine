'use client';
/**
 * Navegação rápida entre categorias. Fica fixa no topo ao rolar e acompanha a seção
 * visível. Os botões são links (#categoria), então funcionam mesmo sem JavaScript.
 */
import { useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import type { Secao } from '@/domain/tipos';
import { useEstilo } from '@/state/pedido/ContextoPedido';
import { Container } from './Container';

const Barra = styled.nav<{ $fixa: boolean; $elegante: boolean }>`
  position: sticky;
  top: 0;
  z-index: ${({ theme }) => theme.z.nav};
  margin-top: 16px;
  background: ${({ theme }) => theme.cor.fundo};
  box-shadow: ${({ $fixa, $elegante, theme }) =>
    $fixa ? `0 1px 0 ${theme.cor.borda}, 0 8px 20px -16px ${theme.cor.sombra}` : $elegante ? `0 1px 0 ${theme.cor.borda}` : 'none'};
  transition: box-shadow ${({ theme }) => theme.duracao.media};
`;

const Lista = styled.ul<{ $elegante: boolean }>`
  display: flex;
  gap: 6px;
  height: ${({ theme }) => theme.altura.nav};
  align-items: center;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  /* Some suavemente nas bordas para indicar que dá para rolar */
  mask: linear-gradient(90deg, transparent 0, #000 12px, #000 calc(100% - 24px), transparent 100%);
  padding: 0 12px;
  margin: 0 -12px;

  a {
    display: inline-flex;
    align-items: center;
    height: 40px;
    padding: 0 16px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    white-space: nowrap;
    text-decoration: none;
    font-weight: 600;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    transition: background ${({ theme }) => theme.duracao.rapida}, color ${({ theme }) => theme.duracao.rapida};
  }

  a[aria-current='true'] {
    background: ${({ theme }) => theme.cor.texto};
    color: ${({ theme }) => theme.cor.fundo};
  }

  ${({ theme }) => theme.mq.mouse} {
    a:not([aria-current='true']):hover { background: ${({ theme }) => theme.cor.superficieAfundada}; }
  }

  /* Elegante: só texto, com um traço embaixo da categoria atual */
  ${({ $elegante, theme }) =>
    $elegante &&
    css`
      gap: 22px;
      a {
        height: ${theme.altura.nav};
        padding: 0;
        border-radius: 0;
        font-weight: 550;
        box-shadow: inset 0 -2px 0 transparent;
        transition: color ${theme.duracao.rapida}, box-shadow ${theme.duracao.rapida};
      }
      a[aria-current='true'] {
        background: none;
        color: ${theme.cor.texto};
        box-shadow: inset 0 -2px 0 ${theme.cor.texto};
      }
      ${theme.mq.mouse} {
        a:not([aria-current='true']):hover { background: none; color: ${theme.cor.texto}; }
      }
    `}
`;

export function NavCategorias({ secoes }: { secoes: Secao[] }) {
  const elegante = useEstilo() === 'elegante';
  const [ativa, setAtiva] = useState(secoes[0]?.id);
  const [fixa, setFixa] = useState(false);
  const barraRef = useRef<HTMLElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);

  // Descobre a seção visível (a última cujo topo já passou da barra)
  useEffect(() => {
    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      const barra = barraRef.current;
      if (!barra) return;
      const limite = barra.getBoundingClientRect().height + 12;
      setFixa(barra.getBoundingClientRect().top <= 0.5);
      let atual = secoes[0]?.id;
      for (const s of secoes) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= limite) atual = s.id;
      }
      // No fim da página, a última seção fica ativa
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) atual = secoes[secoes.length - 1]?.id;
      setAtiva(atual);
    };
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', aoRolar);
    return () => {
      window.removeEventListener('scroll', aoRolar);
      window.removeEventListener('resize', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, [secoes]);

  // Mantém o botão ativo visível na barra
  useEffect(() => {
    const lista = listaRef.current;
    const link = lista?.querySelector<HTMLAnchorElement>(`a[href="#${ativa}"]`);
    if (!lista || !link) return;
    const alvo = link.offsetLeft - lista.clientWidth / 2 + link.clientWidth / 2;
    lista.scrollTo({ left: alvo, behavior: 'smooth' });
  }, [ativa]);

  return (
    <Barra ref={barraRef} $fixa={fixa} $elegante={elegante} aria-label="Categorias do cardápio">
      <Container>
        <Lista ref={listaRef} $elegante={elegante}>
          {secoes.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={ativa === s.id ? 'true' : undefined} onClick={() => setAtiva(s.id)}>
                {s.titulo}
              </a>
            </li>
          ))}
        </Lista>
      </Container>
    </Barra>
  );
}
