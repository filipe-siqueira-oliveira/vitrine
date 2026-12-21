'use client';
/** Formulário curto de finalização, montado conforme o que a loja aceita. */
import { Banknote, Bike, Copy, CreditCard, QrCode, Store } from 'lucide-react';
import styled from 'styled-components';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, DataInput, Escolha, Input, TextArea, type OpcaoEscolha } from '@/components/ui/antd';
import { opcoesDaLoja, type DadosCliente, type ErrosCliente, type FormaPagamento, type Recebimento, type ResumoPedido } from '@/domain/pedido';
import type { Loja } from '@/domain/tipos';
import { formatarPreco, lerValor } from '@/lib/formatar';

const Formulario = styled.form`
  display: grid;
  gap: 22px;
  padding: 20px 20px 28px;

  .resumo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    font-variant-numeric: tabular-nums;
    span { color: ${({ theme }) => theme.cor.textoSuave}; }
    strong { font-size: ${({ theme }) => theme.texto.md}; }
  }

  .info {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 12px 14px;
    border-radius: ${({ theme }) => theme.raio.medio};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};
    font-size: ${({ theme }) => theme.texto.sm};
    svg { flex-shrink: 0; margin-top: 2px; color: ${({ theme }) => theme.cor.marcaTexto}; }
    strong { display: block; font-size: ${({ theme }) => theme.texto.base}; }
    span { color: ${({ theme }) => theme.cor.textoSuave}; }
  }

  .pix {
    display: flex;
    align-items: center;
    gap: 10px;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 10px 10px 10px 14px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.destaqueSuave};
    font-size: ${({ theme }) => theme.texto.sm};
    code { font-family: inherit; font-weight: 700; font-size: ${({ theme }) => theme.texto.base}; overflow-wrap: anywhere; }
  }
`;

interface Props {
  loja: Loja;
  dados: DadosCliente;
  erros: ErrosCliente;
  resumo: ResumoPedido;
  aoMudar: (parcial: Partial<DadosCliente>) => void;
  aoEnviar: () => void;
}

export const ID_FORMULARIO_PEDIDO = 'formulario-pedido';

function hojeLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function FormularioFinalizacao({ loja, dados, erros, resumo, aoMudar, aoEnviar }: Props) {
  const { recebimentos, pagamentos } = opcoesDaLoja(loja);
  const t = loja.textos;
  // Texto de exemplo ou ajuda apagados pela loja: o campo aparece sem eles.
  const ou = (texto: string) => texto || undefined;
  const recebimento = dados.recebimento ?? (recebimentos.length === 1 ? recebimentos[0] : null);
  const semPreco = resumo.subtotal === 0 && resumo.temACombinar && typeof resumo.taxaEntrega !== 'number';

  const taxa = loja.entrega.taxa;
  const opcoesRecebimento: OpcaoEscolha<Recebimento>[] = [
    {
      valor: 'entrega',
      titulo: 'Entrega',
      descricao: taxa === null ? 'Taxa a combinar' : taxa === 0 ? 'Grátis' : `Taxa ${formatarPreco(taxa)}`,
      icone: <Bike size={18} />,
    },
    { valor: 'retirada', titulo: 'Retirada', descricao: 'Buscar na loja', icone: <Store size={18} /> },
  ];
  const ondePagar = recebimento === 'retirada' ? 'na retirada' : 'na entrega';
  const opcoesPagamento: OpcaoEscolha<FormaPagamento>[] = [
    { valor: 'pix', titulo: 'Pix', icone: <QrCode size={18} /> },
    { valor: 'dinheiro', titulo: 'Dinheiro', icone: <Banknote size={18} /> },
    { valor: 'cartao', titulo: 'Cartão', descricao: ondePagar, icone: <CreditCard size={18} /> },
  ];

  const copiarPix = async () => {
    try {
      await navigator.clipboard.writeText(loja.pagamento.chavePix ?? '');
      mostrarAviso('Chave Pix copiada');
    } catch {
      mostrarAviso('Não foi possível copiar. Selecione e copie a chave.');
    }
  };

  return (
    <Formulario
      id={ID_FORMULARIO_PEDIDO}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        aoEnviar();
      }}
    >
      <div className="resumo">
        <span>
          {resumo.quantidadeItens === 1 ? '1 item' : `${resumo.quantidadeItens} itens`}
          {resumo.temACombinar && !semPreco ? ' (com itens a combinar)' : ''}
        </span>
        <strong>{semPreco ? 'Total a combinar' : `Total ${formatarPreco(resumo.total)}`}</strong>
      </div>

      <Campo rotulo={t.nomePergunta} htmlFor="pedido-nome" erro={erros.nome}>
        <Input
          id="pedido-nome"
          value={dados.nome}
          onChange={(e) => aoMudar({ nome: e.target.value })}
          placeholder={ou(t.nomeExemplo)}
          autoComplete="name"
          enterKeyHint="next"
          maxLength={60}
          erro={!!erros.nome}
        />
      </Campo>

      {recebimentos.length > 1 && (
        <Escolha
          nome="recebimento"
          rotulo={t.receberPergunta}
          opcoes={opcoesRecebimento.filter((o) => recebimentos.includes(o.valor))}
          valor={dados.recebimento}
          aoMudar={(v) => aoMudar({ recebimento: v })}
          erro={erros.recebimento}
        />
      )}
      {recebimentos.length === 1 && (
        <div className="info">
          {recebimentos[0] === 'entrega' ? <Bike size={18} aria-hidden /> : <Store size={18} aria-hidden />}
          <div>
            <strong>{recebimentos[0] === 'entrega' ? 'Somente entrega' : 'Somente retirada na loja'}</strong>
            {recebimentos[0] === 'retirada' && loja.endereco && <span>{loja.endereco}</span>}
            {recebimentos[0] === 'entrega' && <span>{opcoesRecebimento[0].descricao}</span>}
          </div>
        </div>
      )}

      {recebimento === 'entrega' && (
        <Campo rotulo={t.enderecoPergunta} htmlFor="pedido-endereco" erro={erros.endereco} dica={ou(t.enderecoAjuda)}>
          <TextArea
            id="pedido-endereco"
            value={dados.endereco}
            onChange={(e) => aoMudar({ endereco: e.target.value })}
            placeholder={ou(t.enderecoExemplo)}
            autoComplete="street-address"
            maxLength={200}
            erro={!!erros.endereco}
          />
        </Campo>
      )}
      {recebimento === 'retirada' && recebimentos.length > 1 && loja.endereco && (
        <div className="info">
          <Store size={18} aria-hidden />
          <div>
            <strong>Retirada na loja</strong>
            <span>{loja.endereco}</span>
          </div>
        </div>
      )}

      {pagamentos.length > 0 && (
        <Escolha
          nome="pagamento"
          rotulo={t.pagarPergunta}
          opcoes={opcoesPagamento.filter((o) => pagamentos.includes(o.valor))}
          valor={dados.pagamento}
          aoMudar={(v) => aoMudar({ pagamento: v })}
          erro={erros.pagamento}
        />
      )}

      {dados.pagamento === 'pix' && loja.pagamento.chavePix && (
        <div className="pix">
          <div>
            Chave Pix da loja
            <br />
            <code>{loja.pagamento.chavePix}</code>
          </div>
          <Button tamanho="sm" variante="secundario" icone={<Copy size={16} />} onClick={copiarPix}>
            Copiar
          </Button>
        </div>
      )}

      {dados.pagamento === 'dinheiro' && (
        <Campo rotulo={t.trocoPergunta} htmlFor="pedido-trocoPara" opcional erro={erros.trocoPara} dica={ou(t.trocoAjuda)}>
          <Input
            id="pedido-trocoPara"
            inputMode="decimal"
            prefix="R$"
            placeholder={ou(t.trocoExemplo)}
            defaultValue={dados.trocoPara ? String(dados.trocoPara).replace('.', ',') : ''}
            onChange={(e) => aoMudar({ trocoPara: lerValor(e.target.value) })}
            erro={!!erros.trocoPara}
          />
        </Campo>
      )}

      {loja.pedeData && (
        <Campo rotulo={t.dataPergunta} htmlFor="pedido-data" opcional dica={ou(t.dataAjuda)}>
          <DataInput
            id="pedido-data"
            min={hojeLocal()}
            value={dados.data ?? ''}
            onChange={(e) => aoMudar({ data: e.target.value || null })}
          />
        </Campo>
      )}

      <Campo rotulo={t.observacoesPergunta} htmlFor="pedido-observacoes" opcional>
        <TextArea
          id="pedido-observacoes"
          value={dados.observacoes}
          onChange={(e) => aoMudar({ observacoes: e.target.value })}
          placeholder={ou(t.observacoesExemplo)}
          maxLength={300}
        />
      </Campo>
    </Formulario>
  );
}
