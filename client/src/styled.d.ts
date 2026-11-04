import 'styled-components';
import { Theme } from '@skin/look/tokens';

declare module 'styled-components' {
  export interface DefaultTheme extends Theme {}
}
