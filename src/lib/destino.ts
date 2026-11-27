/**
 * Para onde mandar a pessoa depois do login (o `?voltar=` da tela /entrar).
 * Só aceita as áreas privadas do próprio site, para ninguém usar o link de login
 * para redirecionar para outro site.
 */
export function destinoSeguro(valor: string | null | undefined, padrao = '/minha-loja'): string {
  return valor && /^\/(controle|minha-loja)(\/[a-z0-9-]+)*$/.test(valor) ? valor : padrao;
}
