'use client';
/**
 * Janela do pedido em 3 etapas:
 *   1. "Seu pedido"     → comanda editável (quantidades, remover)
 *   2. "Finalizar"      → formulário curto
 *   3. "Confira no WhatsApp" → depois de abrir o WhatsApp, confirma e esvazia o pedido
 */
import { Send, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Button, IconeWhatsApp, mostrarAviso } from '@/components/ui';
import { Sheet } from '@/components/ui/antd';
import { opcoesDaLoja, validarDadosCliente, type DadosCliente, type ErrosCliente } from '@/domain/pedido';
import { formatarPreco } from '@/lib/formatar';
import { linkWhatsApp, mensagemPedido } from '@/lib/whatsapp/mensagens';
import { useCardapio, usePedido, useResumoPedido } from '@/state/pedido/ContextoPedido';
import { useInterface } from '@/state/pedido/interface';
import { lerClienteSalvo, salvarCliente } from '@/state/pedido/store';
import { Comanda } from './Comanda';
import { FormularioFinalizacao, ID_FORMULARIO_PEDIDO } from './FormularioFinalizacao';

const Conteudo = styled.div`
  padding: 16px 16px 24px;

  .aviso {
    margin-bottom: 12px;
    padding: 10px 12px;
    border-radius: ${({ theme }) => theme.raio.medio};
    background: ${({ theme }) => theme.cor.superficieAfundada};
    font-size: ${({ theme }) => theme.texto.sm};
    color: ${({ theme }) => theme.cor.textoSuave};
  }
`;

const Mensagem = styled.div`
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 36px 24px 28px;
  text-align: center;

  .icone {
    display: grid;
    place-items: center;
    width: 64px;
    height: 64px;
    margin-bottom: 6px;
    border-radius: 50%;
    background: ${({ theme }) => theme.cor.destaqueSuave};
    color: ${({ theme }) => theme.cor.destaqueTexto};
  }
  strong { font-size: ${({ theme }) => theme.texto.lg}; }
  p { max-width: 34ch; color: ${({ theme }) => theme.cor.textoSuave}; }
`;

const Rodape = styled.div`
  display: grid;
  gap: 8px;
`;

const BotaoComTotal = styled(Button)`
  justify-content: space-between;
  > span:last-child { font-variant-numeric: tabular-nums; }
`;

export function JanelaPedido() {
  const { cardapio } = useCardapio();
  const loja = cardapio.loja;
  const etapa = useInterface((e) => e.etapa);
  const linkEnviado = useInterface((e) => e.linkEnviado);
  const { irPara, fecharPedido, marcarEnviado } = useInterface.getState();
  const alterarQuantidade = usePedido((e) => e.alterarQuantidade);
  const remover = usePedido((e) => e.remover);
  const limpar = usePedido((e) => e.limpar);

  const { recebimentos, pagamentos } = opcoesDaLoja(loja);
  // Nome e endereço do último pedido vêm preenchidos (salvos só neste aparelho).
  // Esta janela só existe no navegador, então dá para ler o localStorage aqui.
  const [dados, setDados] = useState<DadosCliente>(() => {
    const salvo = lerClienteSalvo();
    return {
      nome: salvo.nome,
      recebimento: recebimentos.length === 1 ? recebimentos[0] : null,
      endereco: salvo.endereco,
      pagamento: pagamentos.length === 1 ? pagamentos[0] : null,
      trocoPara: null,
      data: null,
      observacoes: '',
    };
  });
  const [erros, setErros] = useState<ErrosCliente>({});
  const resumo = useResumoPedido(dados.recebimento);

  // Itens que saíram do cardápio ou esgotaram são retirados do pedido
  useEffect(() => {
    if (!resumo.indisponiveis.length) return;
    resumo.indisponiveis.forEach((l) => remover(l.chave));
    mostrarAviso(
      resumo.indisponiveis.length === 1
        ? 'Um item não está mais disponível e saiu do pedido'
        : `${resumo.indisponiveis.length} itens não estão mais disponíveis e saíram do pedido`,
    );
  }, [resumo.indisponiveis, remover]);

  const mudar = (parcial: Partial<DadosCliente>) => {
    setDados((d) => ({ ...d, ...parcial }));
    setErros((e) => {
      const novo = { ...e };
      for (const k of Object.keys(parcial)) delete novo[k as keyof ErrosCliente];
      return novo;
    });
  };

  const enviar = () => {
    const encontrados = validarDadosCliente(dados, loja, resumo);
    setErros(encontrados);
    const primeiro = Object.keys(encontrados)[0];
    if (primeiro) {
      const alvo = document.getElementById(`pedido-${primeiro}`) ?? document.querySelector(`[name="${primeiro}"]`);
      (alvo as HTMLElement | null)?.focus?.();
      (alvo as HTMLElement | null)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
      return;
    }
    salvarCliente({ nome: dados.nome, endereco: dados.endereco });
    const link = linkWhatsApp(loja.whatsapp, mensagemPedido(loja, resumo, dados));
    const janela = window.open(link, '_blank');
    if (janela) janela.opener = null;
    else window.location.href = link;
    marcarEnviado(link);
  };

  const concluir = () => {
    limpar();
    fecharPedido();
    mostrarAviso('Pedido concluído. Obrigado!');
  };

  const vazio = resumo.linhas.length === 0;
  const semPreco = resumo.subtotal === 0 && resumo.temACombinar;

  let titulo = 'Seu pedido';
  let corpo: React.ReactNode;
  let rodape: React.ReactNode = null;
  let aoVoltar: (() => void) | undefined;

  if (etapa === 'enviado') {
    titulo = 'Confira no WhatsApp';
    corpo = (
      <Mensagem>
        <span className="icone">
          <Send size={28} aria-hidden />
        </span>
        <strong>Seu pedido está pronto no WhatsApp</strong>
        <p>Abrimos uma conversa com {loja.nome} com tudo escrito. É só tocar em enviar por lá.</p>
      </Mensagem>
    );
    rodape = (
      <Rodape>
        <Button bloco tamanho="lg" onClick={concluir}>
          Já enviei, esvaziar pedido
        </Button>
        {linkEnviado && (
          <Button bloco variante="whatsapp" href={linkEnviado} target="_blank" rel="noopener noreferrer" icone={<IconeWhatsApp size={20} />}>
            Abrir o WhatsApp de novo
          </Button>
        )}
      </Rodape>
    );
  } else if (vazio) {
    corpo = (
      <Mensagem>
        <span className="icone">
          <ShoppingBag size={28} aria-hidden />
        </span>
        <strong>Seu pedido está vazio</strong>
        <p>Escolha um item do cardápio para começar.</p>
      </Mensagem>
    );
    rodape = (
      <Button bloco tamanho="lg" variante="secundario" onClick={fecharPedido}>
        Ver cardápio
      </Button>
    );
  } else if (etapa === 'dados') {
    titulo = 'Finalizar pedido';
    aoVoltar = () => irPara('pedido');
    corpo = <FormularioFinalizacao loja={loja} dados={dados} erros={erros} resumo={resumo} aoMudar={mudar} aoEnviar={enviar} />;
    rodape = (
      <Button bloco tamanho="lg" type="submit" form={ID_FORMULARIO_PEDIDO} icone={<IconeWhatsApp size={22} />}>
        Enviar pedido pelo WhatsApp
      </Button>
    );
  } else {
    corpo = (
      <Conteudo>
        <Comanda resumo={resumo} editavel aoMudarQuantidade={alterarQuantidade} aoRemover={remover} />
      </Conteudo>
    );
    rodape = (
      <BotaoComTotal bloco tamanho="lg" onClick={() => irPara('dados')} iconeFim={<span>{semPreco ? 'a combinar' : formatarPreco(resumo.subtotal)}</span>}>
        Continuar
      </BotaoComTotal>
    );
  }

  return (
    <Sheet aberto={etapa !== null} aoFechar={fecharPedido} titulo={titulo} aoVoltar={aoVoltar} rodape={rodape} largura={540}>
      {corpo}
    </Sheet>
  );
}
