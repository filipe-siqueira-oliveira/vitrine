import { CHAVE_TEMA_SCRIPT } from './constantes';

/**
 * Script que roda no <head>, antes de a página aparecer: aplica o tema salvo ou o do sistema.
 * É isso que evita o "flash" de tema errado.
 */
export const scriptTema = `(function(){try{var d=document.documentElement,t=localStorage.getItem('${CHAVE_TEMA_SCRIPT}');if(t!=='claro'&&t!=='escuro'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro'}d.dataset.tema=t}catch(e){}})()`;
