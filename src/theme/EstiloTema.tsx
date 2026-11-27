import type { TemaCompleto } from './montarTema';
import { cssDoTema } from './variaveisCss';

/**
 * Injeta as variáveis CSS de um tema. Funciona no servidor (não precisa de JavaScript).
 * `loja` = true dá prioridade ao tema da loja sobre o tema padrão do site.
 */
export function EstiloTema({ tema, loja = false }: { tema: TemaCompleto; loja?: boolean }) {
  return <style dangerouslySetInnerHTML={{ __html: cssDoTema(tema, loja) }} />;
}
