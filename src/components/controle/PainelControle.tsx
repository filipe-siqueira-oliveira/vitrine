'use client';
/** Página /controle: resumo do mês, clientes por situação, pagamentos e liga/desliga. */
import { LogOut, PencilLine, Table2, TriangleAlert } from 'lucide-react';
import { useMemo, useState, useTransition } from 'react';
import styled from 'styled-components';
import { alterarAtivo, alterarGratuita, sair } from '@/app/(painel)/controle/acoes';
import { Avisos, BotaoTema, IconButton, mostrarAviso } from '@/components/ui';
import { Confirmacao } from '@/components/ui/antd';
import type { ClienteControle, DadosControle, Situacao } from '@/data/repositorios/controle';
import { formatarPreco } from '@/lib/formatar';
import { CartaoCliente } from './CartaoCliente';
import { RegistrarPagamento } from './RegistrarPagamento';

const Pagina = styled.main`
  max-width: 1180px;
  margin: 0 auto;
  padding: 16px max(16px, env(safe-area-inset-left)) 64px;

  ${({ theme }) => theme.mq.tablet} { padding: 24px 32px 80px; }
`;

const Topo = styled.header`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;

  h1 {
    font-size: clamp(2rem, 8vw, 2.6rem);
    font-weight: 800;
    font-variation-settings: ${({ theme }) => theme.fonte.letreiro};
    line-height: 1;
  }
  .sub { margin-top: 6px; color: ${({ theme }) => theme.cor.textoSuave}; font-size: ${({ theme }) => theme.texto.sm}; }
  .acoes { display: flex; gap: 6px; align-items: center; }
`;

const Resumo = styled.section`
  display: grid;
  gap: 14px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  .linha { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 16px; }
  .recebido { font-size: ${({ theme }) => theme.texto.xxl}; font-weight: 800; letter-spacing: -0.02em; font-variant-numeric: tabular-nums; }
  .de { color: ${({ theme }) => theme.cor.textoSuave}; font-variant-numeric: tabular-nums; }
  .barra { height: 10px; border-radius: 99px; background: ${({ theme }) => theme.cor.superficieAfundada}; overflow: hidden; }
  .barra > span { display: block; height: 100%; border-radius: inherit; background: ${({ theme }) => theme.cor.sucesso}; }
  .falta { font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .falta strong { color: ${({ theme }) => theme.cor.texto}; }
`;

const Filtros = styled.div`
  display: flex;
  gap: 8px;
  margin: 24px 0 16px;
  overflow-x: auto;
  scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }

  button {
    flex-shrink: 0;
    height: 40px;
    padding: 0 14px;
    border: 0;
    border-radius: ${({ theme }) => theme.raio.pilula};
    background: ${({ theme }) => theme.cor.superficie};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
    font-weight: 600;
    font-size: ${({ theme }) => theme.texto.sm};
  }
  button[aria-pressed='true'] { background: ${({ theme }) => theme.cor.texto}; color: ${({ theme }) => theme.cor.fundo}; box-shadow: none; }
  .n { margin-left: 6px; opacity: 0.7; font-variant-numeric: tabular-nums; }
`;

const Grade = styled.div`
  display: grid;
  gap: 14px;
  ${({ theme }) => theme.mq.tablet} { grid-template-columns: 1fr 1fr; }
  ${({ theme }) => theme.mq.largo} { grid-template-columns: 1fr 1fr 1fr; }
`;

const Problemas = styled.section`
  margin-top: 32px;
  padding: 18px;
  border-radius: ${({ theme }) => theme.raio.grande};
  box-shadow: inset 0 0 0 1.5px ${({ theme }) => theme.cor.aviso};

  h2 { display: flex; gap: 8px; align-items: center; font-size: ${({ theme }) => theme.texto.lg}; color: ${({ theme }) => theme.cor.aviso}; }
  p { margin-top: 4px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  ul { display: grid; gap: 8px; margin-top: 12px; font-size: ${({ theme }) => theme.texto.sm}; }
  code { font-family: inherit; font-weight: 700; }
`;

const Vazio = styled.p`
  padding: 32px 0;
  color: ${({ theme }) => theme.cor.textoSuave};
`;

type Filtro = 'todos' | Situacao;
const ORDEM: Situacao[] = ['atrasado', 'vence_logo', 'a_vencer', 'em_dia', 'gratuita', 'inativo'];
const ROTULOS: Record<Filtro, string> = {
  todos: 'Todos',
  atrasado: 'Atrasados',
  vence_logo: 'Vencem em até 5 dias',
  a_vencer: 'A vencer',
  em_dia: 'Em dia',
  gratuita: 'Gratuitas',
  inativo: 'Fora do ar',
};

interface Props {
  dados: DadosControle;
  email: string;
  linkTableEditor: string;
  siteUrl: string;
}

export function PainelControle({ dados, email, linkTableEditor, siteUrl }: Props) {
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [registrando, setRegistrando] = useState<ClienteControle | null>(null);
  const [desativando, setDesativando] = useState<ClienteControle | null>(null);
  const [alternandoLoja, setAlternandoLoja] = useState<string | null>(null);
  const [mudarGratuitaDe, setMudarGratuitaDe] = useState<{ cliente: ClienteControle; gratuita: boolean } | null>(null);
  const [salvandoGratuita, setSalvandoGratuita] = useState(false);
  const [, iniciar] = useTransition();

  const contagem = useMemo(() => {
    const c: Record<Filtro, number> = { todos: dados.clientes.length, atrasado: 0, vence_logo: 0, a_vencer: 0, em_dia: 0, gratuita: 0, inativo: 0 };
    for (const cl of dados.clientes) c[cl.situacao]++;
    return c;
  }, [dados.clientes]);

  const lista = useMemo(
    () =>
      [...dados.clientes]
        .filter((c) => filtro === 'todos' || c.situacao === filtro)
        .sort((a, b) => ORDEM.indexOf(a.situacao) - ORDEM.indexOf(b.situacao) || (a.diasParaVencer ?? 99) - (b.diasParaVencer ?? 99)),
    [dados.clientes, filtro],
  );

  const mudarAtivo = (cliente: ClienteControle, ativo: boolean) => {
    setAlternandoLoja(cliente.loja);
    iniciar(async () => {
      const r = await alterarAtivo(cliente.loja, ativo);
      setAlternandoLoja(null);
      setDesativando(null);
      mostrarAviso(r.ok ? (ativo ? `${cliente.nomeLoja} está no ar` : `${cliente.nomeLoja} saiu do ar`) : r.erro);
    });
  };

  const confirmarGratuita = () => {
    if (!mudarGratuitaDe) return;
    const { cliente, gratuita } = mudarGratuitaDe;
    setSalvandoGratuita(true);
    iniciar(async () => {
      const r = await alterarGratuita(cliente.loja, gratuita);
      setSalvandoGratuita(false);
      setMudarGratuitaDe(null);
      mostrarAviso(r.ok ? (gratuita ? `${cliente.nomeLoja} agora é gratuita para sempre` : `${cliente.nomeLoja} volta a pagar mensalidade`) : r.erro);
    });
  };

  const mes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${dados.mesReferencia}T12:00:00Z`));
  const progresso = dados.previstoNoMes > 0 ? Math.min(100, (dados.recebidoNoMes / dados.previstoNoMes) * 100) : 0;
  const pendentes = dados.clientes.filter((c) => c.ativo && !c.gratuita && !c.pagoNoMes).length;

  return (
    <Pagina>
      <Topo>
        <div>
          <h1>Controle</h1>
          <p className="sub">
            {mes.charAt(0).toUpperCase() + mes.slice(1)}
            <br />
            {email}
          </p>
        </div>
        <div className="acoes">
          <IconButton rotulo="Editar cardápios (painel das lojas)" variante="fantasma" href="/minha-loja">
            <PencilLine size={20} />
          </IconButton>
          <IconButton rotulo="Abrir o Table Editor do Supabase" variante="fantasma" href={linkTableEditor} target="_blank" rel="noopener noreferrer">
            <Table2 size={20} />
          </IconButton>
          <BotaoTema variante="fantasma" />
          <form action={sair}>
            <IconButton rotulo="Sair" variante="fantasma" type="submit">
              <LogOut size={20} />
            </IconButton>
          </form>
        </div>
      </Topo>

      <Resumo aria-label="Resumo do mês">
        <div className="linha">
          <span className="recebido">{formatarPreco(dados.recebidoNoMes)}</span>
          <span className="de">recebido de {formatarPreco(dados.previstoNoMes)} previstos</span>
        </div>
        <div className="barra" role="progressbar" aria-valuenow={Math.round(progresso)} aria-valuemin={0} aria-valuemax={100} aria-label="Recebido no mês">
          <span style={{ width: `${progresso}%` }} />
        </div>
        <p className="falta">
          Falta receber <strong>{formatarPreco(dados.faltaReceber)}</strong>
          {pendentes > 0 ? ` de ${pendentes} ${pendentes === 1 ? 'cliente' : 'clientes'}` : ''}.
        </p>
      </Resumo>

      <Filtros role="group" aria-label="Filtrar clientes">
        {(['todos', ...ORDEM] as Filtro[]).map((f) =>
          f === 'todos' || contagem[f] > 0 ? (
            <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)}>
              {ROTULOS[f]}
              <span className="n">{contagem[f]}</span>
            </button>
          ) : null,
        )}
      </Filtros>

      {lista.length === 0 ? (
        <Vazio>
          Nenhum cliente ainda. Cadastre o primeiro com <code>npm run nova-loja</code>.
        </Vazio>
      ) : (
        <Grade>
          {lista.map((c) => (
            <CartaoCliente
              key={c.loja}
              cliente={c}
              siteUrl={siteUrl}
              aoRegistrar={() => setRegistrando(c)}
              aoAlternar={(ativo) => (ativo ? mudarAtivo(c, true) : setDesativando(c))}
              alternando={alternandoLoja === c.loja}
              aoMudarGratuita={(gratuita) => setMudarGratuitaDe({ cliente: c, gratuita })}
              mudandoGratuita={salvandoGratuita && mudarGratuitaDe?.cliente.loja === c.loja}
            />
          ))}
        </Grade>
      )}

      {dados.problemas.length > 0 && (
        <Problemas aria-labelledby="titulo-problemas">
          <h2 id="titulo-problemas">
            <TriangleAlert size={20} aria-hidden /> Problemas nos dados
          </h2>
          <p>Estes registros têm algo errado e estão escondidos do cardápio até serem corrigidos no Table Editor.</p>
          <ul>
            {dados.problemas.map((p) => (
              <li key={`${p.tabela}-${p.id}`}>
                <code>{p.loja}</code> → tabela <code>{p.tabela}</code>, “{p.nome}”: {p.problemas.join('; ')}
              </li>
            ))}
          </ul>
        </Problemas>
      )}

      <RegistrarPagamento cliente={registrando} mesAtual={dados.mesReferencia} aoFechar={() => setRegistrando(null)} />

      <Confirmacao
        aberto={!!desativando}
        titulo="Tirar o cardápio do ar?"
        texto={
          <p>
            O link de <strong>{desativando?.nomeLoja}</strong> vai mostrar “Cardápio indisponível no momento”. Você pode
            colocar de volta quando quiser.
          </p>
        }
        textoConfirmar="Tirar do ar"
        perigo
        carregando={!!alternandoLoja}
        aoConfirmar={() => desativando && mudarAtivo(desativando, false)}
        aoCancelar={() => setDesativando(null)}
      />
      <Confirmacao
        aberto={!!mudarGratuitaDe}
        titulo={mudarGratuitaDe?.gratuita ? 'Deixar gratuita para sempre?' : 'Voltar a cobrar mensalidade?'}
        texto={
          mudarGratuitaDe?.gratuita ? (
            <p>
              <strong>{mudarGratuitaDe.cliente.nomeLoja}</strong> não vai mais pagar mensalidade. Ela nunca aparece como
              atrasada e não entra no previsto do mês. O cardápio continua no ar normalmente.
            </p>
          ) : (
            <p>
              <strong>{mudarGratuitaDe?.cliente.nomeLoja}</strong> volta a pagar{' '}
              {mudarGratuitaDe ? formatarPreco(mudarGratuitaDe.cliente.mensalidade) : ''} por mês, com vencimento todo dia{' '}
              {mudarGratuitaDe?.cliente.diaVencimento}.
            </p>
          )
        }
        textoConfirmar={mudarGratuitaDe?.gratuita ? 'Deixar gratuita' : 'Voltar a cobrar'}
        carregando={salvandoGratuita}
        aoConfirmar={confirmarGratuita}
        aoCancelar={() => setMudarGratuitaDe(null)}
      />
      <Avisos />
    </Pagina>
  );
}
