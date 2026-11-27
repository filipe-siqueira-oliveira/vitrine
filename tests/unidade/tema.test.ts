import { describe, expect, it } from 'vitest';
import { contraste, textoSobre } from '@/theme/cores';
import { cssDoEstilo } from '@/theme/variaveisCss';
import { montarTema } from '@/theme/montarTema';

function corAleatoria(semente: number) {
  // gerador simples e determinístico para o teste ser repetível
  const x = Math.sin(semente) * 10000;
  return `#${Math.floor((x - Math.floor(x)) * 0xffffff).toString(16).padStart(6, '0')}`;
}

describe('contraste garantido para QUALQUER cor de loja', () => {
  const cores = Array.from({ length: 3000 }, (_, i) => corAleatoria(i + 1));
  cores.push('#FFFFFF', '#000000', '#FFFF00', '#00FF00', '#808080', '#F4B41A', '#4A2B29', '#F29CB7');

  it('texto sobre a cor principal sempre passa no padrão AA (4,5:1)', () => {
    for (const cor of cores) expect(contraste(cor, textoSobre(cor)), cor).toBeGreaterThanOrEqual(4.5);
  });

  it('nos dois temas: textos, preços e botões ficam legíveis', () => {
    for (let i = 0; i < cores.length; i++) {
      const tema = montarTema({ principal: cores[i], destaque: cores[(i * 7) % cores.length] });
      for (const p of [tema.claro, tema.escuro]) {
        const msg = `${cores[i]} / ${cores[(i * 7) % cores.length]}`;
        expect(contraste(p.texto, p.fundo), msg).toBeGreaterThanOrEqual(12);
        expect(contraste(p.textoSuave, p.fundo), msg).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.sobreFaixa, p.faixa), msg).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.sobreDestaque, p.destaque), msg).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.destaqueTexto, p.superficie), msg).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.marcaTexto, p.fundo), msg).toBeGreaterThanOrEqual(4.5);
        expect(contraste(p.faixa, p.fundo), msg).toBeGreaterThanOrEqual(1.2);
      }
    }
  });
});

describe('marca quase preta no tema escuro', () => {
  it('a faixa continua preta (o fundo clareia um pouco para separar)', () => {
    const { escuro } = montarTema({ principal: '#000000', destaque: '#F4AB10' });
    expect(escuro.faixa.toUpperCase()).toBe('#000000');
    expect(contraste(escuro.faixa, escuro.fundo)).toBeGreaterThanOrEqual(1.2);
    expect(contraste(escuro.texto, escuro.fundo)).toBeGreaterThanOrEqual(12);
  });
  it('marcas comuns não mudam de fundo', () => {
    const normal = montarTema({ principal: '#E4572E' }).escuro.fundo;
    const outra = montarTema({ principal: '#3046C5' }).escuro.fundo;
    expect(contraste(normal, outra)).toBeLessThan(1.05);
  });
});

describe('estilo visual da loja', () => {
  it('vibrante usa os valores padrão (não gera CSS); elegante troca a letra dos títulos', () => {
    expect(cssDoEstilo('vibrante')).toBe('');
    expect(cssDoEstilo('elegante')).toContain('--titulo-familia:var(--fonte-serifa)');
  });
});
