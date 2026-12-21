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
