'use client';
/** Janela para registrar um Pix (ou outro pagamento) recebido. */
import { useState, useTransition } from 'react';
import styled from 'styled-components';
import { registrarPagamento } from '@/app/(painel)/controle/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, DataInput, Escolha, Input, Select, Sheet, TextArea } from '@/components/ui/antd';
import type { ClienteControle } from '@/data/repositorios/controle';
import { formatarPreco, lerValor } from '@/lib/formatar';

const Corpo = styled.div`
  display: grid;
  gap: 18px;
  padding: 20px;
  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; }
`;

const nomeMes = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));

function somarMeses(iso: string, n: number) {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n, 1);
  return d.toISOString().slice(0, 10);
}

function hojeBrasil() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
}

interface Props {
  cliente: ClienteControle | null;
  mesAtual: string;
  aoFechar: () => void;
}

function Formulario({ cliente, mesAtual, aoFechar }: { cliente: ClienteControle; mesAtual: string; aoFechar: () => void }) {
  const [valor, setValor] = useState(String(cliente.mensalidade.toFixed(2)).replace('.', ','));
  const [pagoEm, setPagoEm] = useState(hojeBrasil());
  const [mes, setMes] = useState(cliente.pagoNoMes ? somarMeses(mesAtual, 1) : mesAtual);
  const [forma, setForma] = useState<'pix' | 'dinheiro' | 'cartao' | 'outro'>('pix');
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  const meses = [-3, -2, -1, 0, 1, 2, 3].map((n) => somarMeses(mesAtual, n));

  const salvar = () => {
    const numero = lerValor(valor);
    if (!numero) {
      setErro('Digite o valor recebido.');
      return;
    }
    setErro(null);
    iniciar(async () => {
      const r = await registrarPagamento({ loja: cliente.loja, valor: numero, pagoEm, mesReferencia: mes, forma, observacao });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      mostrarAviso(`Pagamento de ${cliente.nomeLoja} registrado`);
      aoFechar();
    });
  };

  return (
    <Sheet
      aberto
      aoFechar={aoFechar}
      titulo="Registrar pagamento"
      largura={480}
      rodape={
        <Button bloco tamanho="lg" onClick={salvar} carregando={salvando}>
          Registrar {lerValor(valor) ? formatarPreco(lerValor(valor)!) : 'pagamento'}
        </Button>
      }
    >
      <Corpo>
        <p>
          <strong>{cliente.nomeLoja}</strong>
          {cliente.responsavel ? ` (${cliente.responsavel})` : ''}
        </p>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <Campo rotulo="Valor recebido" htmlFor="pg-valor">
          <Input id="pg-valor" inputMode="decimal" prefix="R$" value={valor} onChange={(e) => setValor(e.target.value)} />
        </Campo>
        <Campo rotulo="Mês que este pagamento cobre" htmlFor="pg-mes">
          <Select
            id="pg-mes"
            value={mes}
            onChange={(v) => setMes(v)}
            options={meses.map((m) => ({ value: m, label: nomeMes(m) + (m === mesAtual ? ' (mês atual)' : '') }))}
          />
        </Campo>
        <Campo rotulo="Data do pagamento" htmlFor="pg-data">
          <DataInput id="pg-data" value={pagoEm} onChange={(e) => setPagoEm(e.target.value)} max={hojeBrasil()} />
        </Campo>
        <Escolha
          nome="pg-forma"
          rotulo="Forma"
          valor={forma}
          aoMudar={setForma}
          colunas={2}
          opcoes={[
            { valor: 'pix', titulo: 'Pix' },
            { valor: 'dinheiro', titulo: 'Dinheiro' },
            { valor: 'cartao', titulo: 'Cartão' },
            { valor: 'outro', titulo: 'Outro' },
          ]}
        />
        <Campo rotulo="Observação" htmlFor="pg-obs" opcional>
          <TextArea id="pg-obs" value={observacao} onChange={(e) => setObservacao(e.target.value)} maxLength={300} />
        </Campo>
      </Corpo>
    </Sheet>
  );
}

export function RegistrarPagamento({ cliente, mesAtual, aoFechar }: Props) {
  if (!cliente) return null;
  return <Formulario key={cliente.loja} cliente={cliente} mesAtual={mesAtual} aoFechar={aoFechar} />;
}
