/** "X-Bacon Duplo!.jpg" → "x-bacon-duplo" */
export function paraSlug(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function lerArgumentos(argv = process.argv.slice(2)) {
  const posicionais: string[] = [];
  const opcoes: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [chave, valor] = a.slice(2).split('=');
      if (valor !== undefined) opcoes[chave] = valor;
      else if (argv[i + 1] && !argv[i + 1].startsWith('--')) opcoes[chave] = argv[++i];
      else opcoes[chave] = true;
    } else posicionais.push(a);
  }
  return { posicionais, opcoes };
}
