'use client';
/** Lista de lojas para quem edita mais de uma (ou mensagem de "sem acesso"). */
import { ChevronRight, LayoutDashboard, LogOut } from 'lucide-react';
import Link from 'next/link';
import styled from 'styled-components';
import { sair } from '@/app/(painel)/controle/acoes';
import { BotaoTema, Button, IconButton } from '@/components/ui';
import { PaginaPainel } from './EstruturaLojista';

const Topo = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 20px;

  h1 {
    font-size: clamp(1.9rem, 8vw, 2.4rem);
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1;
  }
  p { margin-top: 6px; color: ${({ theme }) => theme.cor.textoSuave}; font-size: ${({ theme }) => theme.texto.sm}; }
  .acoes { display: flex; gap: 6px; }
  form { display: contents; }
`;

const Lista = styled.ul`
  display: grid;
  gap: 8px;

  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 60px;
    padding: 12px 16px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficie};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
    color: inherit;
    text-decoration: none;
    font-weight: 650;
  }
  .slug { display: block; font-weight: 450; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

const Vazio = styled.div`
  display: grid;
  gap: 16px;
  justify-items: start;
  p { color: ${({ theme }) => theme.cor.textoSuave}; }
`;

interface Props {
  lojas: { slug: string; nome: string }[];
  admin: boolean;
  email: string;
}

export function EscolherLoja({ lojas, admin, email }: Props) {
  return (
    <PaginaPainel>
      <Topo>
        <div>
          <h1>{lojas.length ? 'Escolha a loja' : 'Sem lojas'}</h1>
          <p>Entrou como {email}</p>
        </div>
        <div className="acoes">
          {admin && (
            <IconButton href="/controle" rotulo="Ir para o controle" variante="fantasma">
              <LayoutDashboard size={20} />
            </IconButton>
          )}
          <BotaoTema variante="fantasma" />
          <form action={sair}>
            <IconButton type="submit" rotulo="Sair" variante="fantasma">
              <LogOut size={20} />
            </IconButton>
          </form>
        </div>
      </Topo>

      {lojas.length ? (
        <Lista>
          {lojas.map((l) => (
            <li key={l.slug}>
              <Link href={`/minha-loja/${l.slug}`}>
                <span>
                  {l.nome}
                  <span className="slug">/{l.slug}</span>
                </span>
                <ChevronRight size={20} aria-hidden />
              </Link>
            </li>
          ))}
        </Lista>
      ) : (
        <Vazio>
          <p>Esta conta ainda não edita nenhuma loja. Peça para quem criou seu acesso liberar a sua.</p>
          <form action={sair}>
            <Button type="submit" variante="secundario">
              Sair e entrar com outra conta
            </Button>
          </form>
        </Vazio>
      )}
    </PaginaPainel>
  );
}
