/** Formatações em português do Brasil. */

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 24.9 → "R$ 24,90" (com espaço que não quebra linha entre R$ e o número) */
export function formatarPreco(valor: number): string {
  return moeda.format(valor).replace(/\s/g, ' ');
}

/** "2026-12-24" → "24/12/2026 (quinta-feira)" */
export function formatarData(iso: string, comDiaDaSemana = true): string {
  const [a, m, d] = iso.split('-').map(Number);
  if (!a || !m || !d) return iso;
  const data = new Date(Date.UTC(a, m - 1, d, 12));
  const curta = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}`;
  if (!comDiaDaSemana) return curta;
  const dia = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' }).format(data);
  return `${curta} (${dia})`;
}

/** "5511988887777" → "(11) 98888-7777" */
export function formatarTelefone(digitos: string): string {
  const d = digitos.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digitos;
}

/** Lê um valor digitado ("100", "100,50", "R$ 1.234,56") como número. */
export function lerValor(texto: string): number | null {
  const limpo = texto.replace(/[^\d,.-]/g, '');
  if (!limpo) return null;
  const normalizado = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo;
  const n = Number(normalizado);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
}

/** Iniciais para o selo da loja sem logo: "Chapa do Tonho" → "CT" */
export function iniciais(nome: string): string {
  const ignorar = new Set(['de', 'da', 'do', 'das', 'dos', 'e', '&']);
  const palavras = nome.split(/\s+/).filter((p) => p && !ignorar.has(p.toLowerCase()));
  const letras = (palavras.length > 1 ? [palavras[0], palavras[palavras.length - 1]] : palavras).map((p) =>
    p.charAt(0).toUpperCase(),
  );
  return letras.join('') || '•';
}
