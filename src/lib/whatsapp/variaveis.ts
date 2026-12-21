/**
 * Informações que entram sozinhas nas mensagens do WhatsApp.
 *
 * No banco o modelo usa nomes curtos ({loja}); no painel o lojista vê e digita nomes
 * claros ({nome da loja}). Maiúsculas e acentos não importam: {Preço}, {preco} e
 * {PRECO} valem igual. Nome desconhecido fica como foi digitado.
 */
export const VARIAVEIS = {
  loja: 'nome da loja',
  cliente: 'nome do cliente',
  item: 'nome do item',
  preco: 'preço',
  categoria: 'categoria',
} as const;

export type Variavel = keyof typeof VARIAVEIS;

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const PELO_NOME = new Map<string, Variavel>(
  (Object.keys(VARIAVEIS) as Variavel[]).flatMap((chave) => [
    [normalizar(VARIAVEIS[chave]), chave],
    [chave, chave],
  ]),
);

/** {loja} → {nome da loja}, para mostrar no painel. */
export function modeloParaTela(modelo: string): string {
  return modelo.replace(/\{(\w+)\}/g, (trecho, chave: string) =>
    Object.hasOwn(VARIAVEIS, chave) ? `{${VARIAVEIS[chave as Variavel]}}` : trecho,
  );
}

/** {nome da loja} → {loja}, para gravar e para montar a mensagem. */
export function modeloParaBanco(texto: string): string {
  return texto.replace(/\{([^{}\n]+)\}/g, (trecho, nome: string) => {
    const chave = PELO_NOME.get(normalizar(nome));
    return chave ? `{${chave}}` : trecho;
  });
}
