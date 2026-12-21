'use client';
/** Um cliente no controle: situação da mensalidade, ações rápidas, "gratuita para sempre" e liga/desliga do cardápio. */
import { ExternalLink, PencilLine, Wallet } from 'lucide-react';
import styled from 'styled-components';
import { Button, IconeWhatsApp } from '@/components/ui';
import { Switch } from '@/components/ui/antd';
import type { ClienteControle, Situacao } from '@/data/repositorios/controle';
import { formatarData, formatarPreco, formatarTelefone } from '@/lib/formatar';
import { linkWhatsApp } from '@/lib/whatsapp/mensagens';

const Cartao = styled.article<{ $situacao: Situacao }>`
  display: grid;
  gap: 14px;
  padding: 18px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
  border-left: 5px solid
    ${({ $situacao, theme }) =>
      ({ atrasado: theme.cor.perigo, vence_logo: theme.cor.aviso, em_dia: theme.cor.sucesso, a_vencer: theme.cor.bordaForte, gratuita: theme.cor.destaqueTexto, inativo: theme.cor.borda })[$situacao]};
  opacity: ${({ $situacao }) => ($situacao === 'inativo' ? 0.75 : 1)};

  .topo { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  h3 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 750; line-height: 1.2; }
  .link {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-top: 2px;
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
    text-underline-offset: 3px;
  }

  dl { display: grid; gap: 6px; margin: 0; font-size: ${({ theme }) => theme.texto.sm}; }
  dl > div { display: flex; justify-content: space-between; gap: 12px; }
  dt { color: ${({ theme }) => theme.cor.textoSuave}; }
  dd { margin: 0; font-weight: 600; text-align: right; font-variant-numeric: tabular-nums; }

  .acoes { display: flex; flex-wrap: wrap; gap: 8px; }
  .no-ar,
  .gratuita {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid ${({ theme }) => theme.cor.borda};
    font-size: ${({ theme }) => theme.texto.sm};
    font-weight: 600;
  }
  .gratuita + .no-ar { padding-top: 0; border-top: 0; }
  .gratuita small { display: block; font-weight: 400; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

const Etiqueta = styled.span<{ $situacao: Situacao }>`
  flex-shrink: 0;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.raio.pilula};
  font-size: ${({ theme }) => theme.texto.xs};
  font-weight: 750;
  white-space: nowrap;
  color: ${({ $situacao, theme }) =>
    ({ atrasado: theme.cor.perigo, vence_logo: theme.cor.aviso, em_dia: theme.cor.sucesso, a_vencer: theme.cor.textoSuave, gratuita: theme.cor.destaqueTexto, inativo: theme.cor.textoFraco })[$situacao]};
  background: color-mix(in srgb, currentColor 13%, transparent);
`;

export function textoSituacao(c: ClienteControle): string {
  const d = c.diasParaVencer;
  switch (c.situacao) {
    case 'em_dia':
      return 'Em dia';
    case 'inativo':
      return 'Fora do ar';
    case 'gratuita':
      return 'Gratuita para sempre';
    case 'atrasado':
      return d !== null ? `Atrasado há ${Math.abs(d)} ${Math.abs(d) === 1 ? 'dia' : 'dias'}` : 'Atrasado';
    case 'vence_logo':
      return d === 0 ? 'Vence hoje' : d === 1 ? 'Vence amanhã' : `Vence em ${d} dias`;
    default:
      return d !== null ? `Vence em ${d} dias` : 'A vencer';
  }
}

interface Props {
  cliente: ClienteControle;
  siteUrl: string;
  aoRegistrar: () => void;
  aoAlternar: (ativo: boolean) => void;
  alternando: boolean;
  aoMudarGratuita: (gratuita: boolean) => void;
  mudandoGratuita: boolean;
}

export function CartaoCliente({ cliente: c, siteUrl, aoRegistrar, aoAlternar, alternando, aoMudarGratuita, mudandoGratuita }: Props) {
  const mensagemCobranca =
    `Oi${c.responsavel ? `, ${c.responsavel.split(' ')[0]}` : ''}! Tudo bem? ` +
    `Passando para lembrar da mensalidade do cardápio digital da ${c.nomeLoja} (${formatarPreco(c.mensalidade)})` +
    (c.vencimento ? `, com vencimento em ${formatarData(c.vencimento, false)}` : '') +
    '. Qualquer dúvida, é só me chamar. Obrigado!';

  return (
    <Cartao $situacao={c.situacao}>
      <div className="topo">
        <div>
          <h3>{c.nomeLoja}</h3>
          <a className="link" href={`${siteUrl}/${c.loja}`} target="_blank" rel="noopener noreferrer">
            /{c.loja} <ExternalLink size={13} aria-hidden />
          </a>
        </div>
        <Etiqueta $situacao={c.situacao}>{textoSituacao(c)}</Etiqueta>
      </div>

      <dl>
        {c.responsavel && (
          <div>
            <dt>Responsável</dt>
            <dd>{c.responsavel}</dd>
          </div>
        )}
        <div>
          <dt>Mensalidade</dt>
          <dd>{c.gratuita ? 'Não paga (gratuita para sempre)' : `${formatarPreco(c.mensalidade)} (dia ${c.diaVencimento})`}</dd>
        </div>
        {c.vencimento && !c.gratuita && c.situacao !== 'inativo' && (
          <div>
            <dt>Vencimento deste mês</dt>
            <dd>{formatarData(c.vencimento, false)}</dd>
          </div>
        )}
        {!c.gratuita && (
          <div>
            <dt>Último pagamento</dt>
            <dd>{c.ultimoPagamento ? formatarData(c.ultimoPagamento, false) : 'nenhum'}</dd>
          </div>
        )}
      </dl>

      <div className="acoes">
        {!c.gratuita && (
          <Button tamanho="sm" icone={<Wallet size={16} />} onClick={aoRegistrar}>
            Registrar pagamento
          </Button>
        )}
        <Button tamanho="sm" variante="secundario" icone={<PencilLine size={16} />} href={`/minha-loja/${c.loja}`}>
          Editar cardápio
        </Button>
        {c.whatsappResponsavel && !c.gratuita && !c.pagoNoMes && c.situacao !== 'inativo' && (
          <Button
            tamanho="sm"
            variante="whatsapp"
            icone={<IconeWhatsApp size={16} />}
            href={linkWhatsApp(c.whatsappResponsavel.length <= 11 ? `55${c.whatsappResponsavel}` : c.whatsappResponsavel, mensagemCobranca)}
            target="_blank"
            rel="noopener noreferrer"
            title={`Cobrar ${formatarTelefone(c.whatsappResponsavel)}`}
          >
            Cobrar
          </Button>
        )}
      </div>

      <label className="gratuita">
        <span>
          Gratuita para sempre
          <small>{c.gratuita ? 'Não paga mensalidade.' : 'Ligue para esta loja não pagar mensalidade.'}</small>
        </span>
        <Switch ligado={c.gratuita} aoMudar={aoMudarGratuita} loading={mudandoGratuita} rotulo={`${c.nomeLoja} gratuita para sempre`} />
      </label>

      <label className="no-ar">
        <span>{c.ativo ? 'Cardápio no ar' : 'Cardápio fora do ar'}</span>
        <Switch ligado={c.ativo} aoMudar={aoAlternar} loading={alternando} rotulo={`Cardápio de ${c.nomeLoja} no ar`} />
      </label>
    </Cartao>
  );
}
