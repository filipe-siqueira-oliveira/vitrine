'use client';
/**
 * Liga o antd ao tema do site: mesmas paletas do styled-components, algoritmo
 * claro/escuro do antd, textos em português.
 */
import { ConfigProvider } from 'antd';
import ptBR from 'antd/locale/pt_BR';
import { useMemo, type ReactNode } from 'react';
import { configAntd } from '@/theme/antd';
import { useModoTema } from '@/theme/modo';
import type { ModoTema, TemaCompleto } from '@/theme/montarTema';

interface Props {
  tema: TemaCompleto;
  /** Modo usado na renderização do servidor (o navegador corrige logo em seguida). */
  modoServidor?: ModoTema;
  children: ReactNode;
}

export function ProvedorAntd({ tema, modoServidor = 'claro', children }: Props) {
  const modo = useModoTema(modoServidor);
  const config = useMemo(() => configAntd(tema[modo], modo), [tema, modo]);
  return (
    <ConfigProvider theme={config} locale={ptBR} wave={{ disabled: true }}>
      {children}
    </ConfigProvider>
  );
}
