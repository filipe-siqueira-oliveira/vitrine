/**
 * Componentes base do projeto. O resto do código importa DAQUI, nunca direto do antd.
 *
 * Componentes que encapsulam o antd (carregados sob demanda na página da loja):
 *   Sheet, Modal, Confirmacao, Input, TextArea, Select, Switch, ProvedorAntd
 *   → importe de '@/components/ui/antd'
 *
 * Componentes leves (sem antd, podem aparecer na primeira tela):
 *   Button, IconButton, Stepper, Foto, Avisos/mostrarAviso, Campo, Escolha, DataInput, ícones de marca
 */
export { Button } from './Button';
export type { ButtonProps, VarianteBotao } from './Button';
export { IconButton } from './IconButton';
export type { VarianteIconButton } from './IconButton';
export { BotaoTema } from './BotaoTema';
export { Stepper } from './Stepper';
export { Foto } from './Foto';
export { Avisos, mostrarAviso } from './Aviso';
export { IconeInstagram, IconeWhatsApp } from './IconesMarca';
