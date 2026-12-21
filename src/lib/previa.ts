/**
 * Prévia da aparência (estilo, cores e jeito de pedir) antes de salvar.
 * O painel monta o endereço /previa/<loja>?estilo=...&modo=...&principal=...&destaque=...
 * e a página de prévia lê esses valores. Valor inválido é ignorado (fica o da loja).
 */
import type { EstiloVisual, ModoPedido } from '@/domain/tipos';

export interface Aparencia {
  estilo: EstiloVisual;
  /** Jeito de pedir: carrinho ou direto no WhatsApp */
  modo: ModoPedido;
  principal: string;
  /** null = usa a cor principal também como destaque */
  destaque: string | null;
}

const COR = /^#[0-9A-Fa-f]{6}$/;
export const corValida = (v: unknown): v is string => typeof v === 'string' && COR.test(v);

type Parametros = Record<string, string | string[] | undefined>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function lerPrevia(params: Parametros, atual: Aparencia): Aparencia {
  const estilo = um(params.estilo);
  const principal = um(params.principal);
  const destaque = um(params.destaque);
  const modo = um(params.modo);
  return {
    estilo: estilo === 'vibrante' || estilo === 'elegante' ? estilo : atual.estilo,
    modo: modo === 'carrinho' || modo === 'direto' ? modo : atual.modo,
    principal: corValida(principal) ? principal.toUpperCase() : atual.principal,
    destaque: destaque === '' ? null : corValida(destaque) ? destaque.toUpperCase() : atual.destaque,
  };
}

export function urlPrevia(slug: string, a: Aparencia): string {
  const q = new URLSearchParams({ estilo: a.estilo, modo: a.modo, principal: a.principal, destaque: a.destaque ?? '' });
  return `/previa/${encodeURIComponent(slug)}?${q.toString()}`;
}
