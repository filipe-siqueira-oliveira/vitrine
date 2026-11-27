'use client';
/**
 * Avisos rápidos ("Adicionado ao pedido"). Leve, sem antd.
 * Use `mostrarAviso('texto')` de qualquer lugar e coloque <Avisos /> uma vez na página.
 */
import { CircleCheck } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import styled, { keyframes } from 'styled-components';

type EstadoAviso = { id: number; texto: string } | null;

let atual: EstadoAviso = null;
let temporizador: ReturnType<typeof setTimeout> | undefined;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export function mostrarAviso(texto: string, duracaoMs = 2400) {
  atual = { id: Date.now(), texto };
  avisar();
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    atual = null;
    avisar();
  }, duracaoMs);
}

const entrar = keyframes`
  from { opacity: 0; transform: translateY(12px) scale(0.96); }
  to { opacity: 1; transform: none; }
`;

const Regiao = styled.div<{ $acimaDaBarra: boolean }>`
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(env(safe-area-inset-bottom) + ${({ $acimaDaBarra }) => ($acimaDaBarra ? '88px' : '24px')});
  z-index: ${({ theme }) => theme.z.toast};
  display: flex;
  justify-content: center;
  pointer-events: none;
  padding: 0 16px;
`;

const Bolha = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 10px 16px 10px 12px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  background: ${({ theme }) => theme.cor.texto};
  color: ${({ theme }) => theme.cor.fundo};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: 600;
  box-shadow: 0 10px 30px -10px ${({ theme }) => theme.cor.sombra};
  animation: ${entrar} ${({ theme }) => theme.duracao.media} ${({ theme }) => theme.curva.mola};

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

function assinar(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

export function Avisos({ acimaDaBarra = false }: { acimaDaBarra?: boolean }) {
  const aviso = useSyncExternalStore(
    assinar,
    () => atual,
    () => null,
  );
  return (
    <Regiao $acimaDaBarra={acimaDaBarra} role="status" aria-live="polite">
      {aviso && (
        <Bolha key={aviso.id}>
          <CircleCheck size={18} aria-hidden />
          <span>{aviso.texto}</span>
        </Bolha>
      )}
    </Regiao>
  );
}
