'use client';
/** Aba "Dados da loja": logo, informações do topo, WhatsApp, entrega, pagamento e senha. */
import { KeyRound } from 'lucide-react';
import { useState, useTransition } from 'react';
import styled from 'styled-components';
import { definirLogo, salvarDadosLoja, trocarSenha } from '@/app/(painel)/minha-loja/acoes';
import { Button, mostrarAviso } from '@/components/ui';
import { Campo, Input, InputSenha, Sheet, TextArea } from '@/components/ui/antd';
import type { LojaEditavel } from '@/data/repositorios/lojista';
import { formatarTelefone, lerValor } from '@/lib/formatar';
import { urlDaFoto } from '@/lib/fotos';
import { enviarImagem } from '@/lib/imagens/enviarFoto';
import type { RascunhoPrevia } from '@/lib/previa';
import { LinkPainel, useAvisarSeSair } from './AlteracoesPendentes';
import { CampoFoto, type MudancaFoto } from './CampoFoto';
import { ComPrevia } from './ComPrevia';
import { CorpoJanela, LinhaSwitch, precoParaCampo } from './comum';

const Secao = styled.section`
  display: grid;
  gap: 18px;
  padding: 20px;
  border-radius: ${({ theme }) => theme.raio.grande};
  background: ${({ theme }) => theme.cor.superficie};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.cor.borda};

  & + & { margin-top: 14px; }
  h2 { font-size: ${({ theme }) => theme.texto.lg}; font-weight: 800; font-variation-settings: ${({ theme }) => theme.fonte.letreiro}; }
  .sub { margin-top: -12px; font-size: ${({ theme }) => theme.texto.sm}; color: ${({ theme }) => theme.cor.textoSuave}; }
  .linha-botao { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between; }
`;

/**
 * Os campos salvos pelo botão "Salvar dados da loja". A barra só fica presa no rodapé da
 * tela enquanto estes campos estão à vista (não flutua sobre o logo nem sobre a Aparência,
 * que têm botões próprios).
 */
const CamposComBarra = styled.div`
  margin-top: 14px;
`;

/** Barra de salvar presa no rodapé da tela, para não precisar rolar até o fim. */
const BarraSalvar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: grid;
  gap: 8px;
  margin: 14px -4px 0;
  padding: 12px 4px calc(12px + env(safe-area-inset-bottom));
  background: linear-gradient(to top, ${({ theme }) => theme.cor.fundo} 70%, transparent);

  .erro { color: ${({ theme }) => theme.cor.perigo}; font-weight: 600; font-size: ${({ theme }) => theme.texto.sm}; }
`;

function TrocarSenha({ aoFechar }: { aoFechar: () => void }) {
  const [senha, setSenha] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciar] = useTransition();

  const salvar = () => {
    if (senha.length < 8) return setErro('Use pelo menos 8 caracteres.');
    if (senha !== repetir) return setErro('As duas senhas não são iguais.');
    setErro(null);
    iniciar(async () => {
      const r = await trocarSenha(senha);
      if (!r.ok) return setErro(r.erro);
      mostrarAviso('Senha trocada. Use a nova na próxima vez que entrar.');
      aoFechar();
    });
  };

  return (
    <Sheet
      aberto
      aoFechar={aoFechar}
      titulo="Trocar senha"
      largura={440}
      rodape={
        <Button bloco tamanho="lg" onClick={salvar} carregando={salvando}>
          Trocar senha
        </Button>
      }
    >
      <CorpoJanela>
        {erro && (
          <p className="erro" role="alert">
            {erro}
          </p>
        )}
        <Campo rotulo="Senha nova" htmlFor="senha-nova" dica="Pelo menos 8 caracteres.">
          <InputSenha id="senha-nova" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
        </Campo>
        <Campo rotulo="Repita a senha nova" htmlFor="senha-repetir">
          <InputSenha id="senha-repetir" autoComplete="new-password" value={repetir} onChange={(e) => setRepetir(e.target.value)} />
        </Campo>
      </CorpoJanela>
    </Sheet>
  );
}

interface Props {
  loja: LojaEditavel;
  email: string;
}

export function FormularioDadosLoja({ loja, email }: Props) {
  const carrinho = loja.modo_pedido === 'carrinho';

  const [nome, setNome] = useState(loja.nome);
  const [descricao, setDescricao] = useState(loja.descricao ?? '');
  const [horario, setHorario] = useState(loja.horario ?? '');
  const [endereco, setEndereco] = useState(loja.endereco ?? '');
  const [instagram, setInstagram] = useState(loja.instagram ?? '');
  const [whatsapp, setWhatsapp] = useState(formatarTelefone(loja.whatsapp));
  const [aceitaEntrega, setAceitaEntrega] = useState(loja.aceita_entrega);
  const [aceitaRetirada, setAceitaRetirada] = useState(loja.aceita_retirada);
  const [taxa, setTaxa] = useState(precoParaCampo(loja.taxa_entrega));
  const [aceitaPix, setAceitaPix] = useState(loja.aceita_pix);
  const [aceitaDinheiro, setAceitaDinheiro] = useState(loja.aceita_dinheiro);
  const [aceitaCartao, setAceitaCartao] = useState(loja.aceita_cartao);
  const [chavePix, setChavePix] = useState(loja.chave_pix ?? '');
  const [pedeData, setPedeData] = useState(loja.pede_data);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, iniciarSalvar] = useTransition();

  const [logo, setLogo] = useState<MudancaFoto>({ tipo: 'manter' });
  const [salvandoLogo, iniciarLogo] = useTransition();
  const [trocandoSenha, setTrocandoSenha] = useState(false);

  // O que está nos campos agora × o que foi salvo por último: diz se tem algo por salvar.
  const retrato = JSON.stringify([
    nome.trim(), descricao.trim(), horario.trim(), endereco.trim(), instagram.trim(), whatsapp.replace(/\D/g, ''),
    aceitaEntrega, aceitaRetirada, taxa.trim(), aceitaPix, aceitaDinheiro, aceitaCartao, chavePix.trim(), pedeData,
  ]);
  const [retratoSalvo, setRetratoSalvo] = useState(retrato);
  const mudou = retrato !== retratoSalvo;
  useAvisarSeSair(mudou || logo.tipo !== 'manter');

  // Prévia: o topo do cardápio (nome, logo, horário…) ou, mexendo em entrega e pagamento,
  // o formulário do pedido.
  const [foco, setFoco] = useState<'topo' | 'pedido'>('topo');
  const focar = (tipo: 'topo' | 'pedido') => ({ onFocus: () => setFoco(tipo), onPointerDown: () => setFoco(tipo) });
  const rascunho: RascunhoPrevia = {
    loja: {
      nome: nome.trim() || 'Nome da loja',
      descricao,
      horario,
      endereco,
      instagram,
      aceita_entrega: aceitaEntrega,
      aceita_retirada: aceitaRetirada,
      taxa_entrega: taxa.trim() ? lerValor(taxa) : null,
      aceita_pix: aceitaPix,
      aceita_dinheiro: aceitaDinheiro,
      aceita_cartao: aceitaCartao,
      chave_pix: chavePix,
      pede_data: pedeData,
    },
    ...(logo.tipo === 'nova' ? { logoUrl: logo.imagem.previa } : logo.tipo === 'remover' ? { logoUrl: null } : {}),
  };

  const salvar = () => {
    const valorTaxa = lerValor(taxa);
    if (taxa.trim() && valorTaxa === null) return setErro('A taxa de entrega não está certa. Ex: 6,00.');
    setErro(null);
    const enviado = retrato;
    iniciarSalvar(async () => {
      const r = await salvarDadosLoja(loja.slug, {
        nome,
        descricao,
        horario,
        endereco,
        instagram,
        whatsapp,
        aceitaEntrega,
        aceitaRetirada,
        taxaEntrega: valorTaxa,
        aceitaPix,
        aceitaDinheiro,
        aceitaCartao,
        chavePix,
        pedeData,
      });
      if (!r.ok) return setErro(r.erro);
      setRetratoSalvo(enviado);
      mostrarAviso('Dados salvos. Já estão no cardápio.');
    });
  };

  const salvarLogo = () =>
    iniciarLogo(async () => {
      let arquivo: string | null = null;
      if (logo.tipo === 'nova') {
        try {
          arquivo = await enviarImagem(loja.slug, logo.imagem, 'logo');
        } catch (e) {
          return mostrarAviso(e instanceof Error ? e.message : 'Não foi possível enviar o logo.');
        }
      }
      const r = await definirLogo(loja.slug, arquivo);
      if (!r.ok) return mostrarAviso(r.erro);
      setLogo({ tipo: 'manter' });
      mostrarAviso(arquivo ? 'Logo trocado' : 'Logo removido. O cardápio mostra as iniciais da loja.');
    });

  return (
    <ComPrevia previa={{ loja: loja.slug, rascunho, foco: { tipo: foco } }} comBarraSalvar>
      <Secao aria-labelledby="sec-logo" {...focar('topo')}>
        <h2 id="sec-logo">Logo</h2>
        <p className="sub">
          Aparece no topo do cardápio, no ícone da aba do navegador e na imagem do link quando você manda pelo WhatsApp.
        </p>
        <CampoFoto tipo="logo" urlAtual={urlDaFoto(loja.slug, loja.logo)} mudanca={logo} aoMudar={setLogo} rotuloEscolher="Escolher logo" />
        {logo.tipo !== 'manter' && (
          <div className="linha-botao">
            <Button onClick={salvarLogo} carregando={salvandoLogo}>
              {logo.tipo === 'nova' ? 'Usar este logo' : 'Tirar o logo'}
            </Button>
            <Button variante="fantasma" onClick={() => setLogo({ tipo: 'manter' })} disabled={salvandoLogo}>
              Cancelar
            </Button>
          </div>
        )}
      </Secao>

      <CamposComBarra>
        <Secao aria-labelledby="sec-sobre" {...focar('topo')}>
          <h2 id="sec-sobre">Sobre a loja</h2>
          <p className="sub">Aparece no topo do cardápio.</p>
          <Campo rotulo="Nome da loja" htmlFor="loja-nome">
            <Input id="loja-nome" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={80} />
          </Campo>
          <Campo rotulo="Descrição" htmlFor="loja-descricao" opcional>
            <TextArea
              id="loja-descricao"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
              maxLength={300}
              placeholder="Ex: Hambúrguer artesanal na chapa desde 2015."
            />
          </Campo>
          <Campo rotulo="Horário" htmlFor="loja-horario" opcional>
            <Input id="loja-horario" value={horario} onChange={(e) => setHorario(e.target.value)} maxLength={120} placeholder="Ex: Terça a domingo, das 18h às 23h" />
          </Campo>
          <Campo rotulo="Endereço" htmlFor="loja-endereco" opcional>
            <Input id="loja-endereco" value={endereco} onChange={(e) => setEndereco(e.target.value)} maxLength={200} placeholder="Ex: Rua das Flores, 120 - Centro" />
          </Campo>
          <Campo rotulo="Instagram" htmlFor="loja-instagram" opcional>
            <Input id="loja-instagram" prefix="@" value={instagram} onChange={(e) => setInstagram(e.target.value)} maxLength={60} autoCapitalize="none" />
          </Campo>
        </Secao>

        <Secao aria-labelledby="sec-whatsapp">
          <h2 id="sec-whatsapp">WhatsApp dos pedidos</h2>
          <Campo rotulo="Número com DDD" htmlFor="loja-whatsapp" dica="Os pedidos e as dúvidas dos clientes chegam neste número.">
            <Input id="loja-whatsapp" inputMode="tel" autoComplete="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(11) 98888-7777" />
          </Campo>
        </Secao>

        {!carrinho && (
          <Secao aria-labelledby="sec-sem-carrinho">
            <h2 id="sec-sem-carrinho">Entrega e pagamento</h2>
            <p>
              Seu cardápio está no jeito <strong>“Direto no WhatsApp”</strong>: o cliente fala com você pelo WhatsApp e vocês
              combinam entrega e pagamento por lá. Para o cliente escolher isso no próprio cardápio, mude para{' '}
              <strong>“Carrinho”</strong> em <LinkPainel href={`/minha-loja/${loja.slug}/aparencia`}>Aparência</LinkPainel>.
            </p>
          </Secao>
        )}

        {carrinho && (
          <Secao aria-labelledby="sec-entrega" {...focar('pedido')}>
            <h2 id="sec-entrega">Entrega e retirada</h2>
            <p className="sub">O que o cliente pode escolher ao finalizar o pedido.</p>
            <LinhaSwitch rotulo="Faz entrega" ligado={aceitaEntrega} aoMudar={setAceitaEntrega}>
              <div style={{ marginTop: 12 }}>
                <Campo rotulo="Taxa de entrega" htmlFor="loja-taxa" opcional dica="Deixe vazio para mostrar “a combinar”. Coloque 0 para entrega grátis.">
                  <Input id="loja-taxa" inputMode="decimal" prefix="R$" value={taxa} onChange={(e) => setTaxa(e.target.value)} placeholder="a combinar" />
                </Campo>
              </div>
            </LinhaSwitch>
            <LinhaSwitch rotulo="Cliente pode retirar na loja" ligado={aceitaRetirada} aoMudar={setAceitaRetirada} />
            <LinhaSwitch
              rotulo="Perguntar o dia"
              dica="Para encomendas: o cliente escolhe o dia em que quer receber ou buscar."
              ligado={pedeData}
              aoMudar={setPedeData}
            />
          </Secao>
        )}

        {carrinho && (
          <Secao aria-labelledby="sec-pagamento" {...focar('pedido')}>
            <h2 id="sec-pagamento">Formas de pagamento</h2>
            <p className="sub">O cliente escolhe uma delas ao finalizar o pedido. Você recebe direto, do seu jeito: o site não cobra nada.</p>
            <LinhaSwitch rotulo="Pix" ligado={aceitaPix} aoMudar={setAceitaPix}>
              <div style={{ marginTop: 12 }}>
                <Campo rotulo="Chave Pix" htmlFor="loja-pix" opcional dica="Se preencher, o cliente vê a chave ao finalizar o pedido, com botão de copiar.">
                  <Input id="loja-pix" value={chavePix} onChange={(e) => setChavePix(e.target.value)} maxLength={120} autoCapitalize="none" />
                </Campo>
              </div>
            </LinhaSwitch>
            <LinhaSwitch rotulo="Dinheiro" dica="O cliente pode pedir troco." ligado={aceitaDinheiro} aoMudar={setAceitaDinheiro} />
            <LinhaSwitch rotulo="Cartão" dica="Na entrega ou na retirada (maquininha)." ligado={aceitaCartao} aoMudar={setAceitaCartao} />
          </Secao>
        )}

        <BarraSalvar>
          {erro && (
            <p className="erro" role="alert">
              {erro}
            </p>
          )}
          <Button bloco tamanho="lg" onClick={salvar} carregando={salvando} disabled={!mudou}>
            {mudou ? 'Salvar dados da loja' : 'Tudo salvo'}
          </Button>
        </BarraSalvar>
      </CamposComBarra>

      <Secao aria-labelledby="sec-conta" style={{ marginTop: 28 }}>
        <h2 id="sec-conta">Seu acesso</h2>
        <p className="sub">O e-mail que você usa para entrar neste painel.</p>
        <div className="linha-botao">
          <span>{email}</span>
          <Button variante="secundario" tamanho="sm" icone={<KeyRound size={16} />} onClick={() => setTrocandoSenha(true)}>
            Trocar senha
          </Button>
        </div>
      </Secao>

      {trocandoSenha && <TrocarSenha aoFechar={() => setTrocandoSenha(false)} />}
    </ComPrevia>
  );
}
