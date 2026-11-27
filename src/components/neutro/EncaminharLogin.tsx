'use client';
/**
 * Rede de segurança do login por link: se o Supabase não reconhecer o endereço de volta,
 * ele manda para a página inicial (a "Site URL") com a sessão no fim do endereço
 * (#access_token=...). Aqui repassamos para /auth/concluir, que termina o login.
 */
import { useEffect } from 'react';

export function EncaminharLogin() {
  useEffect(() => {
    const hash = window.location.hash;
    if (/[#&](access_token|error_description)=/.test(hash)) window.location.replace(`/auth/concluir${hash}`);
  }, []);
  return null;
}
