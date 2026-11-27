'use client';
/**
 * Recebe o link mágico. O Supabase devolve a sessão no fim do endereço (#access_token=...);
 * aqui ela é guardada em cookies e você segue para o /controle.
 */
import { LoaderCircle, MailX } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PaginaNeutra } from '@/components/neutro/PaginaNeutra';
import { Button } from '@/components/ui';
import { clienteNavegador } from '@/data/supabase/navegador';

export function ConcluirEntrada() {
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const dados = new URLSearchParams(window.location.hash.slice(1));
    // Tira os dados do endereço (não ficam no histórico do navegador)
    window.history.replaceState(null, '', window.location.pathname);
    const accessToken = dados.get('access_token');
    const refreshToken = dados.get('refresh_token');

    if (!accessToken || !refreshToken) {
      const motivo = dados.get('error_code') ?? new URLSearchParams(window.location.search).get('error_code');
      queueMicrotask(() =>
        setErro(motivo === 'otp_expired' ? 'Este link expirou ou já foi usado.' : 'Não foi possível entrar com este link.'),
      );
      return;
    }

    clienteNavegador()
      .auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        if (error) setErro('Não foi possível entrar com este link.');
        else window.location.replace('/controle');
      });
  }, []);

  if (erro) {
    return (
      <PaginaNeutra
        simbolo={<MailX size={26} />}
        titulo="Link inválido"
        texto={`${erro} Peça um novo link de acesso.`}
        acoes={
          <div>
            <Button href="/entrar">Pedir novo link</Button>
          </div>
        }
      />
    );
  }

  return <PaginaNeutra simbolo={<LoaderCircle size={26} />} titulo="Entrando…" texto="Só um instante." />;
}
