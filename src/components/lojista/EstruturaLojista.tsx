'use client';
/**
 * Moldura do painel do lojista: nome da loja, situação, atalhos, as abas e, embaixo delas,
 * uma frase dizendo para que serve a aba aberta. Trocar de aba (ou sair) com algo não salvo
 * pergunta antes.
 */
import { ExternalLink, House, LayoutList, LogOut, MessageCircle, Palette, ShoppingBag, Store } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useRef, type ReactNode } from 'react';
import styled from 'styled-components';
import { sair } from '@/app/(painel)/controle/acoes';
import { Avisos, BotaoTema, IconButton } from '@/components/ui';
import { LinkPainel, ProvedorPendencias, usePedirParaSair } from './AlteracoesPendentes';

export const PaginaPainel = styled.main`
  max-width: 760px;
  margin: 0 auto;
  padding: 16px max(16px, env(safe-area-inset-left)) calc(96px + env(safe-area-inset-bottom));

  ${({ theme }) => theme.mq.tablet} { padding: 24px 32px 96px; }
  /* No computador a prévia do cardápio fica ao lado do conteúdo. */
  ${({ theme }) => theme.mq.desktop} { max-width: 1160px; }
`;

const Topo = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;

  h1 {
    font-size: clamp(1.75rem, 7vw, 2.4rem);
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1.02;
    overflow-wrap: anywhere;
  }
  .acoes { display: flex; gap: 6px; align-items: center; flex-shrink: 0; }
  form { display: contents; }
`;

const Situacao = styled.p<{ $tom: 'sucesso' | 'perigo' | 'aviso' }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  margin-top: 8px;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.cor.textoSuave};

  .estado { display: inline-flex; align-items: center; gap: 6px; font-weight: 650; color: ${({ theme }) => theme.cor.texto}; }
  .estado::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: ${({ $tom, theme }) => theme.cor[$tom]};
  }
  a { display: inline-flex; align-items: center; gap: 4px; color: inherit; font-weight: 600; text-underline-offset: 3px; }
`;

/* No celular as abas quebram em duas linhas (cada linha ocupa a largura toda). */
const Abas = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 20px 0 18px;
  padding: 4px;
  border-radius: 22px;
  background: ${({ theme }) => theme.cor.superficieAfundada};

  a {
    flex: 1 1 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 40px;
    padding: 0 10px;
    border-radius: ${({ theme }) => theme.raio.pilula};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 650;
    color: ${({ theme }) => theme.cor.textoSuave};
    text-decoration: none;
    white-space: nowrap;
  }
  a[aria-current='page'] {
    background: ${({ theme }) => theme.cor.superficieElevada};
    color: ${({ theme }) => theme.cor.texto};
    box-shadow: 0 1px 3px ${({ theme }) => theme.cor.sombra};
  }
`;

/** Para que serve a aba aberta. */
const ParaQueServe = styled.p`
  margin: -6px 0 18px;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.cor.textoSuave};
  max-width: 62ch;
`;

const ForaDoAr = styled.p`
  margin-top: 14px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: color-mix(in srgb, ${({ theme }) => theme.cor.perigo} 10%, transparent);
  font-size: ${({ theme }) => theme.texto.sm};
`;

interface Props {
  loja: { slug: string; nome: string; demonstracao: boolean };
  situacao: string;
  admin: boolean;
  children: ReactNode;
}

/** Sair da conta: pergunta antes se algo não foi salvo. */
function BotaoSair() {
  const form = useRef<HTMLFormElement>(null);
  const pedirParaSair = usePedirParaSair();
  // Depois de confirmar, o envio de novo passa direto.
  const confirmado = useRef(false);
  return (
    <form
      ref={form}
      action={sair}
      onSubmit={(e) => {
        if (confirmado.current) return;
        e.preventDefault();
        pedirParaSair(() => {
          confirmado.current = true;
          form.current?.requestSubmit();
        });
      }}
    >
      <IconButton type="submit" rotulo="Sair" variante="fantasma">
        <LogOut size={20} />
      </IconButton>
    </form>
  );
}

export function EstruturaLojista({ loja, situacao, admin, children }: Props) {
  const caminho = usePathname();
  const base = `/minha-loja/${loja.slug}`;
  const abas = [
    { href: base, rotulo: 'Início', icone: House, serve: 'Seu link para divulgar, o que ainda falta preencher e onde mudar cada coisa.' },
    {
      href: `${base}/itens`,
      rotulo: 'Itens',
      icone: ShoppingBag,
      serve: 'Tudo o que você vende. Toque num item para mudar preço, foto, descrição, promoção ou opções. A chave da direita marca esgotado na hora.',
    },
    { href: `${base}/categorias`, rotulo: 'Categorias', icone: LayoutList, serve: 'As seções do cardápio (ex.: Lanches, Bebidas) e a ordem em que aparecem.' },
    {
      href: `${base}/dados`,
      rotulo: 'Dados da loja',
      icone: Store,
      serve: 'Logo, nome, horário e endereço, o WhatsApp que recebe os pedidos, entrega e pagamento.',
    },
    { href: `${base}/aparencia`, rotulo: 'Aparência', icone: Palette, serve: 'Estilo, cores e o jeito que o cliente faz o pedido.' },
    {
      href: `${base}/mensagens`,
      rotulo: 'Mensagens e textos',
      icone: MessageCircle,
      serve: 'As mensagens que chegam no seu WhatsApp e as perguntas que o cliente responde ao pedir.',
    },
  ];
  const atual = abas.find((a) => a.href === caminho);
  const noAr = situacao === 'ativa';

  return (
    <ProvedorPendencias>
      <PaginaPainel>
        <Topo>
          <div>
            <h1>{loja.nome}</h1>
            <Situacao $tom={!noAr ? 'perigo' : loja.demonstracao ? 'aviso' : 'sucesso'}>
              <span className="estado">{!noAr ? 'Fora do ar' : loja.demonstracao ? 'Prévia (fora do Google)' : 'No ar'}</span>
              <a href={`/${loja.slug}`} target="_blank" rel="noopener">
                Ver meu cardápio <ExternalLink size={14} aria-hidden />
              </a>
            </Situacao>
          </div>
          <div className="acoes">
            {admin && (
              <IconButton href="/minha-loja" rotulo="Trocar de loja" variante="fantasma">
                <Store size={20} />
              </IconButton>
            )}
            <BotaoTema variante="fantasma" />
            <BotaoSair />
          </div>
        </Topo>

        {!noAr && (
          <ForaDoAr role="status">
            Seu cardápio está fora do ar no momento: quem abrir o link vê “cardápio indisponível”. Você pode continuar
            editando. Para voltar ao ar, fale com quem criou seu acesso.
          </ForaDoAr>
        )}

        <Abas aria-label="Seções do painel">
          {abas.map((a) => (
            <LinkPainel key={a.href} href={a.href} aria-current={a === atual ? 'page' : undefined}>
              <a.icone size={16} aria-hidden />
              {a.rotulo}
            </LinkPainel>
          ))}
        </Abas>
        {atual && <ParaQueServe>{atual.serve}</ParaQueServe>}

        {children}
        {/* No alto: embaixo ficam o botão "Ver como fica" e as barras de salvar */}
        <Avisos noTopo />
      </PaginaPainel>
    </ProvedorPendencias>
  );
}
