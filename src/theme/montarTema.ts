/**
 * ÚNICA FONTE das cores do site.
 *
 * Recebe as 2 cores da loja (principal e destaque) e calcula as paletas clara e escura.
 * Essas paletas alimentam:
 *   - as variáveis CSS usadas pelo styled-components (ver `variaveisCss.ts`)
 *   - os tokens do ConfigProvider do antd (ver `antd.ts`)
 */
import {
  ajustarContraste,
  comAlfa,
  contraste,
  garantirSeparacao,
  hexParaOklch,
  hexValido,
  normalizarHex,
  oklch,
  textoSobre,
} from './cores';

export type ModoTema = 'claro' | 'escuro';

export interface Paleta {
  fundo: string;
  superficie: string;
  superficieElevada: string;
  superficieAfundada: string;
  borda: string;
  bordaForte: string;
  texto: string;
  textoSuave: string;
  textoFraco: string;
  /** Faixa do topo (cor principal, ajustada só se sumir no fundo) */
  faixa: string;
  sobreFaixa: string;
  /** Cor principal usada como texto/ícone sobre o fundo (contraste garantido) */
  marcaTexto: string;
  /** Cor de destaque: cupons, botões de ação, barra do pedido */
  destaque: string;
  sobreDestaque: string;
  /** Cor de destaque usada como texto sobre a superfície (preço promocional etc.) */
  destaqueTexto: string;
  /** Fundo suave com o tom do destaque (selos, áreas selecionadas) */
  destaqueSuave: string;
  perigo: string;
  sucesso: string;
  aviso: string;
  whatsapp: string;
  foco: string;
  sombra: string;
  sobreposicao: string;
}

export interface CoresLoja {
  principal: string;
  destaque?: string | null;
}

export interface TemaCompleto {
  claro: Paleta;
  escuro: Paleta;
}

/** Cores do próprio produto (página inicial, controle, páginas neutras). */
export const CORES_PADRAO: CoresLoja = { principal: '#3046C5', destaque: '#3046C5' };

function montarPaleta(cores: CoresLoja, modo: ModoTema): Paleta {
  const principal = normalizarHex(cores.principal);
  const destaqueBase = hexValido(cores.destaque) ? normalizarHex(cores.destaque) : principal;
  const { c, h } = hexParaOklch(principal);

  // Neutros "tingidos" com o tom da marca: cada loja tem seu branco e seu escuro.
  // Marcas quase sem cor (preto, cinza) ficam com neutros puros.
  const tinta = c < 0.02 ? 0 : Math.min(c * 0.06, 0.008);
  const n = (l: number, fator = 1) => oklch(l, tinta * fator, h);

  if (modo === 'claro') {
    // Fundo claro quase branco: só um sopro do tom da marca (nada de "bege")
    const fundo = n(0.982, 0.5);
    const superficie = n(0.997, 0.15);
    const texto = n(0.2, 1.6);
    const faixa = garantirSeparacao(principal, fundo, 1.22);
    const destaque = garantirSeparacao(destaqueBase, superficie, 1.45);
    return {
      fundo,
      superficie,
      superficieElevada: '#FFFFFF',
      superficieAfundada: n(0.952, 1.4),
      borda: n(0.905, 1.5),
      bordaForte: n(0.82, 1.5),
      texto,
      textoSuave: n(0.44, 1.8),
      textoFraco: n(0.57, 1.2),
      faixa,
      sobreFaixa: textoSobre(faixa, texto),
      marcaTexto: ajustarContraste(principal, fundo, 4.5),
      destaque,
      sobreDestaque: textoSobre(destaque, texto),
      destaqueTexto: ajustarContraste(destaqueBase, superficie, 4.5),
      destaqueSuave: comAlfa(destaqueBase, 0.14),
      perigo: '#B42318',
      sucesso: '#167A3E',
      aviso: '#A15C07',
      whatsapp: ajustarContraste('#25D366', superficie, 3.2),
      foco: ajustarContraste(destaqueBase, fundo, 3),
      sombra: comAlfa(n(0.25, 2), 0.14),
      sobreposicao: comAlfa(n(0.15, 2), 0.5),
    };
  }

  // Marca quase preta (ex.: logo preto): em vez de clarear a faixa até virar um cinza sem
  // graça, a faixa continua preta e o FUNDO clareia um pouco, só o suficiente para separar.
  const marcaPreta = hexParaOklch(principal).l < 0.2;
  let d = 0;
  if (marcaPreta) while (d < 0.08 && contraste(principal, n(0.165 + d, 1.5)) < 1.25) d += 0.01;

  const fundo = n(0.165 + d, 1.5);
  const superficie = n(0.205 + d, 1.5);
  const texto = n(0.955, 0.6);
  const faixa =
    marcaPreta && contraste(principal, fundo) >= 1.2
      ? principal
      : contraste(principal, fundo) < 1.35
        ? garantirSeparacao(principal, fundo, 1.35)
        : principal;
  const destaque = garantirSeparacao(destaqueBase, superficie, 2.2);
  return {
    fundo,
    superficie,
    superficieElevada: n(0.245 + d, 1.5),
    superficieAfundada: n(0.135 + d, 1.5),
    borda: n(0.3 + d, 1.5),
    bordaForte: n(0.4 + d, 1.5),
    texto,
    textoSuave: n(0.78, 1),
    textoFraco: n(0.64, 1),
    faixa,
    sobreFaixa: textoSobre(faixa, n(0.18, 1.6)),
    marcaTexto: ajustarContraste(principal, fundo, 4.5),
    destaque,
    sobreDestaque: textoSobre(destaque, n(0.18, 1.6)),
    destaqueTexto: ajustarContraste(destaqueBase, superficie, 4.5),
    destaqueSuave: comAlfa(destaque, 0.2),
    perigo: '#F97066',
    sucesso: '#4ADE80',
    aviso: '#FDB022',
    whatsapp: ajustarContraste('#25D366', superficie, 3.2),
    foco: ajustarContraste(destaqueBase, fundo, 3),
    sombra: 'rgba(0, 0, 0, 0.45)',
    sobreposicao: 'rgba(0, 0, 0, 0.6)',
  };
}

export function montarTema(cores: CoresLoja): TemaCompleto {
  return { claro: montarPaleta(cores, 'claro'), escuro: montarPaleta(cores, 'escuro') };
}

export const TEMA_PADRAO = montarTema(CORES_PADRAO);
