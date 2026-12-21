/**
 * TEXTOS DOS CAMPOS que o cliente preenche, no pedido e na janela do item.
 *
 * Cada loja pode mudar qualquer um pelo painel (aba "Mensagens e textos"). O banco guarda
 * só o que a loja mudou (coluna lojas.textos); o resto vem daqui.
 *
 *   …Pergunta → o título do campo (ex.: "Seu nome"). Não pode ficar vazio.
 *   …Exemplo  → o texto cinza dentro do campo, que some quando o cliente digita.
 *   …Ajuda    → a frase pequena embaixo do campo.
 * Exemplo e ajuda podem ficar vazios: aí o campo aparece sem eles.
 */
export const TEXTOS_PADRAO = {
  nomePergunta: 'Seu nome',
  nomeExemplo: 'Como a loja pode te chamar?',
  receberPergunta: 'Como você quer receber?',
  enderecoPergunta: 'Endereço de entrega',
  enderecoExemplo: 'Ex.: Rua das Flores, 120, Centro, apto 31',
  enderecoAjuda: 'Rua, número, bairro e complemento',
  pagarPergunta: 'Como você vai pagar?',
  trocoPergunta: 'Troco para quanto?',
  trocoExemplo: 'Ex.: 100',
  trocoAjuda: 'Deixe em branco se não precisar de troco.',
  dataPergunta: 'Data desejada',
  dataAjuda: 'A loja confirma a disponibilidade pelo WhatsApp.',
  observacoesPergunta: 'Observações',
  observacoesExemplo: 'Ex.: tocar o interfone 31',
  obsItemPergunta: 'Alguma observação?',
  obsItemExemplo: 'Ex.: um detalhe ou pedido especial',
} as const;

export type ChaveTexto = keyof typeof TEXTOS_PADRAO;
export type TextosLoja = Record<ChaveTexto, string>;

export const CHAVES_TEXTO = Object.keys(TEXTOS_PADRAO) as ChaveTexto[];
export const MAX_TEXTO = 140;

export const ehPergunta = (chave: ChaveTexto) => chave.endsWith('Pergunta');

/** Lê o que veio do banco. Chave desconhecida é ignorada; pergunta vazia volta ao padrão. */
export function textosDaLoja(salvos: unknown): TextosLoja {
  const lidos = salvos && typeof salvos === 'object' && !Array.isArray(salvos) ? (salvos as Record<string, unknown>) : {};
  const textos: TextosLoja = { ...TEXTOS_PADRAO };
  for (const chave of CHAVES_TEXTO) {
    const valor = Object.hasOwn(lidos, chave) ? lidos[chave] : undefined;
    if (typeof valor !== 'string') continue;
    const limpo = valor.trim().slice(0, MAX_TEXTO);
    if (limpo || !ehPergunta(chave)) textos[chave] = limpo;
  }
  return textos;
}

/** O que gravar no banco: só o que ficou diferente do padrão. */
export function textosParaGravar(textos: Partial<Record<ChaveTexto, string>>): Partial<TextosLoja> {
  const gravar: Partial<TextosLoja> = {};
  for (const chave of CHAVES_TEXTO) {
    const valor = textos[chave]?.trim();
    if (valor === undefined || valor === TEXTOS_PADRAO[chave]) continue;
    if (!valor && ehPergunta(chave)) continue;
    gravar[chave] = valor;
  }
  return gravar;
}
