/**
 * Utilitários de cor sem dependências.
 *
 * - Contraste segue a fórmula da WCAG 2 (a mesma usada pelos verificadores de acessibilidade).
 * - Ajustes de claridade usam OKLCH, um espaço de cor "perceptual": mexer na claridade
 *   não muda o tom (vermelho continua vermelho), ao contrário de HSL.
 */

export type Oklch = { l: number; c: number; h: number };
type Rgb = { r: number; g: number; b: number };

const HEX = /^#?([0-9a-f]{6})$/i;

export function hexValido(valor: string | null | undefined): valor is string {
  return !!valor && HEX.test(valor.trim());
}

export function normalizarHex(valor: string): string {
  const m = HEX.exec(valor.trim());
  if (!m) throw new Error(`Cor inválida: "${valor}". Use o formato #RRGGBB, ex: #E4572E.`);
  return `#${m[1].toUpperCase()}`;
}

function hexParaRgb(hex: string): Rgb {
  const v = normalizarHex(hex).slice(1);
  return {
    r: parseInt(v.slice(0, 2), 16) / 255,
    g: parseInt(v.slice(2, 4), 16) / 255,
    b: parseInt(v.slice(4, 6), 16) / 255,
  };
}

const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

function rgbParaHex({ r, g, b }: Rgb): string {
  const p = (v: number) =>
    Math.round(limitar(v) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`.toUpperCase();
}

const paraLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const paraGama = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

export function luminancia(hex: string): number {
  const { r, g, b } = hexParaRgb(hex);
  return 0.2126 * paraLinear(r) + 0.7152 * paraLinear(g) + 0.0722 * paraLinear(b);
}

/** Razão de contraste WCAG entre duas cores (1 a 21). Texto normal precisa de 4,5. */
export function contraste(a: string, b: string): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function hexParaOklch(hex: string): Oklch {
  const { r, g, b } = hexParaRgb(hex);
  const lr = paraLinear(r);
  const lg = paraLinear(g);
  const lb = paraLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: Math.sqrt(A * A + B * B), h };
}

function oklchParaLinear({ l, c, h }: Oklch): Rgb {
  const hr = (h * Math.PI) / 180;
  const A = c * Math.cos(hr);
  const B = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return {
    r: 4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    g: -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    b: -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  };
}

const dentroDoGamut = ({ r, g, b }: Rgb) =>
  [r, g, b].every((v) => v >= -0.0001 && v <= 1.0001);

/** Converte OKLCH para hex, reduzindo a saturação se a cor não existir em telas comuns (sRGB). */
export function oklchParaHex(cor: Oklch): string {
  const alvo = { ...cor, l: limitar(cor.l) };
  const montar = (c: number) => {
    const lin = oklchParaLinear({ ...alvo, c });
    return rgbParaHex({ r: paraGama(limitar(lin.r)), g: paraGama(limitar(lin.g)), b: paraGama(limitar(lin.b)) });
  };
  if (dentroDoGamut(oklchParaLinear(alvo))) return montar(alvo.c);
  let baixo = 0;
  let alto = alvo.c;
  for (let i = 0; i < 24; i++) {
    const meio = (baixo + alto) / 2;
    if (dentroDoGamut(oklchParaLinear({ ...alvo, c: meio }))) baixo = meio;
    else alto = meio;
  }
  return montar(baixo);
}

export const oklch = (l: number, c: number, h: number) => oklchParaHex({ l, c, h });

/**
 * Escolhe a cor de texto legível sobre um fundo colorido.
 * Prefere branco quando ele passa no padrão AA (4,5:1), porque combina melhor com cores
 * de marca saturadas; senão usa a tinta escura. Matematicamente, uma das duas sempre passa.
 */
export function textoSobre(fundo: string, tintaEscura = '#15120E'): string {
  if (contraste(fundo, '#FFFFFF') >= 4.5) return '#FFFFFF';
  if (contraste(fundo, tintaEscura) >= 4.5) return tintaEscura;
  return '#000000';
}

/**
 * Clareia ou escurece a cor (mantendo o tom) até atingir o contraste mínimo com o fundo.
 * Usada quando a cor da marca aparece como texto ou ícone.
 */
export function ajustarContraste(cor: string, fundo: string, minimo: number): string {
  if (contraste(cor, fundo) >= minimo) return normalizarHex(cor);
  const base = hexParaOklch(cor);
  const fundoClaro = luminancia(fundo) > 0.18;
  let l = base.l;
  for (let i = 0; i < 60; i++) {
    l = limitar(l + (fundoClaro ? -0.01 : 0.01));
    const tentativa = oklchParaHex({ ...base, l });
    if (contraste(tentativa, fundo) >= minimo || l === 0 || l === 1) return tentativa;
  }
  return fundoClaro ? '#000000' : '#FFFFFF';
}

/** Garante que uma cor se destaque minimamente do fundo (ex: faixa do topo, botões). */
export function garantirSeparacao(cor: string, fundo: string, minimo: number): string {
  return ajustarContraste(cor, fundo, minimo);
}

/** Cor com transparência, no formato rgba() (aceito pelo CSS e pelo antd). */
export function comAlfa(hex: string, alfa: number): string {
  const { r, g, b } = hexParaRgb(hex);
  return `rgba(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)}, ${alfa})`;
}
