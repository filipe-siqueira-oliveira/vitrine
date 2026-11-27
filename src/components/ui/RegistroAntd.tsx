'use client';
/** Coleta o CSS do antd no servidor (evita "piscar" sem estilo nas páginas que usam antd). */
import { AntdRegistry } from '@ant-design/nextjs-registry';
import type { ReactNode } from 'react';

export function RegistroAntd({ children }: { children: ReactNode }) {
  return <AntdRegistry>{children}</AntdRegistry>;
}
