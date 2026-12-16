/**
 * Anota no <html> como a pessoa está navegando: `data-entrada="ponteiro"` (mouse ou toque)
 * ou `data-entrada="teclado"` (tecla Tab). O CSS usa isso para mostrar o anel de foco só a
 * quem navega com Tab.
 *
 * Por quê: ao fechar uma janela com Esc, o foco volta para o item que a abriu e o Chrome
 * desenha o anel em volta dele, mesmo para quem só usou o mouse. Só a tecla Tab liga o anel
 * de novo; Esc e atalhos (como o de print do Mac) não ligam.
 */
export const scriptEntrada = `(function(){var d=document.documentElement;addEventListener('pointerdown',function(){d.dataset.entrada='ponteiro'},true);addEventListener('keydown',function(e){if(e.key==='Tab')d.dataset.entrada='teclado'},true)})()`;
