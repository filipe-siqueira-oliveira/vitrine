'use client';
/**
 * Aviso de "alterações não salvas" no painel do lojista.
 *
 * Cada formulário avisa se tem mudança ainda não salva (useAvisarSeSair). Enquanto tiver:
 * - trocar de aba, trocar de loja ou sair pergunta antes: "Sair sem salvar?";
 * - fechar ou recarregar a página mostra o aviso do próprio navegador.
 * As janelas de edição (item, categoria) perguntam ao fechar, com o ConfirmarDescarte.
 */
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Confirmacao } from '@/components/ui/antd';

interface Pendencias {
  marcar: (chave: string, pendente: boolean) => void;
  /** Tem algo não salvo agora? */
  tem: () => boolean;
  /** Faz a ação na hora, ou pergunta antes se algo não foi salvo */
  pedirParaSair: (acao: () => void) => void;
}

const Contexto = createContext<Pendencias | null>(null);

/** Pergunta usada em todo o painel quando a pessoa vai sair com algo sem salvar. */
export function ConfirmarDescarte({ aberto, aoSair, aoFicar }: { aberto: boolean; aoSair: () => void; aoFicar: () => void }) {
  return (
    <Confirmacao
      aberto={aberto}
      titulo="Sair sem salvar?"
      texto="Você mudou coisas que ainda não foram salvas. Se sair agora, essas mudanças se perdem."
      textoConfirmar="Sair sem salvar"
      textoCancelar="Continuar editando"
      perigo
      aoConfirmar={aoSair}
      aoCancelar={aoFicar}
    />
  );
}

export function ProvedorPendencias({ children }: { children: ReactNode }) {
  const pendentes = useRef(new Set<string>());
  const [saida, setSaida] = useState<{ acao: () => void } | null>(null);

  // Fechar a aba ou recarregar: o navegador mostra o aviso dele.
  useEffect(() => {
    const avisar = (e: BeforeUnloadEvent) => {
      if (!pendentes.current.size) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', avisar);
    return () => window.removeEventListener('beforeunload', avisar);
  }, []);

  const valor = useMemo<Pendencias>(
    () => ({
      marcar: (chave, pendente) => {
        if (pendente) pendentes.current.add(chave);
        else pendentes.current.delete(chave);
      },
      tem: () => pendentes.current.size > 0,
      pedirParaSair: (acao) => {
        if (pendentes.current.size) setSaida({ acao });
        else acao();
      },
    }),
    [],
  );

  return (
    <Contexto.Provider value={valor}>
      {children}
      <ConfirmarDescarte
        aberto={saida !== null}
        aoSair={() => {
          const acao = saida?.acao;
          pendentes.current.clear();
          setSaida(null);
          acao?.();
        }}
        aoFicar={() => setSaida(null)}
      />
    </Contexto.Provider>
  );
}

/** O formulário avisa se tem mudança não salva. */
export function useAvisarSeSair(pendente: boolean) {
  const ctx = useContext(Contexto);
  const chave = useId();
  useEffect(() => {
    ctx?.marcar(chave, pendente);
    return () => ctx?.marcar(chave, false);
  }, [ctx, chave, pendente]);
}

/** Para botões que saem da tela (ex.: "Sair"): faz a ação ou pergunta antes. */
export function usePedirParaSair() {
  const ctx = useContext(Contexto);
  return useCallback((acao: () => void) => (ctx ? ctx.pedirParaSair(acao) : acao()), [ctx]);
}

/** Link do painel que pergunta antes de sair se algo não foi salvo. */
export function LinkPainel({ href, ...resto }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const ctx = useContext(Contexto);
  return (
    <Link
      href={href}
      {...resto}
      onNavigate={(e) => {
        if (!ctx?.tem()) return;
        e.preventDefault();
        ctx.pedirParaSair(() => router.push(href));
      }}
    />
  );
}
