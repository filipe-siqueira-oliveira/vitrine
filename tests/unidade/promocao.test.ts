import { describe, expect, it } from 'vitest';
import { lerPercentual, percentualDesconto, precoComDesconto } from '@/domain/promocao';

describe('promoção por %', () => {
  it('10% de R$ 140 dá R$ 126 e volta a mostrar 10%', () => {
    expect(precoComDesconto(140, 10)).toBe(126);
    expect(percentualDesconto(140, 126)).toBe(10);
  });

  it('arredonda ao centavo sem erro de vírgula (15% de R$ 19,90 = R$ 16,92)', () => {
    expect(precoComDesconto(19.9, 15)).toBe(16.92);
    expect(percentualDesconto(19.9, 16.92)).toBe(15);
  });

  it('aceita % quebrado (12,5% de R$ 40 = R$ 35)', () => {
    expect(precoComDesconto(40, 12.5)).toBe(35);
  });

  it('sem desconto de verdade não mostra etiqueta', () => {
    expect(percentualDesconto(140, 140)).toBeNull();
    expect(percentualDesconto(140, 150)).toBeNull();
    expect(percentualDesconto(100, 99.6)).toBeNull(); // menos de 1%
    expect(percentualDesconto(null, 10)).toBeNull();
    expect(percentualDesconto(10, null)).toBeNull();
  });

  it('lê o que a lojista digita no campo de %', () => {
    expect(lerPercentual('10')).toBe(10);
    expect(lerPercentual('10%')).toBe(10);
    expect(lerPercentual(' 12,5 ')).toBe(12.5);
    expect(lerPercentual('')).toBeNull();
    expect(lerPercentual('0')).toBeNull();
    expect(lerPercentual('100')).toBeNull();
    expect(lerPercentual('abc')).toBeNull();
  });
});
