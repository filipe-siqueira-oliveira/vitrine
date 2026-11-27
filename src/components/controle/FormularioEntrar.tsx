'use client';
/** Login do controle por link mágico no e-mail (sem senha). */
import { Mail, MailCheck } from 'lucide-react';
import { useState } from 'react';
import styled from 'styled-components';
import { BotaoTema, Button } from '@/components/ui';
import { Campo, Input } from '@/components/ui/antd';
import { clienteLinkMagico } from '@/data/supabase/navegador';

const Tela = styled.main`
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto 1fr;
  padding: 16px max(20px, env(safe-area-inset-left)) 32px;
`;

const Cartao = styled.div`
  align-self: center;
  justify-self: center;
  width: min(100%, 26rem);
  display: grid;
  gap: 18px;

  .simbolo {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    border-radius: 18px;
    background: ${({ theme }) => theme.cor.destaqueSuave};
    color: ${({ theme }) => theme.cor.destaqueTexto};
  }
  h1 {
    font-size: ${({ theme }) => theme.texto.xxl};
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1;
  }
  p { color: ${({ theme }) => theme.cor.textoSuave}; }
  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; }
  form { display: grid; gap: 14px; }
`;

export function FormularioEntrar({ erroLink }: { erroLink: boolean }) {
  const [email, setEmail] = useState('');
  const [estado, setEstado] = useState<'inicio' | 'enviando' | 'enviado'>('inicio');
  const [erro, setErro] = useState<string | null>(erroLink ? 'O link expirou ou já foi usado. Peça um novo abaixo.' : null);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErro('Digite um e-mail válido.');
      return;
    }
    setEstado('enviando');
    setErro(null);
    const { error } = await clienteLinkMagico().auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/concluir` },
    });
    if (error?.status === 429) {
      setEstado('inicio');
      setErro('Muitas tentativas seguidas. Espere um minuto e tente de novo.');
      return;
    }
    // Por segurança, a mesma mensagem aparece mesmo se o e-mail não tiver acesso.
    setEstado('enviado');
  };

  return (
    <Tela>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <BotaoTema variante="fantasma" />
      </div>
      <Cartao>
        {estado === 'enviado' ? (
          <>
            <span className="simbolo" aria-hidden>
              <MailCheck size={26} />
            </span>
            <h1>Confira seu e-mail</h1>
            <p>
              Se <strong>{email.trim()}</strong> tiver acesso ao controle, você vai receber um link para entrar. Pode abrir
              em qualquer aparelho. O link vale por 1 hora e só funciona uma vez.
            </p>
            <Button variante="secundario" onClick={() => setEstado('inicio')}>
              Usar outro e-mail
            </Button>
          </>
        ) : (
          <>
            <span className="simbolo" aria-hidden>
              <Mail size={26} />
            </span>
            <h1>Entrar no controle</h1>
            <p>Digite seu e-mail e enviaremos um link de acesso. Não precisa de senha.</p>
            {erro && (
              <p className="erro" role="alert">
                {erro}
              </p>
            )}
            <form onSubmit={enviar} noValidate>
              <Campo rotulo="E-mail" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
              </Campo>
              <Button type="submit" tamanho="lg" bloco carregando={estado === 'enviando'}>
                Enviar link de acesso
              </Button>
            </form>
          </>
        )}
      </Cartao>
    </Tela>
  );
}
