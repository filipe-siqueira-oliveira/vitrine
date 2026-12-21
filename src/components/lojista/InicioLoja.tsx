'use client';
/**
 * Aba "Início" do painel: o link do cardápio para divulgar (copiar, compartilhar, abrir), o
 * que ainda falta preencher, como está o cardápio hoje e onde mudar cada coisa.
 */
import { ArrowRight, CheckCircle2, Circle, Copy, ExternalLink, Share2 } from 'lucide-react';
import styled from 'styled-components';
import { Button, mostrarAviso } from '@/components/ui';
import { ambiente } from '@/config/ambiente';
import type { CategoriaEditavel, ItemEditavel, LojaEditavel } from '@/data/repositorios/lojista';
import { pendenciasDaLoja, resumoItens, type AbaPainel } from '@/domain/painel';
import { versaoDe } from '@/lib/previa';
import { LinkPainel } from './AlteracoesPendentes';
import { ComPrevia } from './ComPrevia';

const Secao = styled.section`
  display: grid;
  gap: 14px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  & + & { margin-top: 14px; }
  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -8px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  /* Botões do mesmo tamanho: um por linha no celular pequeno, lado a lado quando cabe */
  .botoes { display: flex; flex-wrap: wrap; gap: 8px; }
  .botoes > * { flex: 1 1 150px; }
`;

const Endereco = styled.p`
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.raio.medio};
  background: ${({ theme }) => theme.cor.superficieAfundada};
  font-weight: 650;
  overflow-wrap: anywhere;
  user-select: all;
`;

const Progresso = styled.div`
  display: grid;
  gap: 6px;
  font-size: ${({ theme }) => theme.texto.sm};
  color: ${({ theme }) => theme.cor.textoSuave};

  .barra { height: 8px; border-radius: 99px; background: ${({ theme }) => theme.cor.superficieAfundada}; overflow: hidden; }
  .barra span { display: block; height: 100%; border-radius: inherit; background: ${({ theme }) => theme.cor.sucesso}; }
`;

const ListaPendencias = styled.ul`
  display: grid;

  li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px 12px;
    padding: 12px 0;
  }
  /* Celular pequeno: o botão "Fazer" desce para baixo do texto (o texto não fica espremido) */
  @media (max-width: 419px) {
    li { grid-template-columns: auto minmax(0, 1fr); }
    li > a { grid-column: 2; justify-self: start; }
  }
  li + li { border-top: 1px solid ${({ theme }) => theme.cor.borda}; }
  .icone { flex-shrink: 0; color: ${({ theme }) => theme.cor.textoFraco}; }
  .icone[data-feito] { color: ${({ theme }) => theme.cor.sucesso}; }
  .texto { min-width: 0; display: grid; gap: 2px; }
  .titulo { font-weight: 650; }
  li[data-feito] .titulo { color: ${({ theme }) => theme.cor.textoSuave}; font-weight: 600; }
  .detalhe { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

const IrPara = styled(LinkPainel)`
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 40px;
  padding: 0 12px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  background: ${({ theme }) => theme.cor.superficieAfundada};
  color: ${({ theme }) => theme.cor.texto};
  font-size: ${({ theme }) => theme.texto.sm};
  font-weight: 650;
  text-decoration: none;
  white-space: nowrap;
`;

const Numeros = styled.dl`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
  gap: 8px;

  div {
    display: grid;
    align-content: start;
    gap: 2px;
    padding: 10px 12px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
  }
  dt { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  dd { font-size: ${({ theme }) => theme.texto.xl}; font-weight: 800; font-variant-numeric: tabular-nums; }
`;

const Mapa = styled.ul`
  display: grid;

  li + li { border-top: 1px solid ${({ theme }) => theme.cor.borda}; }
  a {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 0;
    color: inherit;
    text-decoration: none;
  }
  .texto { flex: 1; min-width: 0; display: grid; gap: 2px; }
  strong { font-weight: 650; }
  span.oque { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  svg { flex-shrink: 0; opacity: 0.5; }
`;

/** Onde mudar cada coisa (mesma ordem das abas). */
const ONDE_MUDAR: { aba: AbaPainel; nome: string; oque: string }[] = [
  { aba: 'itens', nome: 'Itens', oque: 'Preço, foto, descrição, esgotado, promoção, opções e a ordem dos itens.' },
  { aba: 'categorias', nome: 'Categorias', oque: 'As seções do cardápio (ex.: Lanches, Bebidas) e a ordem delas.' },
  { aba: 'dados', nome: 'Dados da loja', oque: 'Logo, nome, horário, endereço, WhatsApp, entrega, pagamento e senha.' },
  { aba: 'aparencia', nome: 'Aparência', oque: 'Estilo, cores e se o cliente pede pelo carrinho ou direto no WhatsApp.' },
  { aba: 'mensagens', nome: 'Mensagens e textos', oque: 'As mensagens que chegam no seu WhatsApp e as perguntas do pedido.' },
];

interface Props {
  loja: LojaEditavel;
  itens: ItemEditavel[];
  categorias: CategoriaEditavel[];
}

export function InicioLoja({ loja, itens, categorias }: Props) {
  const base = `/minha-loja/${loja.slug}`;
  const url = `${ambiente.siteUrl}/${loja.slug}`;
  const pendencias = pendenciasDaLoja(loja, itens, categorias.length);
  const feitas = pendencias.filter((p) => p.feito).length;
  const faltam = pendencias.filter((p) => !p.feito);
  const numeros = resumoItens(itens);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      mostrarAviso('Link copiado. É só colar onde quiser.');
    } catch {
      mostrarAviso('Não deu para copiar sozinho. Toque e segure no link para copiar.');
    }
  };

  const compartilhar = async () => {
    const texto = `Veja o cardápio de ${loja.nome} e faça seu pedido:`;
    if (navigator.share) {
      try {
        await navigator.share({ title: loja.nome, text: texto, url });
      } catch {
        // A pessoa fechou a janela de compartilhar: nada a fazer.
      }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`, '_blank', 'noopener');
  };

  return (
    <ComPrevia previa={{ loja: loja.slug, versao: versaoDe([loja, itens, categorias]) }}>
      <Secao aria-labelledby="sec-link">
        <h2 id="sec-link">Seu link</h2>
        <p className="sub">
          É o endereço do seu cardápio. Mande para os clientes, coloque na bio do Instagram e na mensagem automática do
          WhatsApp.
        </p>
        <Endereco>{url.replace(/^https?:\/\//, '')}</Endereco>
        <div className="botoes">
          <Button icone={<Copy size={18} />} onClick={copiar}>
            Copiar link
          </Button>
          <Button variante="secundario" icone={<Share2 size={18} />} onClick={compartilhar}>
            Compartilhar
          </Button>
          <Button variante="fantasma" href={`/${loja.slug}`} target="_blank" rel="noopener" iconeFim={<ExternalLink size={16} />}>
            Abrir cardápio
          </Button>
        </div>
      </Secao>

      <Secao aria-labelledby="sec-falta">
        <h2 id="sec-falta">{faltam.length ? 'O que falta' : 'Tudo pronto!'}</h2>
        <p className="sub">
          {faltam.length
            ? 'Complete estes passos para o cardápio ficar bonito e o cliente conseguir pedir sem dúvida.'
            : 'Seu cardápio está completo. Agora é só divulgar o link.'}
        </p>
        <Progresso>
          <span>
            {feitas} de {pendencias.length} prontos
          </span>
          <span className="barra" aria-hidden>
            <span style={{ width: `${Math.round((feitas / Math.max(1, pendencias.length)) * 100)}%` }} />
          </span>
        </Progresso>
        <ListaPendencias>
          {[...faltam, ...pendencias.filter((p) => p.feito)].map((p) => (
            <li key={p.chave} data-feito={p.feito || undefined}>
              {p.feito ? (
                <CheckCircle2 className="icone" data-feito size={22} aria-label="Pronto" />
              ) : (
                <Circle className="icone" size={22} aria-label="Falta" />
              )}
              <span className="texto">
                <span className="titulo">{p.titulo}</span>
                <span className="detalhe">{p.detalhe}</span>
              </span>
              {!p.feito && (
                <IrPara href={`${base}/${p.aba}`} aria-label={`${p.titulo}: ir para ${ONDE_MUDAR.find((o) => o.aba === p.aba)?.nome}`}>
                  Fazer <ArrowRight size={16} aria-hidden />
                </IrPara>
              )}
            </li>
          ))}
        </ListaPendencias>
      </Secao>

      <Secao aria-labelledby="sec-hoje">
        <h2 id="sec-hoje">Seu cardápio agora</h2>
        <Numeros>
          <div>
            <dt>À venda</dt>
            <dd>{numeros.aVenda}</dd>
          </div>
          <div>
            <dt>Esgotados</dt>
            <dd>{numeros.esgotados}</dd>
          </div>
          <div>
            <dt>Em promoção</dt>
            <dd>{numeros.emPromocao}</dd>
          </div>
          {numeros.escondidos > 0 && (
            <div>
              <dt>Escondidos</dt>
              <dd>{numeros.escondidos}</dd>
            </div>
          )}
        </Numeros>
        <div className="botoes">
          <IrPara href={`${base}/itens`}>
            Marcar esgotado ou mudar preço <ArrowRight size={16} aria-hidden />
          </IrPara>
        </div>
      </Secao>

      <Secao aria-labelledby="sec-onde">
        <h2 id="sec-onde">Onde mudar cada coisa</h2>
        <Mapa>
          {ONDE_MUDAR.map((o) => (
            <li key={o.aba}>
              <LinkPainel href={`${base}/${o.aba}`}>
                <span className="texto">
                  <strong>{o.nome}</strong>
                  <span className="oque">{o.oque}</span>
                </span>
                <ArrowRight size={18} aria-hidden />
              </LinkPainel>
            </li>
          ))}
        </Mapa>
      </Secao>
    </ComPrevia>
  );
}
