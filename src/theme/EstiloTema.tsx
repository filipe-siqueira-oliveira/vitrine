import type { EstiloVisual } from '@/domain/tipos';
import type { TemaCompleto } from './montarTema';
import { cssDoEstilo, cssDoTema } from './variaveisCss';

/**
 * Injeta as variáveis CSS de um tema (cores) e do estilo (letra dos títulos).
 * Funciona no servidor (não precisa de JavaScript).
 * `loja` = true dá prioridade ao tema da loja sobre o tema padrão do site.
 */
export function EstiloTema({ tema, loja = false, estilo = 'vibrante' }: { tema: TemaCompleto; loja?: boolean; estilo?: EstiloVisual }) {
  return <style dangerouslySetInnerHTML={{ __html: cssDoTema(tema, loja) + cssDoEstilo(estilo) }} />;
}
