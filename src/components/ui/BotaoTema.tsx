'use client';
/**
 * Alterna entre tema claro e escuro. O ícone certo aparece via CSS (pelo atributo
 * data-tema do <html>), então não há diferença entre servidor e navegador.
 */
import { Moon, Sun } from 'lucide-react';
import styled from 'styled-components';
import { alternarModo } from '@/theme/modo';
import { IconButton, type VarianteIconButton } from './IconButton';

const Icones = styled.span`
  display: grid;
  > * { grid-area: 1 / 1; }
  .sol { display: none; }
  :root[data-tema='escuro'] & .sol { display: block; }
  :root[data-tema='escuro'] & .lua { display: none; }
`;

export function BotaoTema({ variante = 'superficie' }: { variante?: VarianteIconButton }) {
  return (
    <IconButton rotulo="Alternar tema claro ou escuro" variante={variante} onClick={alternarModo}>
      <Icones>
        <Moon className="lua" size={20} />
        <Sun className="sol" size={20} />
      </Icones>
    </IconButton>
  );
}
