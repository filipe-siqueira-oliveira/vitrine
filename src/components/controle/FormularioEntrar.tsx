'use client';
/**
 * Login. Lojistas entram com e-mail e senha (criados por você com `npm run lojista`).
 * Você (administrador) também pode receber um link mágico no e-mail, sem senha.
 */
import { KeyRound, Mail, MailCheck } from 'lucide-react';
import { useState } from 'react';
import styled from 'styled-components';
import { BotaoTema, Button } from '@/components/ui';
import { Campo, Input, InputSenha } from '@/components/ui/antd';
import { clienteLinkMagico, clienteNavegador } from '@/data/supabase/navegador';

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
  .nota { font-size: ${({ theme }) => theme.texto.sm}; }
  form { display: grid; gap: 14px; }
  .trocar { justify-self: center; }
`;

type Modo = 'senha' | 'link' | 'link-enviado';

interface Props {
  erroLink: boolean;
  /** Para onde ir depois de entrar com senha */
  destino: string;
}

export function FormularioEntrar({ erroLink, destino }: Props) {
  const [modo, setModo] = useState<Modo>(erroLink ? 'link' : 'senha');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(erroLink ? 'O link expirou ou já foi usado. Peça um novo abaixo.' : null);

  const emailValido = () => /^\S+@\S+\.\S+$/.test(email.trim());

  const entrarComSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailValido()) return setErro('Digite um e-mail válido.');
    if (!senha) return setErro('Digite sua senha.');
    setEnviando(true);
    setErro(null);
    const { error } = await clienteNavegador().auth.signInWithPassword({ email: email.trim(), password: senha });
    if (error) {
      setEnviando(false);
      if (error.status === 429) return setErro('Muitas tentativas seguidas. Espere um minuto e tente de novo.');
      if (error.code === 'invalid_credentials' || error.status === 400) return setErro('E-mail ou senha incorretos.');
      return setErro('Não foi possível entrar agora. Confira sua internet e tente de novo.');
    }
    // Recarrega a página inteira para o servidor já enxergar o login (cookies).
    window.location.replace(destino);
  };

  const pedirLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailValido()) return setErro('Digite um e-mail válido.');
    setEnviando(true);
    setErro(null);
    const { error } = await clienteLinkMagico().auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/concluir` },
    });
    setEnviando(false);
    if (error?.code === 'over_email_send_rate_limit') {
      // O e-mail gratuito do Supabase manda poucos e-mails por hora para o projeto inteiro.
      return setErro('O envio de e-mails chegou ao limite por agora. Espere alguns minutos (pode levar até 1 hora) ou entre com senha.');
    }
    if (error?.status === 429) return setErro('Muitas tentativas seguidas. Espere um minuto e tente de novo.');
    // Por segurança, a mesma mensagem aparece mesmo se o e-mail não tiver acesso.
    setModo('link-enviado');
  };

  const irPara = (novo: Modo) => {
    setErro(null);
    setModo(novo);
  };

  return (
    <Tela>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <BotaoTema variante="fantasma" />
      </div>
      <Cartao>
        {modo === 'link-enviado' && (
          <>
            <span className="simbolo" aria-hidden>
              <MailCheck size={26} />
            </span>
            <h1>Confira seu e-mail</h1>
            <p>
              Se <strong>{email.trim()}</strong> tiver acesso ao controle, você vai receber um link para entrar. Pode abrir
              em qualquer aparelho. O link vale por 1 hora e só funciona uma vez.
            </p>
            <Button variante="secundario" onClick={() => irPara('link')}>
              Usar outro e-mail
            </Button>
          </>
        )}

        {modo === 'senha' && (
          <>
            <span className="simbolo" aria-hidden>
              <KeyRound size={26} />
            </span>
            <h1>Entrar</h1>
            <p>Use o e-mail e a senha que você recebeu para editar seu cardápio.</p>
            {erro && (
              <p className="erro" role="alert">
                {erro}
              </p>
            )}
            <form onSubmit={entrarComSenha} noValidate>
              <Campo rotulo="E-mail" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
              </Campo>
              <Campo rotulo="Senha" htmlFor="senha">
                <InputSenha id="senha" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
              </Campo>
              <Button type="submit" tamanho="lg" bloco carregando={enviando}>
                Entrar
              </Button>
            </form>
            <p className="nota">Esqueceu a senha? Peça uma nova para quem criou seu acesso.</p>
            <Button className="trocar" variante="fantasma" tamanho="sm" icone={<Mail size={16} />} onClick={() => irPara('link')}>
              Receber link de acesso por e-mail
            </Button>
          </>
        )}

        {modo === 'link' && (
          <>
            <span className="simbolo" aria-hidden>
              <Mail size={26} />
            </span>
            <h1>Entrar com link</h1>
            <p>Digite seu e-mail e enviaremos um link de acesso. Não precisa de senha.</p>
            <p className="nota">O link por e-mail é para o administrador. Lojistas entram com a senha que receberam.</p>
            {erro && (
              <p className="erro" role="alert">
                {erro}
              </p>
            )}
            <form onSubmit={pedirLink} noValidate>
              <Campo rotulo="E-mail" htmlFor="email">
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@email.com"
                />
              </Campo>
              <Button type="submit" tamanho="lg" bloco carregando={enviando}>
                Enviar link de acesso
              </Button>
            </form>
            <Button className="trocar" variante="fantasma" tamanho="sm" icone={<KeyRound size={16} />} onClick={() => irPara('senha')}>
              Entrar com senha
            </Button>
          </>
        )}
      </Cartao>
    </Tela>
  );
}
