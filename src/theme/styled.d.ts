import 'styled-components';
import type { TemaApp } from './tema';

declare module 'styled-components' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  export interface DefaultTheme extends TemaApp {}
}
