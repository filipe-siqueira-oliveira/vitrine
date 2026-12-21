import { describe, expect, it } from 'vitest';
import { lerPrevia, urlPrevia, type Aparencia } from '@/lib/previa';

const atual: Aparencia = { estilo: 'vibrante', modo: 'carrinho', principal: '#000000', destaque: '#F4AB10' };

describe('prévia da aparência', () => {
  it('ida e volta: o endereço montado pelo painel é lido igual pela página de prévia', () => {
    const escolha: Aparencia = { estilo: 'elegante', modo: 'direto', principal: '#4A2B29', destaque: null };
    const url = new URL(urlPrevia('ponto-de-acucar', escolha), 'http://x');
    expect(url.pathname).toBe('/previa/ponto-de-acucar');
    expect(lerPrevia(Object.fromEntries(url.searchParams), atual)).toEqual(escolha);
  });
  it('valores inválidos são ignorados (fica o da loja)', () => {
    expect(lerPrevia({ estilo: 'neon', modo: 'drone', principal: 'vermelho', destaque: '#12' }, atual)).toEqual(atual);
    expect(lerPrevia({}, atual)).toEqual(atual);
  });
  it('cores em minúsculas viram maiúsculas', () => {
    expect(lerPrevia({ principal: '#e4572e' }, atual).principal).toBe('#E4572E');
  });
});

/* ------------------------------ prévia ao vivo ------------------------------ */

import { validarCardapio } from '@/data/esquemas/validarCardapio';
import { opcoesParaPrevia } from '@/components/lojista/opcoesEdicao';
import { aplicarFotos, aplicarRascunho, ID_ITEM_NOVO, lerMensagemRascunho, MSG_RASCUNHO, versaoDe } from '@/lib/previa';

const linha = {
  id: 'l1', slug: 'doces', nome: 'Doces da Ana', descricao: null, logo: null, cor_principal: '#E4572E', cor_destaque: null,
  whatsapp: '5511988887777', instagram: null, horario: null, endereco: null, modo_pedido: 'carrinho', estilo: 'vibrante',
  aceita_entrega: true, aceita_retirada: true, taxa_entrega: null, aceita_pix: true, aceita_dinheiro: true, aceita_cartao: true,
  chave_pix: null, pede_data: false, msg_item: null, msg_pedido_inicio: null, msg_pedido_fim: null, msg_contato: null, textos: {},
  categorias: [],
  itens: [
    { id: 'a', nome: 'Bolo', categoria: null, descricao: null, preco: 50, preco_promocional: null, promocao: false, foto: 'bolo.webp', ordem: 1, disponivel: true, opcoes: [] },
    { id: 'b', nome: 'Torta', categoria: null, descricao: null, preco: 40, preco_promocional: null, promocao: false, foto: null, ordem: 2, disponivel: true, opcoes: [] },
  ],
};
const montar = (r: Parameters<typeof aplicarRascunho>[1]) => {
  const c = validarCardapio(aplicarRascunho(linha, r)).cardapio!;
  return aplicarFotos(c, r);
};
const itensDe = (c: ReturnType<typeof montar>) => c.secoes.flatMap((s) => s.itens);

describe('prévia ao vivo (rascunho do painel)', () => {
  it('mostra o que está sendo digitado na loja, sem mexer no que não pode', () => {
    const c = montar({ loja: { nome: 'Doces da Ana Paula', cor_principal: '#112233', slug: 'roubado', itens: [] } });
    expect(c.loja.nome).toBe('Doces da Ana Paula');
    expect(c.loja.cores.principal).toBe('#112233');
    expect(c.loja.slug).toBe('doces');
    expect(itensDe(c)).toHaveLength(2);
  });

  it('item editado troca o salvo; promoção aparece; foto nova (ainda não enviada) entra no lugar', () => {
    const c = montar({
      item: {
        linha: { id: 'a', nome: 'Bolo de cenoura', preco: 50, promocao: true, preco_promocional: 45, categoria: null, disponivel: true, visivel: true, opcoes: [] },
        fotoUrl: 'blob:http://x/123',
      },
    });
    const bolo = itensDe(c).find((i) => i.id === 'a')!;
    expect(bolo.nome).toBe('Bolo de cenoura');
    expect(bolo.preco).toBe(45);
    expect(bolo.precoAnterior).toBe(50);
    expect(bolo.fotoUrl).toBe('blob:http://x/123');
    expect(c.promocoes.map((i) => i.id)).toEqual(['a']);
    expect(itensDe(c).map((i) => i.id)).toEqual(['a', 'b']);
  });

  it('item novo entra no fim; item escondido some; foto removida some', () => {
    const novo = montar({ item: { linha: { id: null, nome: 'Pudim', preco: 20, categoria: null, disponivel: true, visivel: true, opcoes: [] } } });
    expect(itensDe(novo).map((i) => i.id)).toEqual(['a', 'b', ID_ITEM_NOVO]);
    const escondido = montar({ item: { linha: { id: 'a', nome: 'Bolo', visivel: false } } });
    expect(itensDe(escondido).map((i) => i.id)).toEqual(['b']);
    const semFoto = montar({ item: { linha: { id: 'a', nome: 'Bolo', preco: 50, disponivel: true, visivel: true, opcoes: [] }, fotoUrl: null } });
    expect(itensDe(semFoto).find((i) => i.id === 'a')!.fotoUrl).toBeNull();
  });

  it('logo escolhido aparece antes de enviar', () => {
    expect(montar({ logoUrl: 'blob:http://x/logo' }).loja.logoUrl).toBe('blob:http://x/logo');
  });

  it('mensagem fora do formato é ignorada; colunas proibidas são tiradas', () => {
    expect(lerMensagemRascunho(null)).toBeNull();
    expect(lerMensagemRascunho({ tipo: 'outra', rascunho: {} })).toBeNull();
    const m = lerMensagemRascunho({
      tipo: MSG_RASCUNHO,
      rascunho: { loja: { nome: 'X', demonstracao: true, whatsapp: '1' }, item: { linha: { id: 7, nome: 'Y', loja: 'outra' } } },
      foco: { tipo: 'item', id: 'a', abrir: true },
      vezFoco: 3,
    })!;
    expect(m.rascunho.loja).toEqual({ nome: 'X' });
    expect(m.rascunho.item!.linha).toEqual({ nome: 'Y', id: null, visivel: true });
    expect(m.foco).toEqual({ tipo: 'item', id: 'a', abrir: true });
    expect(m.vezFoco).toBe(3);
  });

  it('opções pela metade não derrubam o item da prévia', () => {
    expect(
      opcoesParaPrevia([
        { titulo: 'Bebida', escolhas: [{ nome: 'Suco', acrescimo: '' }, { nome: '', acrescimo: '' }, { nome: 'suco', acrescimo: '' }, { nome: 'Espumante', acrescimo: '10,00' }] },
        { titulo: '', escolhas: [{ nome: 'Sem grupo', acrescimo: '' }] },
        { titulo: 'Panetone', escolhas: [{ nome: '', acrescimo: '' }] },
      ]),
    ).toEqual([{ titulo: 'Bebida', escolhas: [{ nome: 'Suco', acrescimo: 0 }, { nome: 'Espumante', acrescimo: 10 }] }]);
  });

  it('a versão muda quando os dados salvos mudam', () => {
    expect(versaoDe([1, 'a'])).toBe(versaoDe([1, 'a']));
    expect(versaoDe([1, 'a'])).not.toBe(versaoDe([1, 'b']));
  });
});
