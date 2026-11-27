import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import { ProvedorAntd, RegistroAntd } from '@/components/ui/antd';
import { TEMA_PADRAO } from '@/theme/montarTema';

export const metadata: Metadata = { robots: { index: false, follow: false } };

/** Área privada (login e controle): usa antd com o tema padrão do produto. */
export default async function LayoutPainel({ children }: { children: ReactNode }) {
  // O tema escolhido também fica num cookie, para o antd já vir certo do servidor.
  const modo = (await cookies()).get('tema')?.value === 'escuro' ? 'escuro' : 'claro';
  return (
    <RegistroAntd>
      <ProvedorAntd tema={TEMA_PADRAO} modoServidor={modo}>
        {children}
      </ProvedorAntd>
    </RegistroAntd>
  );
}
