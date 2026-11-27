/**
 * Preenche um modelo de mensagem com variáveis.
 *
 *   {loja}           → substituído pelo valor
 *   [ - {preco}]     → o trecho entre colchetes SÓ aparece se todas as variáveis dele
 *                      tiverem valor. Assim não sobra "- " nem "R$ undefined".
 *
 * Exemplo: "Tenho interesse em: {item}[ - {preco}]"
 *   com preço → "Tenho interesse em: Bolo - R$ 120,00"
 *   sem preço → "Tenho interesse em: Bolo"
 */
export type VariaveisModelo = Record<string, string | number | null | undefined>;

const temValor = (v: unknown) => v !== null && v !== undefined && String(v).trim() !== '';

export function renderizarModelo(modelo: string, variaveis: VariaveisModelo): string {
  // 1) Trechos opcionais [ ... ]
  const comOpcionais = modelo.replace(/\[([^[\]]*)\]/g, (_, trecho: string) => {
    const nomes = [...trecho.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    return nomes.every((n) => temValor(variaveis[n])) ? trecho : '';
  });

  // 2) Variáveis soltas (vazias viram nada)
  const preenchido = comOpcionais.replace(/\{(\w+)\}/g, (_, nome: string) =>
    temValor(variaveis[nome]) ? String(variaveis[nome]).trim() : '',
  );

  // 3) Limpeza de restos de frase em cada linha
  return preenchido
    .split('\n')
    .map((linha) =>
      linha
        .replace(/[ \t]{2,}/g, ' ')
        .replace(/\(\s*\)/g, '')
        .replace(/\s+([,.!?;])/g, '$1')
        .replace(/\s*[-–—|·,]\s*$/g, '')
        .trimEnd(),
    )
    .join('\n')
    .trim();
}
