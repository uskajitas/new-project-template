import 'styled-components';
import { Theme } from './ui/look/tokens';

declare module 'styled-components' {
  export interface DefaultTheme extends Theme {}
}
