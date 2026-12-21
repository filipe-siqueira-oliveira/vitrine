import { describe, expect, it } from 'vitest';
import { esquemaLoja } from '@/data/esquemas/cardapio';
import { esquemaMensagensTextos } from '@/data/esquemas/lojista';
import { TEXTOS_PADRAO, textosDaLoja, textosParaGravar } from '@/domain/textos';
import { MENSAGENS_PADRAO } from '@/lib/whatsapp/mensagens-padrao';
import { modeloParaBanco, modeloParaTela } from '@/lib/whatsapp/variaveis';

describe('textos dos campos do pedido', () => {
  it('sem nada salvo (ou com lixo), vale o padrão', () => {
    expect(textosDaLoja({})).toEqual(TEXTOS_PADRAO);
    expect(textosDaLoja(null)).toEqual(TEXTOS_PADRAO);
    expect(textosDaLoja(['x'])).toEqual(TEXTOS_PADRAO);
    expect(textosDaLoja({ nomePergunta: 42, toString: 'x', chaveQueNaoExiste: 'oi' })).toEqual(TEXTOS_PADRAO);
  });

  it('usa o que a loja mudou; exemplo e ajuda podem ficar vazios, pergunta não', () => {
    const t = textosDaLoja({ nomeExemplo: '  Nome e sobrenome ', enderecoAjuda: '', nomePergunta: '   ' });
    expect(t.nomeExemplo).toBe('Nome e sobrenome');
    expect(t.enderecoAjuda).toBe('');
    expect(t.nomePergunta).toBe(TEXTOS_PADRAO.nomePergunta);
  });

  it('grava só o que ficou diferente do padrão', () => {
    expect(textosParaGravar({ ...TEXTOS_PADRAO })).toEqual({});
    expect(textosParaGravar({ ...TEXTOS_PADRAO, trocoExemplo: 'Ex.: 50', trocoAjuda: ' ', dataPergunta: '' })).toEqual({
      trocoExemplo: 'Ex.: 50',
      trocoAjuda: '',
    });
  });

  it('a página da loja lê os textos junto com o resto', () => {
    const loja = esquemaLoja.parse({
      slug: 'x', nome: 'Loja X', cor_principal: '#000000', cor_destaque: null, whatsapp: '5511988887777', modo_pedido: 'carrinho',
      aceita_entrega: true, aceita_retirada: true, aceita_pix: true, aceita_dinheiro: true, aceita_cartao: true, pede_data: false,
      msg_pedido_fim: '', msg_contato: null, textos: { obsItemExemplo: 'Ex.: sem laço' },
    });
    expect(loja.textos.obsItemExemplo).toBe('Ex.: sem laço');
    expect(loja.textos.nomePergunta).toBe(TEXTOS_PADRAO.nomePergunta);
    // Vazio = a loja não quer essa mensagem; null = usa a padrão.
    expect(loja.mensagens.pedidoFim).toBe('');
    expect(loja.mensagens.contato).toBeNull();
  });
});

describe('informações automáticas nas mensagens', () => {
  it('no painel aparecem com nomes claros, e voltam ao formato do banco', () => {
    expect(modeloParaTela('Olá, {loja}! Quero {item}[ - {preco}]')).toBe('Olá, {nome da loja}! Quero {nome do item}[ - {preço}]');
    for (const modelo of Object.values(MENSAGENS_PADRAO)) expect(modeloParaBanco(modeloParaTela(modelo))).toBe(modelo);
  });

  it('maiúsculas, acentos e espaços a mais não atrapalham', () => {
    expect(modeloParaBanco('{Nome da Loja} {PRECO} {preço} {  nome do   cliente }')).toBe('{loja} {preco} {preco} {cliente}');
  });

  it('nome desconhecido fica como foi digitado', () => {
    expect(modeloParaBanco('{nome do gato} {toString}')).toBe('{nome do gato} {toString}');
    expect(modeloParaTela('{toString} {constructor}')).toBe('{toString} {constructor}');
  });
});

describe('o que o painel grava em "Mensagens e textos"', () => {
  const mensagens = {
    pedidoInicio: modeloParaTela(MENSAGENS_PADRAO.pedidoInicio),
    pedidoFim: '',
    contato: 'Oi, {Nome da loja}! Tenho uma dúvida.  ',
    item: modeloParaTela(MENSAGENS_PADRAO.item),
  };

  it('mensagem igual à padrão vira null (segue o padrão se ele mudar); vazia fica vazia', () => {
    const r = esquemaMensagensTextos.parse({ mensagens, textos: { ...TEXTOS_PADRAO, nomeExemplo: 'Seu nome completo' } });
    expect(r.mensagens).toEqual({ pedidoInicio: null, pedidoFim: '', contato: 'Oi, {loja}! Tenho uma dúvida.', item: null });
    expect(r.textos).toEqual({ nomeExemplo: 'Seu nome completo' });
  });

  it('recusa mensagem ou texto longos demais', () => {
    expect(esquemaMensagensTextos.safeParse({ mensagens: { ...mensagens, contato: 'a'.repeat(1001) }, textos: {} }).success).toBe(false);
    expect(esquemaMensagensTextos.safeParse({ mensagens, textos: { nomeExemplo: 'a'.repeat(141) } }).success).toBe(false);
  });
});
